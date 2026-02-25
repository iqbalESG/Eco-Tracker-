
export enum UserRole {
  SUBMITTER = 'SUBMITTER',
  ADMIN = 'ADMIN'
}

export enum Department {
  ACCOUNTS = 'Accounts',
  PRODUCTION = 'Production',
  LOGISTICS = 'Logistics',
  ADMIN = 'Admin'
}

export enum DataCategory {
  ELECTRICITY = 'ELECTRICITY',
  FUEL = 'FUEL',
  WASTE = 'WASTE',
  LOGISTICS = 'LOGISTICS'
}

export enum EmissionScope {
  SCOPE_1 = 'Scope 1',
  SCOPE_2 = 'Scope 2',
  SCOPE_3_UP = 'Scope 3 (Upstream)',
  SCOPE_3_DOWN = 'Scope 3 (Downstream)'
}

export interface SubmissionRecord {
  id: string;
  userId: string;
  userName: string;
  department: Department;
  month: string; // YYYY-MM
  category: DataCategory;
  scope: EmissionScope;
  data: any;
  evidenceUrl: string; // Base64 or local URL for demo
  timestamp: string;
  isLocked: boolean;
}

export interface User {
  name: string;
  department: Department;
  role: UserRole;
}
