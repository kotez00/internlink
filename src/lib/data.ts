import { User, StudentProfile, CompanyProfile, Internship, Application } from './types';
import { placeholderImages } from './placeholder-images';

export const users: User[] = [
  { id: 'user-1', email: 'student1@example.com', name: 'Alice Johnson', role: 'student', avatarUrl: 'https://picsum.photos/seed/u1/100/100' },
  { id: 'user-2', email: 'company1@example.com', name: 'Tech Innovators Inc.', role: 'company' },
  { id: 'user-3', email: 'admin@internlink.com', name: 'Admin User', role: 'admin', avatarUrl: 'https://picsum.photos/seed/ua1/100/100' },
  { id: 'user-4', email: 'student2@example.com', name: 'Bob Williams', role: 'student', avatarUrl: 'https://picsum.photos/seed/u2/100/100' },
  { id: 'user-5', email: 'company2@example.com', name: 'Green Solutions', role: 'company' },
  { id: 'user-6', email: 'student3@example.com', name: 'Charlie Brown', role: 'student', avatarUrl: 'https://picsum.photos/seed/u3/100/100' },
  { id: 'user-7', email: 'company3@example.com', name: 'Health Dynamics', role: 'company' },
];

export const studentProfiles: StudentProfile[] = [
  {
    userId: 'user-1',
    education: [
      { institution: 'State University', degree: 'B.S.', fieldOfStudy: 'Computer Science', graduationYear: 2025 },
    ],
    skills: ['JavaScript', 'React', 'Node.js', 'Python', 'Machine Learning'],
    experience: [
      { title: 'Web Dev Intern', company: 'Local Startup', duration: 'Summer 2023', description: 'Developed and maintained web applications.' },
    ],
  },
  {
    userId: 'user-4',
    education: [
      { institution: 'City College', degree: 'B.A.', fieldOfStudy: 'Marketing', graduationYear: 2024 },
    ],
    skills: ['SEO', 'Content Marketing', 'Social Media Management', 'Google Analytics'],
    experience: [
      { title: 'Marketing Assistant', company: 'Retail Co', duration: 'Part-time 2023-2024', description: 'Assisted with social media campaigns.' },
    ],
  },
  {
    userId: 'user-6',
     education: [
      { institution: 'Tech Institute', degree: 'B.S.', fieldOfStudy: 'Data Science', graduationYear: 2025 },
    ],
    skills: ['Python', 'Pandas', 'SQL', 'Tableau', 'Scikit-learn'],
    experience: [
      { title: 'Data Analyst Intern', company: 'Finance Firm', duration: 'Summer 2023', description: 'Cleaned and analyzed financial datasets.' },
    ],
  }
];

export const companyProfiles: CompanyProfile[] = [
  {
    userId: 'user-2',
    companyName: 'Tech Innovators Inc.',
    description: 'A cutting-edge technology company focused on AI and cloud computing solutions.',
    website: 'https://techinnovators.example.com',
    industry: 'Technology',
    logoUrl: placeholderImages.find(p => p.id === 'logo-tech-innovators')?.imageUrl,
  },
  {
    userId: 'user-5',
    companyName: 'Green Solutions',
    description: 'Pioneering sustainable solutions for a greener planet.',
    website: 'https://greensolutions.example.com',
    industry: 'Renewable Energy',
    logoUrl: placeholderImages.find(p => p.id === 'logo-green-solutions')?.imageUrl,
  },
   {
    userId: 'user-7',
    companyName: 'Health Dynamics',
    description: 'Developing next-generation healthcare technology.',
    website: 'https://healthdynamics.example.com',
    industry: 'Healthcare',
    logoUrl: placeholderImages.find(p => p.id === 'logo-health-dynamics')?.imageUrl,
  },
];

export const internships: Internship[] = [
  {
    id: 'internship-1',
    companyId: 'user-2',
    title: 'Frontend Developer Intern',
    description: 'Join our frontend team to build beautiful and responsive user interfaces for our flagship product. You will work with React, TypeScript, and modern CSS frameworks.',
    requirements: ['Experience with React', 'Proficient in JavaScript/TypeScript', 'Understanding of REST APIs', 'Familiarity with Git'],
    location: 'Remote',
    duration: '3 months',
    isPaid: true,
    postedAt: '2024-05-10T10:00:00Z',
  },
  {
    id: 'internship-2',
    companyId: 'user-5',
    title: 'Sustainability Research Intern',
    description: 'Contribute to our research on renewable energy sources. This role involves data collection, analysis, and presenting findings to the team.',
    requirements: ['Studying Environmental Science or related field', 'Strong analytical skills', 'Experience with data analysis tools (Excel, Python) is a plus'],
    location: 'New York, NY',
    duration: '10 weeks',
    isPaid: true,
    postedAt: '2024-05-12T14:30:00Z',
  },
  {
    id: 'internship-3',
    companyId: 'user-7',
    title: 'Product Management Intern',
    description: 'Work alongside our product team to define features, conduct market research, and help guide the future of our healthcare platform.',
    requirements: ['Strong communication skills', 'Analytical and problem-solving abilities', 'Interest in technology and healthcare'],
    location: 'Remote',
    duration: '4 months',
    isPaid: false,
    postedAt: '2024-05-15T09:00:00Z',
  },
   {
    id: 'internship-4',
    companyId: 'user-2',
    title: 'Machine Learning Intern',
    description: 'Develop and train machine learning models to solve real-world problems. You will be part of our core AI team, working with large datasets and cutting-edge algorithms.',
    requirements: ['Experience with Python and ML frameworks (TensorFlow/PyTorch)', 'Solid understanding of machine learning concepts', 'Strong mathematical background'],
    location: 'San Francisco, CA',
    duration: '3 months',
    isPaid: true,
    postedAt: '2024-05-18T11:00:00Z',
  },
];

export const applications: Application[] = [
  { id: 'app-1', internshipId: 'internship-1', studentId: 'user-1', status: 'reviewed', submittedAt: '2024-05-11T12:00:00Z' },
  { id: 'app-2', internshipId: 'internship-2', studentId: 'user-4', status: 'submitted', submittedAt: '2024-05-13T16:00:00Z' },
];
