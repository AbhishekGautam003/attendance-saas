import React from 'react';
import { Badge } from '../ui/Badge';
import { formatDisplayDate } from '../../utils/formatDate';
import type { AttendanceRecord } from '../../types';

interface AttendanceTableProps {
  records: AttendanceRecord[];
  showStudentName?: boolean;
  getStudentName?: (studentId: string) => string;
}

const AttendanceTable: React.FC<AttendanceTableProps> = ({
  records,
  showStudentName = false,
  getStudentName,
}) => {
  if (records.length === 0) {
    return <p className="text-center text-gray-500 py-8">No records found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Date
            </th>
            {showStudentName && (
              <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
                Student
              </th>
            )}
            <th className="text-left py-3 px-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-3 px-4 text-gray-700">{formatDisplayDate(record.date)}</td>
              {showStudentName && getStudentName && (
                <td className="py-3 px-4 text-gray-700">{getStudentName(record.studentId)}</td>
              )}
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
  );
};

export default AttendanceTable;
