import type { AttendanceRecord } from '../types';

export const calculateMonthlyPercentage = (
  records: AttendanceRecord[],
  month: number,
  year: number
): number => {
  const monthRecords = records.filter((r) => {
    const date = new Date(r.date);
    return date.getMonth() === month && date.getFullYear() === year;
  });

  if (monthRecords.length === 0) return 0;

  const presentCount = monthRecords.filter((r) => r.status === 'present').length;
  return Math.round((presentCount / monthRecords.length) * 100);
};

export const calculateOverallPercentage = (records: AttendanceRecord[]): number => {
  if (records.length === 0) return 0;
  const presentCount = records.filter((r) => r.status === 'present').length;
  return Math.round((presentCount / records.length) * 100);
};

export const getAttendanceStats = (records: AttendanceRecord[]) => {
  const total = records.length;
  const present = records.filter((r) => r.status === 'present').length;
  const absent = total - present;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

  return { total, present, absent, percentage };
};
