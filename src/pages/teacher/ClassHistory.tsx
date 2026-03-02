import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { getAttendanceByClass } from '../../services/attendance';
import { getStudentsByInstitute } from '../../services/students';
import { formatDisplayDate } from '../../utils/formatDate';
import type { AttendanceRecord, Student } from '../../types';

const ClassHistory: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const { instituteId } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!classId || !instituteId) return;
      try {
        const [attendanceData, studentsData] = await Promise.all([
          getAttendanceByClass(classId, instituteId),
          getStudentsByInstitute(instituteId, classId),
        ]);
        // Sort by date descending
        attendanceData.sort((a, b) => b.date.localeCompare(a.date));
        setRecords(attendanceData);
        setStudents(studentsData);
      } catch (err) {
        console.error('Failed to fetch history:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [classId, instituteId]);

  const getStudentName = (studentId: string) =>
    students.find((s) => s.id === studentId)?.name || 'Unknown';

  const getStudentNumId = (studentId: string) =>
    students.find((s) => s.id === studentId)?.studentNumericId || '—';

  if (loading) {
    return (
      <DashboardLayout title="Attendance History">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Attendance History">
      <Card>
        {records.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No attendance records found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Student ID
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-gray-700">
                      {formatDisplayDate(record.date)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="info">{getStudentNumId(record.studentId)}</Badge>
                    </td>
                    <td className="py-3 px-4 text-gray-700">
                      {getStudentName(record.studentId)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={record.status === 'present' ? 'success' : 'danger'}>
                        {record.status === 'present' ? 'Present' : 'Absent'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
};

export default ClassHistory;
