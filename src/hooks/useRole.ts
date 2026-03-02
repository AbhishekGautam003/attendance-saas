import { useAuth } from './useAuth';
import type { UserRole } from '../types';

export const useRole = () => {
  const { role } = useAuth();

  return {
    role,
    isAdmin: role === 'admin',
    isTeacher: role === 'teacher',
    isStudent: role === 'student',
    hasRole: (requiredRole: UserRole) => role === requiredRole,
  };
};
