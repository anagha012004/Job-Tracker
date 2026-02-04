export interface Application {
  _id?: string;
  company: string;
  jobTitle: string;
  url?: string;
  date: string;
  status: 'Applied' | 'Interview' | 'Rejected' | 'Offer';
  userId: string;
  salaryExpected?: number;
  salaryOffered?: number;
  responseDate?: string;
  notes?: string;
}

export interface User {
  id: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}