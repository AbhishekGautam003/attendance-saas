import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { StatCard } from '../../components/ui/Card';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { useSubscription } from '../../hooks/useSubscription';
import { getUsersByInstitute } from '../../services/users';
import { getStudentsByInstitute } from '../../services/students';
import { getTodayAttendance } from '../../services/attendance';
import { getTodayString } from '../../utils/formatDate';

const AdminDashboard: React.FC = () => {
  const { instituteId } = useAuth();
  const { status, daysLeft, isActive } = useSubscription();
  // const isActive = true;
  const [stats, setStats] = useState({
    totalTeachers: 0,
    totalStudents: 0,
    todayPresent: 0,
    todayTotal: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (!instituteId) return;
      try {
        const [teachers, students, todayRecords] = await Promise.all([
          getUsersByInstitute(instituteId, 'teacher'),
          getStudentsByInstitute(instituteId),
          getTodayAttendance(instituteId, getTodayString()),
        ]);

        const todayPresent = todayRecords.filter((r) => r.status === 'present').length;

        setStats({
          totalTeachers: teachers.length,
          totalStudents: students.length,
          todayPresent,
          todayTotal: todayRecords.length,
        });
      } catch (error) {
        console.error('Failed to fetch stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [instituteId]);

  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <Loader />
      </DashboardLayout>
    );
  }

  const attendanceRate =
    stats.todayTotal > 0 ? Math.round((stats.todayPresent / stats.todayTotal) * 100) : 0;

  return (
    <DashboardLayout title="Dashboard">
      {/* Subscription banner */}
      {!isActive && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          Your subscription has expired. Please upgrade to continue using all features.
        </div>
      )}
      {status === 'trial' && (
        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded-lg mb-6">
          You're on a free trial — <strong>{daysLeft} days</strong> remaining.
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Total Students"
          value={stats.totalStudents}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatCard
          title="Total Teachers"
          value={stats.totalTeachers}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197" />
            </svg>
          }
        />
        <StatCard
          title="Attendance Today"
          value={`${stats.todayPresent} / ${stats.todayTotal}`}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
            </svg>
          }
        />
        <StatCard
          title="Attendance Rate"
          value={`${attendanceRate}%`}
          icon={
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          }
        />
      </div>

      {/* Quick info */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-2">Quick Overview</h2>
        <p className="text-sm text-gray-500">
          Manage your institute from the sidebar. Add teachers, students, and classes, then track
          attendance from the reports page.
        </p>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
