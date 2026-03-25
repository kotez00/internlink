'use client';

import { useState } from 'react';
import { ref, uploadBytesResumable, getDownloadURL, type FirebaseStorage } from 'firebase/storage';
import { useToast } from './use-toast';
import type { User as AuthUser } from 'firebase/auth';

interface FileUploadState {
  isUploading: boolean;
  progress: number;
  downloadURL: string | null;
  error: Error | null;
  uploadFile: (file: File, path: string, options?: { acceptedTypes?: string[], typeErrorMsg?: string, maxSize?: number, sizeErrorMsg?: string }) => Promise<string | null>;
}

export function useFileUpload(user: AuthUser | null, storage: FirebaseStorage | null): FileUploadState {
  const { toast } = useToast();

  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadURL, setDownloadURL] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const uploadFile = async (file: File, path: string, options?: { acceptedTypes?: string[], typeErrorMsg?: string, maxSize?: number, sizeErrorMsg?: string }): Promise<string | null> => {
    if (!storage || !user) {
      const authError = new Error('User or storage not available.');
      setError(authError);
      toast({ variant: 'destructive', title: 'Upload Failed', description: 'Authentication error. Please try again.' });
      return null;
    }

    const { 
        acceptedTypes = ['image/jpeg', 'image/png', 'image/gif'], 
        typeErrorMsg = 'Please select a valid image file (JPG, PNG, GIF).',
        maxSize = 10 * 1024 * 1024, // 10MB
        sizeErrorMsg = 'File size cannot exceed 10MB.'
    } = options || {};

    // File type validation
    if (!acceptedTypes.some(type => file.type.startsWith(type))) {
        const typeError = new Error('Invalid file type.');
        setError(typeError);
        toast({ variant: 'destructive', title: 'Upload Failed', description: typeErrorMsg });
        return null;
    }

    // File size validation
    if (file.size > maxSize) {
        const sizeError = new Error('File is too large.');
        setError(sizeError);
        toast({ variant: 'destructive', title: 'Upload Failed', description: `${sizeErrorMsg} Your file is ${(file.size / (1024*1024)).toFixed(2)}MB.` });
        return null;
    }


    setIsUploading(true);
    setProgress(0);
    setError(null);
    setDownloadURL(null);

    const storageRef = ref(storage, path);

    return new Promise((resolve, reject) => {
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const currentProgress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(currentProgress);
        },
        (error) => {
          console.error("[STORAGE DEBUG] Upload error at path:", path, error);
          setError(error);
          setIsUploading(false);
          toast({ variant: 'destructive', title: 'Upload Failed', description: error.message });
          reject(error);
        },
        async () => {
          try {
            const url = await getDownloadURL(uploadTask.snapshot.ref);
            setDownloadURL(url);
            setIsUploading(false);
            toast({ variant: 'success', title: 'Upload Successful', description: "Your file has been uploaded. Don't forget to save your changes to apply it to your profile." });
            resolve(url);
          } catch (e: any) {
            console.error("Get Download URL error:", e);
            setError(e);
            setIsUploading(false);
            toast({ variant: 'destructive', title: 'Upload Failed', description: 'Could not retrieve file URL after upload.' });
            reject(e);
          }
        }
      );
    });
  };

  return { isUploading, progress, downloadURL, error, uploadFile };
}
