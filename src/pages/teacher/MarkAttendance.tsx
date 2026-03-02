import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';
import { getStudentsByInstitute } from '../../services/students';
import { bulkMarkAttendance, getAttendanceByClass } from '../../services/attendance';
import { getTodayString } from '../../utils/formatDate';
import type { Student, AttendanceStatus } from '../../types';

const MarkAttendance: React.FC = () => {
  const { classId } = useParams<{ classId: string }>();
  const { user, instituteId } = useAuth();
  const { isActive } = useSubscription();
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceStatus>>({});
  const [alreadyMarked, setAlreadyMarked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [date, setDate] = useState(getTodayString());

  useEffect(() => {
    const fetchData = async () => {
      if (!classId || !instituteId) return;
      setLoading(true);
      try {
        const [studentsData, existingAttendance] = await Promise.all([
          getStudentsByInstitute(instituteId, classId),
          getAttendanceByClass(classId, instituteId, date),
        ]);

        setStudents(studentsData);

        // Track already-marked students
        const marked = new Set(existingAttendance.map((a) => a.studentId));
        setAlreadyMarked(marked);

        // Pre-fill attendance for already-marked students
        const initial: Record<string, AttendanceStatus> = {};
        existingAttendance.forEach((a) => {
          initial[a.studentId] = a.status;
        });
        // Default unmarked to 'present'
        studentsData.forEach((s) => {
          if (!initial[s.id]) {
            initial[s.id] = 'present';
          }
        });
        setAttendance(initial);
      } catch (err) {
        console.error('Failed to fetch data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [classId, instituteId, date]);

  const toggleStatus = (studentId: string) => {
    if (alreadyMarked.has(studentId)) return; // Can't change already-marked
    setAttendance((prev) => ({
      ...prev,
      [studentId]: prev[studentId] === 'present' ? 'absent' : 'present',
    }));
  };

  const handleSubmit = async () => {
    if (!classId || !instituteId || !user?.uid) return;

    if (!isActive) {
      setError('Subscription expired. Please upgrade to mark attendance.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const records = students
        .filter((s) => !alreadyMarked.has(s.id))
        .map((s) => ({
          studentId: s.id,
          classId: classId!,
          date,
          status: attendance[s.id] || ('present' as AttendanceStatus),
          instituteId: instituteId!,
          markedBy: user.uid,
        }));

      if (records.length === 0) {
        setError('All students already have attendance marked for this date.');
        setSubmitting(false);
        return;
      }

      await bulkMarkAttendance(records);
      setSuccess(`Attendance marked for ${records.length} student(s)!`);
      // Refresh
      setAlreadyMarked(new Set(students.map((s) => s.id)));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to mark attendance';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Mark Attendance">
        <Loader />
      </DashboardLayout>
    );
  }

  const unmarkedCount = students.filter((s) => !alreadyMarked.has(s.id)).length;

  return (
    <DashboardLayout title="Mark Attendance">
      {!isActive && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          Subscription expired. Attendance marking is disabled.
        </div>
      )}

      {/* Date selector */}
      <div className="flex items-center gap-3 mb-6">
        <label className="text-sm font-medium text-gray-700">Date:</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2"
        />
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg mb-4">
          {success}
        </div>
      )}

      <Card>
        {students.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No students in this class.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                      ID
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
                  {students.map((student) => {
                    const isMarked = alreadyMarked.has(student.id);
                    const status = attendance[student.id] || 'present';
                    return (
                      <tr
                        key={student.id}
                        className={`border-b border-gray-100 ${
                          isMarked ? 'opacity-60' : 'hover:bg-gray-50 cursor-pointer'
                        }`}
                        onClick={() => toggleStatus(student.id)}
                      >
                        <td className="py-3 px-4">
                          <Badge variant="info">{student.studentNumericId}</Badge>
                        </td>
                        <td className="py-3 px-4 text-gray-700">{student.name}</td>
                        <td className="py-3 px-4">
                          <Badge variant={status === 'present' ? 'success' : 'danger'}>
                            {status === 'present' ? 'Present' : 'Absent'}
                          </Badge>
                          {isMarked && (
                            <span className="text-xs text-gray-400 ml-2">(saved)</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-500">
                {unmarkedCount} student(s) remaining to mark
              </p>
              <Button
                onClick={handleSubmit}
                loading={submitting}
                disabled={!isActive || unmarkedCount === 0}
              >
                Save Attendance
              </Button>
            </div>
          </>
        )}
      </Card>
    </DashboardLayout>
  );
};

export default MarkAttendance;
