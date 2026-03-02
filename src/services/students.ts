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
import type { Student } from '../types';
import { generateStudentId } from '../utils/generateStudentId';

export const getStudentsByInstitute = async (
  instituteId: string,
  classId?: string
): Promise<Student[]> => {
  const constraints = [where('instituteId', '==', instituteId)];
  if (classId) constraints.push(where('classId', '==', classId));

  const q = query(collection(db, 'students'), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Student));
};

export const addStudent = async (
  name: string,
  classId: string,
  instituteId: string,
  email?: string
): Promise<string> => {
  const studentNumericId = await generateStudentId(instituteId);

  const docRef = await addDoc(collection(db, 'students'), {
    name,
    studentNumericId,
    classId,
    instituteId,
    email: email || '',
    createdAt: new Date(),
  });

  return docRef.id;
};

export const updateStudent = async (
  studentId: string,
  data: Partial<Omit<Student, 'id'>>
): Promise<void> => {
  await updateDoc(doc(db, 'students', studentId), data);
};

export const deleteStudent = async (studentId: string): Promise<void> => {
  await deleteDoc(doc(db, 'students', studentId));
};

export const getStudentByUserId = async (
  userId: string,
  instituteId: string
): Promise<Student | null> => {
  const q = query(
    collection(db, 'students'),
    where('userId', '==', userId),
    where('instituteId', '==', instituteId)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const d = snapshot.docs[0];
  return { id: d.id, ...d.data() } as Student;
};
