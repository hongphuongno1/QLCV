export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  Urgent = 'Urgent',
}

export enum WorkStatus {
  Pending = 'Pending',
  Doing = 'Doing',
  Review = 'Review',
  Done = 'Done',
  Closed = 'Closed',
}

export enum SubTaskStatus {
  Pending = 'Pending',
  Doing = 'Doing',
  Done = 'Done',
}

export interface SubTask {
  id: string;
  title: string;
  description?: string;
  status: SubTaskStatus;
  deadline?: string;
  children: SubTask[];
  
  // Financials for SubTask
  totalAmount?: number;
  depositPaid?: number;
}

export interface JobFile {
  name: string;
  size: string;
  type: string;
  dataUrl: string; // Base64 string for immediate access
  uploadDate: string;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  source: string;
  projectFolder: string;
  deadline: string; // ISO Date string
  priority: Priority;
  
  // Financials
  totalAmount: number;
  depositPaid: number;
  isFullyPaid: boolean;
  
  workStatus: WorkStatus;
  createdAt: string;
  
  subTasks: SubTask[];
  files: JobFile[];
}

// Helper to calculate remaining amount
export const calculateRemaining = (total: number, deposit: number): number => {
  return Math.max(0, total - deposit);
};