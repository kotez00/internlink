
export type User = {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'company' | 'admin';
  avatarUrl?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type StudentProfile = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  headline?: string;
  summary?: string;
  education: Education[];
  skills: string[];
  experience: Experience[];
  portfolioUrl?: string;
  resumeUrl?: string;
  profileImageUrl?: string;
  location?: string;
  contactNumber?: string;
  linkedinProfileUrl?: string;
  githubProfileUrl?: string;
  createdAt: string;
  updatedAt: string;
};

export type Education = {
  id?: string; // Optional because it's subcollected
  institutionName: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  description?: string;
  gpa?: number;
};

export type Experience = {
  id?: string; // Optional because it's subcollected
  title: string;
  companyName: string;
  location?: string;
  startDate: string;
  endDate?: string;
  description: string;
};

export type CompanyProfile = {
  id: string;
  userId: string;
  companyName: string;
  industry: string;
  companySize?: string;
  description: string;
  websiteUrl?: string;
  logoUrl?: string;
  headquartersLocation?: string;
  contactEmail?: string;
  contactPhone?: string;
  foundedDate?: string;
  missionStatement?: string;
  cultureDescription?: string;
  isVerified?: boolean;
  kycUrls?: string[];
  createdAt: string;
  updatedAt: string;
};

export type InternshipPosting = {
  id: string;
  companyProfileId: string;
  title: string;
  employmentType: 'Full-time' | 'Part-time' | 'Contract' | 'Internship' | 'Attachment' | 'Remote' | 'Hybrid';
  description: string;
  requirements: string[];
  requiredSkills: string[];
  responsibilities: string[];
  location: string;
  compensation?: string;
  startDate: string;
  endDate: string;
  applicationDeadline: string;
  postedDate: string;
  status: 'open' | 'closed' | 'filled';
  isPaid: boolean;
  applicationInstructions?: string;
  vacancies?: number;
  createdAt: string;
  updatedAt: string;
  companyName?: string;
  companyLogoUrl?: string;
  companyIndustry?: string;
  companyDescription?: string;
  companyWebsiteUrl?: string;
};

export type InternshipApplication = {
  id: string;
  studentUserId: string;
  companyUserId: string;
  internshipPostingId: string;
  internshipTitle: string;
  applicationDate: string;
  status: 'submitted' | 'reviewed' | 'shortlisted' | 'rejected' | 'accepted';
  coverLetterText?: string;
  resumeUrl?: string;
  createdAt: string;
  updatedAt: string;
};

export type Skill = {
  id: string;
  name: string;
  description?: string;
};

export type Notification = {
  id: string;
  userId: string;
  title: string;
  body: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
};

    
