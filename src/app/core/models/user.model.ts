export type UserRole = 'donor' | 'agent-center' | 'agent-hospital' | 'admin';

export interface User {
  uid: string;
  email: string;
  role: UserRole;
  displayName?: string;
  mosipId?: string; // Digital Identity Link
  university?: string; // e.g., 'UCB', 'UOB'
  createdAt: Date;
}

export interface Donor extends User {
  role: 'donor';
  bloodType?: string; // e.g., 'A+', 'O-'
  birthDate?: Date;
  phoneNumber?: string;
}

export interface Agent extends User {
  role: 'agent-center' | 'agent-hospital';
  centerId?: string; // ID of the center or hospital
}

export interface Admin extends User {
  role: 'admin';
}
