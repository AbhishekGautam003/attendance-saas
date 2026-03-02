import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

/**
 * Generates a unique 6-digit numeric ID for a student within an institute.
 * Retries up to 10 times if a collision is detected.
 */
export const generateStudentId = async (instituteId: string): Promise<string> => {
  const maxRetries = 10;

  for (let i = 0; i < maxRetries; i++) {
    const id = String(Math.floor(100000 + Math.random() * 900000));

    const q = query(
      collection(db, 'students'),
      where('instituteId', '==', instituteId),
      where('studentNumericId', '==', id)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return id;
    }
  }

  throw new Error('Failed to generate unique student ID after maximum retries');
};
