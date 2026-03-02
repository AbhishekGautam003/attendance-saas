import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { getStudentsByInstitute } from '../../services/students';
import { getAttendanceByStudent } from '../../services/attendance';
import { getClassesByInstitute } from '../../services/classes';
import { calculateMonthlyPercentage, calculateOverallPercentage } from '../../utils/calculateAttendance';
import { getCurrentMonth, getCurrentYear } from '../../utils/formatDate';
import { MONTHS } from '../../utils/constants';
import type { Student, Class, AttendanceRecord } from '../../types';

interface StudentReport {
  student: Student;
  className: string;
  monthlyPercentage: number;
  overallPercentage: number;
}

const Reports: React.FC = () => {
  const { instituteId } = useAuth();
  const [reports, setReports] = useState<StudentReport[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [selectedYear, setSelectedYear] = useState(getCurrentYear());
  const [filterClass, setFilterClass] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      if (!instituteId) return;
      setLoading(true);
      try {
        const [students, classesData] = await Promise.all([
          getStudentsByInstitute(instituteId),
          getClassesByInstitute(instituteId),
        ]);
        setClasses(classesData);

        const classMap = new Map(classesData.map((c) => [c.id, c.name]));

        const reportPromises = students.map(async (student) => {
          const records: AttendanceRecord[] = await getAttendanceByStudent(student.id, instituteId);
          return {
            student,
            className: classMap.get(student.classId) || '—',
            monthlyPercentage: calculateMonthlyPercentage(records, selectedMonth, selectedYear),
            overallPercentage: calculateOverallPercentage(records),
          };
        });

        const data = await Promise.all(reportPromises);
        setReports(data);
      } catch (err) {
        console.error('Failed to fetch reports:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [instituteId, selectedMonth, selectedYear]);

  const filteredReports = filterClass
    ? reports.filter((r) => r.student.classId === filterClass)
    : reports;

  const getBadgeVariant = (pct: number) => {
    if (pct >= 75) return 'success';
    if (pct >= 50) return 'warning';
    return 'danger';
  };

  const years = Array.from({ length: 5 }, (_, i) => getCurrentYear() - i);

  if (loading) {
    return (
      <DashboardLayout title="Attendance Reports">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Attendance Reports">
      {/* Filters */}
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

        <select
          value={filterClass}
          onChange={(e) => setFilterClass(e.target.value)}
          className="text-sm border border-gray-300 rounded-lg px-3 py-2"
        >
          <option value="">All Classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Report table */}
      <Card>
        {filteredReports.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No attendance data found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Student ID
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Name
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Class
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Monthly %
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                    Overall %
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((r) => (
                  <tr key={r.student.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <Badge variant="info">{r.student.studentNumericId}</Badge>
                    </td>
                    <td className="py-3 px-4 text-gray-700">{r.student.name}</td>
                    <td className="py-3 px-4 text-gray-700">{r.className}</td>
                    <td className="py-3 px-4">
                      <Badge variant={getBadgeVariant(r.monthlyPercentage)}>
                        {r.monthlyPercentage}%
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={getBadgeVariant(r.overallPercentage)}>
                        {r.overallPercentage}%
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

export default Reports;
