import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Table } from '../../components/ui/Table';
import { Loader } from '../../components/ui/Loader';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../hooks/useAuth';
import { getStudentsByInstitute, addStudent, updateStudent, deleteStudent } from '../../services/students';
import { getClassesByInstitute } from '../../services/classes';
import type { Student, Class } from '../../types';

const ManageStudents: React.FC = () => {
  const { instituteId } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');
  const [filterClass, setFilterClass] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [classId, setClassId] = useState('');
  const [email, setEmail] = useState('');

  const fetchData = async () => {
    if (!instituteId) {
      setLoading(false);
      return;
    }
    try {
      const [studentsData, classesData] = await Promise.all([
        getStudentsByInstitute(instituteId),
        getClassesByInstitute(instituteId),
      ]);
      setStudents(studentsData);
      setClasses(classesData);
      setError('');
    } catch (err) {
      console.error('Failed to fetch data:', err);
      setError(err instanceof Error ? err.message : 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [instituteId]);

  const openAddModal = async () => {
    setEditingStudent(null);
    setName('');
    setClassId('');
    setEmail('');
    setError('');
    if (classes.length === 0 && instituteId) {
      setLoading(true);
      try {
        const classesData = await getClassesByInstitute(instituteId);
        setClasses(classesData);
      } catch (err) {
        console.error('Failed to load classes:', err);
        setError(err instanceof Error ? err.message : 'Failed to load classes');
      } finally {
        setLoading(false);
      }
    }
    setModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setName(student.name);
    setClassId(student.classId);
    setEmail(student.email || '');
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instituteId) return;
    setError('');
    setFormLoading(true);

    try {
      if (editingStudent) {
        await updateStudent(editingStudent.id, { name, classId, email });
      } else {
        await addStudent(name, classId, instituteId, email);
      }
      setModalOpen(false);
      await fetchData();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Operation failed';
      setError(message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (student: Student) => {
    if (!confirm(`Delete student "${student.name}"?`)) return;
    try {
      await deleteStudent(student.id);
      await fetchData();
    } catch (err) {
      console.error('Failed to delete student:', err);
    }
  };

  const getClassName = (cId: string) => classes.find((c) => c.id === cId)?.name || '—';

  const filteredStudents = filterClass
    ? students.filter((s) => s.classId === filterClass)
    : students;

  const columns = [
    {
      key: 'studentNumericId',
      header: 'Student ID',
      render: (s: Student) => <Badge variant="info">{s.studentNumericId}</Badge>,
    },
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    {
      key: 'classId',
      header: 'Class',
      render: (s: Student) => getClassName(s.classId),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (student: Student) => (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => openEditModal(student)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(student)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <DashboardLayout title="Manage Students">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Manage Students">
      <Card>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <p className="text-sm text-gray-500">{filteredStudents.length} student(s)</p>
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1"
            >
              <option value="">All Classes</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Button onClick={openAddModal}>Add Student</Button>
        </div>

        <Table
          columns={columns}
          data={filteredStudents}
          emptyMessage="No students yet. Add your first student."
        />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingStudent ? 'Edit Student' : 'Add Student'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          {editingStudent && (
            <div className="text-sm text-gray-500">
              Student ID: <Badge variant="info">{editingStudent.studentNumericId}</Badge>
            </div>
          )}
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input
            label="Email (optional)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Select
            label="Class"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            options={classes.map((c) => ({ value: c.id, label: c.name }))}
            placeholder={classes.length === 0 ? 'Loading classes...' : 'Select a class'}
            disabled={classes.length === 0}
            required={classes.length > 0}
          />
          {!editingStudent && (
            <p className="text-xs text-gray-400">
              A unique 6-digit Student ID will be auto-generated.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={formLoading}>
              {editingStudent ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageStudents;
