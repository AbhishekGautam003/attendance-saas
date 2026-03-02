import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { getStudentByUserId } from '../../services/students';
import { getAttendanceByStudent } from '../../services/attendance';
import { calculateMonthlyPercentage } from '../../utils/calculateAttendance';
import { formatDisplayDate, getCurrentMonth, getCurrentYear } from '../../utils/formatDate';
import { MONTHS } from '../../utils/constants';
import type { AttendanceRecord } from '../../types';

const MyAttendance: React.FC = () => {
  const { user, instituteId } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [selectedYear, setSelectedYear] = useState(getCurrentYear());

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.uid || !instituteId) return;
      try {
        const student = await getStudentByUserId(user.uid, instituteId);
        if (student) {
          const attendance = await getAttendanceByStudent(student.id, instituteId);
          attendance.sort((a, b) => b.date.localeCompare(a.date));
          setRecords(attendance);
        }
      } catch (err) {
        console.error('Failed to fetch attendance:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, instituteId]);

  const filteredRecords = records.filter((r) => {
    const date = new Date(r.date);
    return date.getMonth() === selectedMonth && date.getFullYear() === selectedYear;
  });

  const monthlyPercentage = calculateMonthlyPercentage(records, selectedMonth, selectedYear);
  const years = Array.from({ length: 5 }, (_, i) => getCurrentYear() - i);

  if (loading) {
    return (
      <DashboardLayout title="My Attendance">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Attendance">
      {/* Filters + Summary */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(Number(e.target.value))}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2"
        >
          {MONTHS.map((m, i) => (
            <option key={i} value={i}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-2">
          <span className="text-sm text-gray-500">Monthly:</span>
          <Badge
            variant={
              monthlyPercentage >= 75 ? 'success' : monthlyPercentage >= 50 ? 'warning' : 'danger'
            }
          >
            {monthlyPercentage}%
          </Badge>
        </div>
      </div>

      {/* Records */}
      <Card>
        {filteredRecords.length === 0 ? (
          <p className="text-center text-gray-500 py-8">
            No attendance records for this month.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 text-gray-700">
                      {formatDisplayDate(record.date)}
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

export default MyAttendance;
