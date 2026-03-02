import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Table } from '../../components/ui/Table';
import { Loader } from '../../components/ui/Loader';
import { useAuth } from '../../hooks/useAuth';
import { getClassesByInstitute, addClass, updateClass, deleteClass } from '../../services/classes';
import { getUsersByInstitute } from '../../services/users';
import type { Class, UserProfile } from '../../types';

const ManageClasses: React.FC = () => {
  const { instituteId } = useAuth();
  const [classes, setClasses] = useState<Class[]>([]);
  const [teachers, setTeachers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [error, setError] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [teacherId, setTeacherId] = useState('');

  const fetchData = async () => {
    if (!instituteId) {
      setLoading(false);
      return;
    }
    try {
      const [classesData, teachersData] = await Promise.all([
        getClassesByInstitute(instituteId),
        getUsersByInstitute(instituteId, 'teacher'),
      ]);
      setClasses(classesData);
      setTeachers(teachersData);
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

  const openAddModal = () => {
    setEditingClass(null);
    setName('');
    setTeacherId('');
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (cls: Class) => {
    setEditingClass(cls);
    setName(cls.name);
    setTeacherId(cls.teacherId || '');
    setError('');
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!instituteId) return;
    setError('');
    setFormLoading(true);

    try {
      if (editingClass) {
        await updateClass(editingClass.id, { name, teacherId });
      } else {
        await addClass(name, instituteId, teacherId);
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

  const handleDelete = async (cls: Class) => {
    if (!confirm(`Delete class "${cls.name}"?`)) return;
    try {
      await deleteClass(cls.id);
      await fetchData();
    } catch (err) {
      console.error('Failed to delete class:', err);
    }
  };

  const getTeacherName = (tId?: string) =>
    teachers.find((t) => t.id === tId)?.name || 'Unassigned';

  const columns = [
    { key: 'name', header: 'Class Name' },
    {
      key: 'teacherId',
      header: 'Assigned Teacher',
      render: (cls: Class) => getTeacherName(cls.teacherId),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (cls: Class) => (
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => openEditModal(cls)}>
            Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => handleDelete(cls)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <DashboardLayout title="Manage Classes">
        <Loader />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Manage Classes">
      <Card>
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">{classes.length} class(es)</p>
          <Button onClick={openAddModal}>Add Class</Button>
        </div>

        <Table columns={columns} data={classes} emptyMessage="No classes yet. Create your first class." />
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingClass ? 'Edit Class' : 'Add Class'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
              {error}
            </div>
          )}
          <Input label="Class Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Select
            label="Assign Teacher (optional)"
            value={teacherId}
            onChange={(e) => setTeacherId(e.target.value)}
            options={teachers.map((t) => ({ value: t.id, label: t.name }))}
            placeholder="No teacher assigned"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={formLoading}>
              {editingClass ? 'Update' : 'Add'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageClasses;
