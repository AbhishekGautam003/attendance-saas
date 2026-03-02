import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Table } from '../../components/ui/Table';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { getUsersByInstitute, createUser, updateUser, deleteUser } from '../../services/users';
import type { UserProfile } from '../../types';

const ManageTeachers: React.FC = () => {
  const { instituteId } = useAuth();
  const [teachers, setTeachers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<UserProfile | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const fetchTeachers = async () => {
    if (!instituteId) {
      setLoading(false);
      return;
    }
    try {
      const data = await getUsersByInstitute(instituteId, 'teacher');
      setTeachers(data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch teachers:', err);
      setError(err instanceof Error ? err.message : 'Failed to load teachers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchTeachers();
  }, [instituteId]);

  const openAddModal = () => {
    setEditingTeacher(null);
    setName('');
    setEmail('');
    setPassword('');
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (teacher: UserProfile) => {
    setEditingTeacher(teacher);
    setName(teacher.name);
    setEmail(teacher.email);
    setPassword('');
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instituteId) return;
    setError('');
    setFormLoading(true);

    try {
      if (editingTeacher) {
        await updateUser(editingTeacher.id, { name });
      } else {
        if (password.length < 6) {
          setError('Password must be at least 6 characters');
          setFormLoading(false);
          return;
        }
        await createUser(email, password, name, 'teacher', instituteId);
      }
      setModalOpen(false);
      await fetchTeachers();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Operation failed';
      setError(message);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (teacher: UserProfile) => {
    if (!confirm(`Delete teacher "${teacher.name}"?`)) return;
    try {
      await deleteUser(teacher.id);
      await fetchTeachers();
    } catch (err) {
      console.error('Failed to delete teacher:', err);
    }
  };

  const columns = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    {
      key: 'actions',
      header: 'Actions',
      render: (teacher: UserProfile) => (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => openEditModal(teacher)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(teacher)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <DashboardLayout title="Manage Teachers">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Manage Teachers">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">{teachers.length} teacher(s)</p>
          <Button onClick={openAddModal}>Add Teacher</Button>
        </div>

        <Table columns={columns} data={teachers} emptyMessage="No teachers yet. Add your first teacher." />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTeacher ? 'Edit Teacher' : 'Add Teacher'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          {!editingTeacher && (
            <>
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                required
              />
            </>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={formLoading}>
              {editingTeacher ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageTeachers;
