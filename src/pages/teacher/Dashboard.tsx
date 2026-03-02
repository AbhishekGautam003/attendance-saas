import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { getClassesByTeacher } from '../../services/classes';
import { getStudentsByInstitute } from '../../services/students';
import type { Class } from '../../types';

const TeacherDashboard: React.FC = () => {
  const { user, instituteId } = useAuth();
  const navigate = useNavigate();
  const [classes, setClasses] = useState<Class[]>([]);
  const [studentCounts, setStudentCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.uid || !instituteId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const classesData = await getClassesByTeacher(user.uid, instituteId);
        setClasses(classesData);

        // Fetch student counts per class
        const students = await getStudentsByInstitute(instituteId);
        const counts: Record<string, number> = {};
        classesData.forEach((cls) => {
          counts[cls.id] = students.filter((s) => s.classId === cls.id).length;
        });
        setStudentCounts(counts);
      } catch (err) {
        console.error('Failed to fetch classes:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, instituteId]);

  if (loading) {
    return (
      <DashboardLayout title="My Classes">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="My Classes">
      {classes.length === 0 ? (
        <Card>
          <p className="text-center text-gray-500 py-8">
            No classes assigned to you yet. Contact your admin.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map((cls) => (
            <Card key={cls.id}>
              <h3 className="text-lg font-semibold text-gray-800 mb-1">{cls.name}</h3>
              <p className="text-sm text-gray-500 mb-4">
                {studentCounts[cls.id] || 0} students
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => navigate(`/teacher/attendance/${cls.id}`)}
                >
                  Mark Attendance
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate(`/teacher/history/${cls.id}`)}
                >
                  View History
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
};

export default TeacherDashboard;
