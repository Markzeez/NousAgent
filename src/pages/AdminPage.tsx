import { useState, useEffect, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { adminApi } from '@/lib/api';
import type { AdminStats, User, Post, AdminUserUpdate } from '@/types';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import {
  FlaskConical,
  HeartPulse,
  MessageSquare,
  Pill,
  ShieldCheck,
  Stethoscope,
  UserStar,
} from 'lucide-react';
import { BarChart3, Users, FileText, UserCheck } from 'lucide-react';

const ROLE_BADGES: Record<string, string> = {
  PATIENT: 'bg-blue-100 text-blue-700',
  DOCTOR: 'bg-green-100 text-green-700',
  PHARMACIST: 'bg-purple-100 text-purple-700',
  NURSE: 'bg-pink-100 text-pink-700',
  LAB_SCIENTIST: 'bg-indigo-100 text-indigo-700',
  ADMIN: 'bg-red-100 text-red-700',
};

const STATUS_BADGES: Record<string, string> = {
  OPEN: 'bg-green-100 text-green-700',
  ANSWERED: 'bg-blue-100 text-blue-700',
  CLOSED: 'bg-gray-100 text-gray-700',
};

export default function AdminPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'stats' | 'users' | 'posts'>(
    'stats',
  );
  const [userPage, setUserPage] = useState(1);
  const [postPage, setPostPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalPosts, setTotalPosts] = useState(0);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<AdminUserUpdate>({});

  // Check admin access
  if (!user || user.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">
            <UserStar />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Access Denied
          </h1>
          <p className="text-gray-500">Admin access required</p>
        </div>
      </div>
    );
  }

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'posts') fetchPosts();
  }, [activeTab, userPage, postPage]);

  async function fetchStats() {
    try {
      const data = await adminApi.getStats();
      setStats(data);
    } catch (error) {
      toast.error('Failed to load stats');
    } finally {
      setLoading(false);
    }
  }

  async function fetchUsers() {
    try {
      const res = await adminApi.listUsers(userPage);
      setUsers(res.data);
      setTotalUsers(res.total);
    } catch (error) {
      toast.error('Failed to load users');
    }
  }

  async function fetchPosts() {
    try {
      const res = await adminApi.listPosts(postPage);
      setPosts(res.data);
      setTotalPosts(res.total);
    } catch (error) {
      toast.error('Failed to load posts');
    }
  }

  async function handleUpdateUser(u: User) {
    setEditingUser(u);
    setEditForm({
      name: u.name,
      role: u.role,
      is_verified: u.is_verified,
      is_available: u.is_available,
      specialty: u.specialty || '',
      license_number: u.license_number || '',
    });
  }

  async function saveUserEdit() {
    if (!editingUser) return;
    try {
      await adminApi.updateUser(editingUser.id, editForm);
      toast.success('User updated');
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user');
    }
  }

  async function handleDeleteUser(id: string) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await adminApi.deleteUser(id);
      toast.success('User deleted');
      fetchUsers();
      fetchStats();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  }

  async function handleDeletePost(id: string) {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await adminApi.deletePost(id);
      toast.success('Post deleted');
      fetchPosts();
      fetchStats();
    } catch (error) {
      toast.error('Failed to delete post');
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="text-gray-500 mt-1">
              Manage users, content, and view statistics
            </p>
          </div>
          <Link
            to="/admin/users"
            className="rounded-xl bg-sky-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-sky-600"
          >
            Open user directory
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-100 p-1 mb-6">
          {[
            { id: 'stats', label: ' Statistics', icon: <BarChart3 /> },
            { id: 'users', label: ' Users', icon: <Users /> },
            { id: 'posts', label: ' Posts', icon: <FileText /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-sky-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading && activeTab === 'stats' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-gray-100 p-6 animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        )}

        {/* Stats Tab */}
        {activeTab === 'stats' && stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Users"
              value={stats.total_users}
              icon={<Users className="w-6 h-6 text-white" />}
              color="bg-blue-500"
            />
            <StatCard
              title="Patients"
              value={stats.total_patients}
              icon={<UserCheck className="w-6 h-6 text-white" />}
              color="bg-blue-600"
            />
            <StatCard
              title="Doctors"
              value={stats.total_doctors}
              icon={<Stethoscope className="w-6 h-6 text-white" />}
              color="bg-green-600"
            />
            <StatCard
              title="Pharmacists"
              value={stats.total_pharmacists}
              icon={<Pill className="w-6 h-6 text-white" />}
              color="bg-purple-600"
            />
            <StatCard
              title="Nurses"
              value={stats.total_nurses}
              icon={<HeartPulse className="w-6 h-6 text-white" />}
              color="bg-pink-600"
            />
            <StatCard
              title="Lab Scientists"
              value={stats.total_lab_scientists}
              icon={<FlaskConical className="w-6 h-6 text-white" />}
              color="bg-indigo-600"
            />
            <StatCard
              title="Admins"
              value={stats.total_admins}
              icon={<ShieldCheck className="w-6 h-6 text-white" />}
              color="bg-red-600"
            />
            <StatCard
              title="Forum Posts"
              value={stats.total_posts}
              icon={<MessageSquare className="w-6 h-6 text-white" />}
              color="bg-amber-600"
            />
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      User
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Role
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Joined
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-sky-100 flex items-center justify-center">
                            <span className="font-medium">
                              {u.name?.[0]?.toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {u.name}
                            </p>
                            <p className="text-sm text-gray-500">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${ROLE_BADGES[u.role] || 'bg-gray-100 text-gray-700'}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${u.is_verified ? 'bg-green-500' : 'bg-gray-300'}`}
                          ></span>
                          <span className="text-sm text-gray-600">
                            {u.is_verified ? 'Verified' : 'Pending'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {u.specialty || u.license_number ? (
                          <>
                            {u.specialty && <p>{u.specialty}</p>}
                            {u.license_number && (
                              <p>License: {u.license_number}</p>
                            )}
                          </>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDistanceToNow(new Date(u.created_at), {
                          addSuffix: true,
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleUpdateUser(u)}
                            className="px-3 py-1.5 text-sm text-sky-600 hover:text-sky-800 font-medium"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id)}
                            className="px-3 py-1.5 text-sm text-red-600 hover:text-red-800 font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalUsers > users.length && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Showing {users.length} of {totalUsers} users
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                    disabled={userPage === 1}
                    className="px-4 py-2 border border-gray-300 rounded-xl disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setUserPage((p) => p + 1)}
                    disabled={userPage * 20 >= totalUsers}
                    className="px-4 py-2 border border-gray-300 rounded-xl disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Posts Tab */}
        {activeTab === 'posts' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Post
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Author
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase">
                      Created
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {posts.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900 max-w-xs truncate">
                          {p.title}
                        </p>
                        <p className="text-sm text-gray-500 max-w-xs truncate">
                          {p.content}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-medium">
                          {p.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGES[p.status] || 'bg-gray-100 text-gray-700'}`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600">
                          {p.author?.name || 'Unknown'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {p.author?.email || ''}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {formatDistanceToNow(new Date(p.created_at), {
                          addSuffix: true,
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDeletePost(p.id)}
                          className="px-3 py-1.5 text-sm text-red-600 hover:text-red-800 font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPosts > posts.length && (
              <div className="p-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  Showing {posts.length} of {totalPosts} posts
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPostPage((p) => Math.max(1, p - 1))}
                    disabled={postPage === 1}
                    className="px-4 py-2 border border-gray-300 rounded-xl disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPostPage((p) => p + 1)}
                    disabled={postPage * 20 >= totalPosts}
                    className="px-4 py-2 border border-gray-300 rounded-xl disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Edit User Modal */}
        {editingUser && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <h2 className="text-xl font-semibold mb-6">
                Edit User: {editingUser.name}
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={editForm.name || ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Role
                  </label>
                  <select
                    value={editForm.role || ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, role: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                  >
                    <option value="PATIENT">Patient</option>
                    <option value="DOCTOR">Doctor</option>
                    <option value="PHARMACIST">Pharmacist</option>
                    <option value="NURSE">Nurse</option>
                    <option value="LAB_SCIENTIST">Lab Scientist</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </div>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 flex-1">
                    <input
                      type="checkbox"
                      checked={editForm.is_verified || false}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          is_verified: e.target.checked,
                        })
                      }
                      className="rounded border-gray-300 text-sky-500"
                    />
                    <span className="text-sm text-gray-700">Verified</span>
                  </label>
                  <label className="flex items-center gap-2 flex-1">
                    <input
                      type="checkbox"
                      checked={editForm.is_available || false}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          is_available: e.target.checked,
                        })
                      }
                      className="rounded border-gray-300 text-sky-500"
                    />
                    <span className="text-sm text-gray-700">Available</span>
                  </label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Specialty
                  </label>
                  <input
                    type="text"
                    value={editForm.specialty || ''}
                    onChange={(e) =>
                      setEditForm({ ...editForm, specialty: e.target.value })
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    License Number
                  </label>
                  <input
                    type="text"
                    value={editForm.license_number || ''}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        license_number: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setEditingUser(null)}
                    className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveUserEdit}
                    className="flex-1 px-4 py-2.5 bg-sky-500 text-white rounded-xl font-medium hover:bg-sky-600"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: ReactNode;
  color: string;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-500">{title}</span>
        <span className={`p-2 rounded-xl ${color} text-white text-xl`}>
          {icon}
        </span>
      </div>
      <p className="text-3xl font-bold text-gray-900">
        {value.toLocaleString()}
      </p>
    </div>
  );
}
