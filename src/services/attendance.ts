import {
  collection,
  query,
  where,
  getDocs,
  addDoc,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import type { AttendanceRecord, AttendanceStatus } from '../types';

export const getAttendanceByClass = async (
  classId: string,
  instituteId: string,
  date?: string
): Promise<AttendanceRecord[]> => {
  const constraints = [
    where('classId', '==', classId),
    where('instituteId', '==', instituteId),
  ];
  if (date) constraints.push(where('date', '==', date));

  const q = query(collection(db, 'attendance'), ...constraints);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as AttendanceRecord));
};

export const getAttendanceByStudent = async (
  studentId: string,
  instituteId: string
): Promise<AttendanceRecord[]> => {
  const q = query(
    collection(db, 'attendance'),
    where('studentId', '==', studentId),
    where('instituteId', '==', instituteId)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as AttendanceRecord));
};

/**
 * Mark attendance for a single student. Throws if already marked for the same date.
 */
export const markAttendance = async (
  studentId: string,
  classId: string,
  date: string,
  status: AttendanceStatus,
  instituteId: string,
  markedBy: string
): Promise<string> => {
  // Duplicate check
  const q = query(
    collection(db, 'attendance'),
    where('studentId', '==', studentId),
    where('date', '==', date),
    where('instituteId', '==', instituteId)
  );
  const existing = await getDocs(q);
  if (!existing.empty) {
    throw new Error('Attendance already marked for this student on this date');
  }

  const docRef = await addDoc(collection(db, 'attendance'), {
    studentId,
    classId,
    date,
    status,
    instituteId,
    markedBy,
    createdAt: Timestamp.now(),
  });

  return docRef.id;
};

/**
 * Mark attendance for multiple students at once. Skips duplicates silently.
 */
export const bulkMarkAttendance = async (
  records: {
    studentId: string;
    classId: string;
    date: string;
    status: AttendanceStatus;
    instituteId: string;
    markedBy: string;
  }[]
): Promise<void> => {
  const promises = records.map(async (record) => {
    const q = query(
      collection(db, 'attendance'),
      where('studentId', '==', record.studentId),
      where('date', '==', record.date),
      where('instituteId', '==', record.instituteId)
    );
    const existing = await getDocs(q);
    if (existing.empty) {
      await addDoc(collection(db, 'attendance'), {
        ...record,
        createdAt: Timestamp.now(),
      });
    }
  });

  await Promise.all(promises);
};

export const getTodayAttendance = async (
  instituteId: string,
  date: string
): Promise<AttendanceRecord[]> => {
  const q = query(
    collection(db, 'attendance'),
    where('instituteId', '==', instituteId),
    where('date', '==', date)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as AttendanceRecord));
};
