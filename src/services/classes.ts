import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import type { Class } from '../types';

export const getClassesByInstitute = async (instituteId: string): Promise<Class[]> => {
  const q = query(
    collection(db, 'classes'),
    where('instituteId', '==', instituteId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Class));
};

export const getClassesByTeacher = async (
  teacherId: string,
  instituteId: string
): Promise<Class[]> => {
  const q = query(
    collection(db, 'classes'),
    where('instituteId', '==', instituteId),
    where('teacherId', '==', teacherId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Class));
};

export const addClass = async (
  name: string,
  instituteId: string,
  teacherId?: string
): Promise<string> => {
  const docRef = await addDoc(collection(db, 'classes'), {
    name,
    instituteId,
    teacherId: teacherId || '',
  });
  return docRef.id;
};

export const updateClass = async (
  classId: string,
  data: Partial<Omit<Class, 'id'>>
): Promise<void> => {
  await updateDoc(doc(db, 'classes', classId), data);
};

export const deleteClass = async (classId: string): Promise<void> => {
  await deleteDoc(doc(db, 'classes', classId));
};
