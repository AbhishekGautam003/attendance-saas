import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import type { Institute } from '../types';

export const getInstitute = async (instituteId: string): Promise<Institute | null> => {
  const docSnap = await getDoc(doc(db, 'institutes', instituteId));
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      id: docSnap.id,
      name: data.name,
      adminId: data.adminId,
      subscriptionStatus: data.subscriptionStatus,
      trialEndsAt: data.trialEndsAt?.toDate?.() || new Date(data.trialEndsAt),
      createdAt: data.createdAt?.toDate?.() || new Date(data.createdAt),
    };
  }
  return null;
};

export const updateInstitute = async (
  instituteId: string,
  data: Partial<Omit<Institute, 'id'>>
): Promise<void> => {
  await updateDoc(doc(db, 'institutes', instituteId), data);
};
