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
  uploadFile: (file: File, path: string) => Promise<string | null>;
}

export function useFileUpload(user: AuthUser | null, storage: FirebaseStorage | null): FileUploadState {
  const { toast } = useToast();

  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadURL, setDownloadURL] = useState<string | null>(null);
  const [error, setError] = useState<Error | null>(null);

  const uploadFile = async (file: File, path: string): Promise<string | null> => {
    if (!storage || !user) {
      const authError = new Error('User or storage not available.');
      setError(authError);
      toast({ variant: 'destructive', title: 'Upload Failed', description: 'Authentication error. Please try again.' });
      return null;
    }

    // Basic file type validation
    if (!file.type.startsWith('image/')) {
        const typeError = new Error('Invalid file type. Please upload an image.');
        setError(typeError);
        toast({ variant: 'destructive', title: 'Upload Failed', description: 'Please select an image file (e.g., JPG, PNG, GIF).' });
        return null;
    }

    // Basic file size validation (e.g., 5MB)
    if (file.size > 5 * 1024 * 1024) {
        const sizeError = new Error('File is too large.');
        setError(sizeError);
        toast({ variant: 'destructive', title: 'Upload Failed', description: 'File size cannot exceed 5MB.' });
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
          console.error("Upload error:", error);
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
            toast({ title: 'Upload Successful', description: 'File has been uploaded.' });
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
