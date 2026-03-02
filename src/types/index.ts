export type UserRole = 'admin' | 'teacher' | 'student';
export type SubscriptionStatus = 'trial' | 'active' | 'expired';
export type AttendanceStatus = 'present' | 'absent';

export interface Institute {
  id: string;
  name: string;
  adminId: string;
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt: Date;
  createdAt: Date;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  instituteId: string;
}

export interface Class {
  id: string;
  name: string;
  instituteId: string;
  teacherId?: string;
}

export interface Student {
  id: string;
  name: string;
  studentNumericId: string;
  classId: string;
  instituteId: string;
  userId?: string;
  email?: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  instituteId: string;
  markedBy: string;
  createdAt: Date;
}
