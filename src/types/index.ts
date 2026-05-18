import { Timestamp } from 'firebase/firestore';

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'won' | 'lost';
export type ProjectStatus = 'active' | 'completed' | 'on-hold' | 'cancelled';
export type InteractionType = 'email' | 'call' | 'meeting' | 'note';

export interface Lead {
  id?: string;
  name: string;
  email?: string;
  company?: string;
  status: LeadStatus;
  value?: number;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  nextFollowUp?: Timestamp;
}

export interface Client {
  id?: string;
  name: string;
  email?: string;
  company: string;
  totalValue?: number;
  projectCount?: number;
  notes?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Project {
  id?: string;
  clientId: string;
  clientName?: string;
  title: string;
  status: ProjectStatus;
  value: number;
  cost: number;
  profit: number;
  startDate?: Timestamp;
  endDate?: Timestamp;
  createdAt: Timestamp;
}

export interface Interaction {
  id?: string;
  targetId: string; // Lead or Client ID
  type: InteractionType;
  notes: string;
  date: Timestamp;
  authorId: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}
