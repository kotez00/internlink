export type User = {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'company' | 'admin';
  avatarUrl?: string;
};

export type StudentProfile = {
  userId: string;
  education: {
    institution: string;
    degree: string;
    fieldOfStudy: string;
    graduationYear: number;
  }[];
  skills: string[];
  experience: {
    title: string;
    company: string;
    duration: string;
    description: string;
  }[];
};

export type CompanyProfile = {
  userId: string;
  companyName: string;
  description: string;
  website: string;
  industry: string;
  logoUrl?: string;
};

export type Internship = {
  id: string;
  companyId: string;
  title: string;
  description: string;
  requirements: string[];
  location: string;
  duration: string;
  isPaid: boolean;
  postedAt: string;
};

export type Application = {
  id: string;
  internshipId: string;
  studentId: string;
  status: 'submitted' | 'reviewed' | 'accepted' | 'rejected';
  submittedAt: string;
};
