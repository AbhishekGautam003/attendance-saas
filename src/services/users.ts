import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import {
  initializeApp,
  deleteApp,
  type FirebaseApp,
} from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { db, firebaseConfig } from '../firebase/config';
import type { UserProfile, UserRole } from '../types';

/**
 * Creates a Firebase Auth user using a secondary app instance
 * to avoid signing out the currently logged-in admin.
 */
const createAuthUser = async (email: string, password: string): Promise<string> => {
  const secondaryApp: FirebaseApp = initializeApp(firebaseConfig, `secondary-${Date.now()}`);
  const secondaryAuth = getAuth(secondaryApp);

  try {
    const credential = await createUserWithEmailAndPassword(secondaryAuth, email, password);
    const uid = credential.user.uid;
    await firebaseSignOut(secondaryAuth);
    await deleteApp(secondaryApp);
    return uid;
  } catch (error) {
    await deleteApp(secondaryApp);
    throw error;
  }
};

export const getUsersByInstitute = async (
  instituteId: string,
  role?: UserRole
): Promise<UserProfile[]> => {
  const constraints = [where('instituteId', '==', instituteId)];
  if (role) constraints.push(where('role', '==', role));

  const q = query(collection(db, 'users'), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as UserProfile));
};

export const createUser = async (
  email: string,
  password: string,
  name: string,
  role: UserRole,
  instituteId: string
): Promise<string> => {
  const userId = await createAuthUser(email, password);

  await setDoc(doc(db, 'users', userId), {
    name,
    email,
    role,
    instituteId,
  });

  return userId;
};

export const updateUser = async (
  userId: string,
  data: Partial<Omit<UserProfile, 'id'>>
): Promise<void> => {
  await updateDoc(doc(db, 'users', userId), data);
};

export const deleteUser = async (userId: string): Promise<void> => {
  // Note: This only deletes the Firestore doc. In production,
  // use a Cloud Function to also delete the Firebase Auth user.
  await deleteDoc(doc(db, 'users', userId));
};
