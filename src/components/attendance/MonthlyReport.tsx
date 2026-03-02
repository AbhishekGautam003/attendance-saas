import React from 'react';
import { Badge } from '../ui/Badge';
import { calculateMonthlyPercentage } from '../../utils/calculateAttendance';
import { MONTHS } from '../../utils/constants';
import type { AttendanceRecord } from '../../types';

interface MonthlyReportProps {
  records: AttendanceRecord[];
  month: number;
  year: number;
}

const MonthlyReport: React.FC<MonthlyReportProps> = ({ records, month, year }) => {
  const percentage = calculateMonthlyPercentage(records, month, year);
  const monthRecords = records.filter((r) => {
    const date = new Date(r.date);
    return date.getMonth() === month && date.getFullYear() === year;
  });
  const present = monthRecords.filter((r) => r.status === 'present').length;
  const absent = monthRecords.length - present;

  const getVariant = () => {
    if (percentage >= 75) return 'success';
    if (percentage >= 50) return 'warning';
    return 'danger';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        {MONTHS[month]} {year}
      </h3>
      <div className="flex items-center gap-6">
        <div>
          <p className="text-3xl font-bold text-indigo-600">{percentage}%</p>
          <p className="text-sm text-gray-500">attendance</p>
        </div>
        <div className="flex gap-4 text-sm">
          <div>
            <span className="text-gray-500">Present: </span>
            <Badge variant="success">{present}</Badge>
          </div>
          <div>
            <span className="text-gray-500">Absent: </span>
            <Badge variant="danger">{absent}</Badge>
          </div>
          <div>
            <span className="text-gray-500">Status: </span>
            <Badge variant={getVariant()}>
              {percentage >= 75 ? 'Good' : percentage >= 50 ? 'Average' : 'Low'}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MonthlyReport;
