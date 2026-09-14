export interface NoteItem {
  id: string;
  description: string;
  createdAt: number; // Unix timestamp ms
  updatedAt?: number;
  userId: string;
}

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

export type SimulatorPage = 'login' | 'home' | 'notes';

export interface AssignmentStep {
  number: number;
  title: string;
  description: string;
  type: 'rules' | 'git' | 'dart_code' | 'submission';
  codeSnippet?: string;
  command?: string;
  filePath?: string;
  notes?: string[];
}
