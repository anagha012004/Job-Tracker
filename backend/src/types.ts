export interface IApplication {
  company: string;
  jobTitle: string;
  url?: string;
  date: Date;
  status: 'Applied' | 'Interview' | 'Rejected' | 'Offer';
  userId: string;
  salaryExpected?: number;
  salaryOffered?: number;
  responseDate?: Date;
  notes?: string;
}

export interface IUser {
  email: string;
  password: string;
}