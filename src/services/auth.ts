import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type UserCredential,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import type { UserProfile, UserRole } from '../types';
import { TRIAL_DAYS } from '../utils/constants';

/**
 * Register a new admin and create their institute.
 * The institute ID is the same as the admin's user ID for simplicity.
 */
export const registerAdmin = async (
  email: string,
  password: string,
  name: string,
  instituteName: string
): Promise<UserCredential> => {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const userId = credential.user.uid;

  // Create institute document
  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + TRIAL_DAYS);

  await setDoc(doc(db, 'institutes', userId), {
    name: instituteName,
    adminId: userId,
    subscriptionStatus: 'trial',
    trialEndsAt,
    createdAt: new Date(),
  });

  // Create user profile
  await setDoc(doc(db, 'users', userId), {
    name,
    email,
    role: 'admin' as UserRole,
    instituteId: userId,
  });

  return credential;
};

export const loginUser = async (
  email: string,
  password: string
): Promise<UserCredential> => {
  return signInWithEmailAndPassword(auth, email, password);
};

export const logoutUser = async (): Promise<void> => {
  return signOut(auth);
};

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const docSnap = await getDoc(doc(db, 'users', userId));
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as UserProfile;
  }
  return null;
};
