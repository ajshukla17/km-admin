export type UserRole = 'patient' | 'doctor' | 'lab' | 'ambulance_driver' | 'hospital' | 'admin';

export interface AdminUser {
  id: string;
  email: string | null;
  name: string;
  avatar?: string | null;
  role: UserRole;
  firebaseUid: string;
  isProfileComplete?: boolean;
}

export interface AuthState {
  user: AdminUser | null;
  idToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  error: string | null;
}
