import { useAuthContext } from '../contexts/AuthContext';

export const useAuth = () => {
  const { currentUser, userProfile, loading, refreshProfile } = useAuthContext();

  return {
    user: currentUser,
    profile: userProfile,
    loading,
    isAuthenticated: !!currentUser,
    role: userProfile?.role || null,
    instituteId: userProfile?.instituteId || null,
    refreshProfile,
  };
};
