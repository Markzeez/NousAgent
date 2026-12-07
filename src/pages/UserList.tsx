import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDistanceToNow } from "date-fns";
import { ArrowLeft, ChevronLeft, ChevronRight, Pencil, ShieldCheck, Trash2, Users } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/lib/auth";
import { adminApi } from "@/lib/api";
import type { AdminUserUpdate, User } from "@/types";

const PAGE_SIZE = 20;

const ROLE_BADGES: Record<string, string> = {
  PATIENT: "bg-blue-100 text-blue-700",
  DOCTOR: "bg-green-100 text-green-700",
  PHARMACIST: "bg-purple-100 text-purple-700",
  NURSE: "bg-pink-100 text-pink-700",
  LAB_SCIENTIST: "bg-indigo-100 text-indigo-700",
  ADMIN: "bg-red-100 text-red-700",
};

export default function UserList() {
  const { user: currentUser } = useAuth();
  const isAdmin = currentUser?.role === "ADMIN";
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState<AdminUserUpdate>({});
  const [saving, setSaving] = useState(false);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError(false);
    try {
      const response = await adminApi.listUsers(page, PAGE_SIZE);
      setUsers(response.data);
      setTotalUsers(response.total);
    } catch {
      setLoadError(true);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <ShieldCheck className="mx-auto h-12 w-12 text-slate-400" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Access denied</h1>
          <p className="mt-2 text-slate-600">Admin access is required to view users.</p>
          <Link to="/dashboard" className="mt-5 inline-block font-semibold text-sky-600 hover:text-sky-700">
            Return to dashboard
          </Link>
        </div>
      </main>
    );
  }

  function startEditing(target: User) {
    setEditingUser(target);
    setEditForm({
      name: target.name,
      role: target.role,
      is_verified: target.is_verified,
      is_available: target.is_available,
      specialty: target.specialty || "",
      license_number: target.license_number || "",
    });
  }

  async function saveUser() {
    if (!editingUser) return;
    setSaving(true);
    try {
      await adminApi.updateUser(editingUser.id, editForm);
      toast.success("User updated");
      setEditingUser(null);
      await loadUsers();
    } catch {
      toast.error("Failed to update user");
    } finally {
      setSaving(false);
    }
  }

  async function deleteUser(target: User) {
    if (target.id === currentUser?.id) {
      toast.error("You cannot delete your own account here");
      return;
    }
    if (!window.confirm(`Delete ${target.name}'s account? This cannot be undone.`)) return;

    setDeletingUserId(target.id);
    try {
      await adminApi.deleteUser(target.id);
      toast.success("User deleted");
      if (users.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await loadUsers();
      }
    } catch {
      toast.error("Failed to delete user");
    } finally {
      setDeletingUserId(null);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-sky-600">
            <ArrowLeft size={17} />
            Admin dashboard
          </Link>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <header className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <Users size={22} />
              </span>
              <div>
                <h1 className="text-xl font-bold text-slate-900">User directory</h1>
                <p className="mt-1 text-sm text-slate-500">Review account roles, verification, availability, and join dates.</p>
              </div>
            </div>
            <p className="text-sm text-slate-500">
              {totalUsers.toLocaleString()} {totalUsers === 1 ? "user" : "users"}
            </p>
          </header>

          {loading ? (
            <div className="space-y-4 p-6" aria-label="Loading users">
              {[...Array(5)].map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-lg bg-slate-100" />
              ))}
            </div>
          ) : loadError ? (
            <div className="px-6 py-12 text-center">
              <p className="font-medium text-slate-800">Could not load the user list.</p>
              <button onClick={() => void loadUsers()} className="mt-3 font-semibold text-sky-600 hover:text-sky-700">
                Try again
              </button>
            </div>
          ) : users.length === 0 ? (
            <div className="px-6 py-12 text-center text-slate-500">No users found.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px]">
                  <thead className="border-b border-slate-100 bg-slate-50">
                    <tr>
                      {["User", "Role", "Account activity", "Professional details", "Joined", "Actions"].map((heading) => (
                        <th key={heading} className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((listedUser) => (
                      <tr key={listedUser.id} className="transition hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <p className="font-medium text-slate-900">{listedUser.name}</p>
                          <p className="mt-1 text-sm text-slate-500">{listedUser.email}</p>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${ROLE_BADGES[listedUser.role] || "bg-slate-100 text-slate-700"}`}>
                            {listedUser.role.replace(/_/g, " ")}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-col gap-1.5 text-sm">
                            <span className={listedUser.is_verified ? "text-emerald-700" : "text-amber-700"}>
                              {listedUser.is_verified ? "Verified" : "Verification pending"}
                            </span>
                            <span className="text-slate-500">
                              {listedUser.is_available ? "Available" : "Unavailable"}
                            </span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-600">
                          {listedUser.specialty && <p>{listedUser.specialty}</p>}
                          {listedUser.license_number && <p className="mt-1 text-xs text-slate-500">License: {listedUser.license_number}</p>}
                          {!listedUser.specialty && !listedUser.license_number && <span className="text-slate-400">—</span>}
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDistanceToNow(new Date(listedUser.created_at), { addSuffix: true })}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <button onClick={() => startEditing(listedUser)} className="inline-flex items-center gap-1 text-sm font-medium text-sky-600 hover:text-sky-800">
                              <Pencil size={15} /> Edit
                            </button>
                            <button
                              onClick={() => void deleteUser(listedUser)}
                              disabled={deletingUserId === listedUser.id || listedUser.id === currentUser.id}
                              className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Trash2 size={15} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <footer className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="text-sm text-slate-500">
                  Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, totalUsers)} of {totalUsers} users
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                    disabled={page === 1}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>
                  <button
                    onClick={() => setPage((currentPage) => currentPage + 1)}
                    disabled={page * PAGE_SIZE >= totalUsers}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next <ChevronRight size={16} />
                  </button>
                </div>
              </footer>
            </>
          )}
        </section>
      </div>

      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4" role="presentation">
          <section role="dialog" aria-modal="true" aria-labelledby="edit-user-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <h2 id="edit-user-title" className="text-xl font-bold text-slate-900">Edit {editingUser.name}</h2>
            <div className="mt-5 space-y-4">
              <label className="block text-sm font-medium text-slate-700">
                Name
                <input
                  value={editForm.name || ""}
                  onChange={(event) => setEditForm({ ...editForm, name: event.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Role
                <select
                  value={editForm.role || ""}
                  onChange={(event) => setEditForm({ ...editForm, role: event.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                >
                  <option value="PATIENT">Patient</option>
                  <option value="DOCTOR">Doctor</option>
                  <option value="PHARMACIST">Pharmacist</option>
                  <option value="NURSE">Nurse</option>
                  <option value="LAB_SCIENTIST">Lab Scientist</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </label>
              <div className="flex gap-6">
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={editForm.is_verified || false}
                    onChange={(event) => setEditForm({ ...editForm, is_verified: event.target.checked })}
                    className="rounded border-slate-300 text-sky-600"
                  />
                  Verified
                </label>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={editForm.is_available || false}
                    onChange={(event) => setEditForm({ ...editForm, is_available: event.target.checked })}
                    className="rounded border-slate-300 text-sky-600"
                  />
                  Available
                </label>
              </div>
              <label className="block text-sm font-medium text-slate-700">
                Specialty
                <input
                  value={editForm.specialty || ""}
                  onChange={(event) => setEditForm({ ...editForm, specialty: event.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                License number
                <input
                  value={editForm.license_number || ""}
                  onChange={(event) => setEditForm({ ...editForm, license_number: event.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </label>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setEditingUser(null)} disabled={saving} className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                  Cancel
                </button>
                <button onClick={() => void saveUser()} disabled={saving} className="flex-1 rounded-lg bg-sky-500 px-4 py-2.5 font-semibold text-white hover:bg-sky-600 disabled:opacity-50">
                  {saving ? "Saving…" : "Save changes"}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
