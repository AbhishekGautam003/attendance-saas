import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/ui/Card';
import { Card } from '../../components/ui/Card';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { getStudentByUserId } from '../../services/students';
import { getAttendanceByStudent } from '../../services/attendance';
import { getAttendanceStats } from '../../utils/calculateAttendance';
import { calculateMonthlyPercentage } from '../../utils/calculateAttendance';
import { getCurrentMonth, getCurrentYear } from '../../utils/formatDate';
import { MONTHS } from '../../utils/constants';
import type { Student, AttendanceRecord } from '../../types';

const StudentDashboard: React.FC = () => {
  const { user, instituteId } = useAuth();
  const [student, setStudent] = useState<Student | null>(null);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.uid || !instituteId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const studentData = await getStudentByUserId(user.uid, instituteId);
        setStudent(studentData);

        if (studentData) {
          const attendance = await getAttendanceByStudent(studentData.id, instituteId);
          setRecords(attendance);
        }
      } catch (err) {
        console.error('Failed to fetch student data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, instituteId]);

  if (loading) {
    return (
      <DashboardLayout title="My Dashboard">
        <Loader />
      </DashboardLayout>
    );
  }

  if (!student) {
    return (
      <DashboardLayout title="My Dashboard">
        <Card>
          <p className="text-center text-gray-500 py-8">
            Your student profile is not linked yet. Contact your admin.
          </p>
        </Card>
      </DashboardLayout>
    );
  }

  const stats = getAttendanceStats(records);
  const currentMonth = getCurrentMonth();
  const currentYear = getCurrentYear();
  const monthlyPercentage = calculateMonthlyPercentage(records, currentMonth, currentYear);

  return (
    <DashboardLayout title="My Dashboard">
      {/* Student info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center">
            <span className="text-indigo-600 text-lg font-bold">
              {student.name.charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-800">{student.name}</h2>
            <p className="text-sm text-gray-500">Student ID: {student.studentNumericId}</p>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Classes" value={stats.total} />
        <StatCard title="Present" value={stats.present} />
        <StatCard title="Absent" value={stats.absent} />
        <StatCard title="Overall %" value={`${stats.percentage}%`} />
      </div>

      {/* Monthly */}
      <Card title={`${MONTHS[currentMonth]} ${currentYear} Attendance`}>
        <div className="flex items-center gap-4">
          <div className="text-3xl font-bold text-indigo-600">{monthlyPercentage}%</div>
          <div className="text-sm text-gray-500">attendance this month</div>
        </div>
      </Card>
    </DashboardLayout>
  );
};

export default StudentDashboard;
