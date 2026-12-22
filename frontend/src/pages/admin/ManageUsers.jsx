import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Loading from '../../components/Loading';
import useFetch from '../../hooks/useFetch';
import api, { apiError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from '../../utils/permissions';
import { formatDate, initials } from '../../utils/format';

const ROLES = ['super_admin', 'branch_admin', 'content_editor'];

const EMPTY = {
  fullName: '',
  username: '',
  email: '',
  role: 'content_editor',
  password: '',
  confirmPassword: '',
  active: true,
};

export default function ManageUsers() {
  const toast = useToast();
  const { user: currentUser } = useAuth();
  const { data, loading, error, refetch } = useFetch('/users');
  const users = data?.users || [];

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  const role = watch('role');
  const active = watch('active');
  const isSelf = Boolean(editing && currentUser && editing._id === currentUser._id);

  const filtered = users.filter((account) => {
    const matchesRole = roleFilter === 'all' || account.role === roleFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      account.fullName.toLowerCase().includes(term) ||
      account.username.toLowerCase().includes(term) ||
      account.email.toLowerCase().includes(term);
    return matchesRole && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setFormError('');
    setShowPassword(false);
    reset(EMPTY);
    setModalOpen(true);
  }

  function openEdit(account) {
    setEditing(account);
    setFormError('');
    setShowPassword(false);
    reset({
      fullName: account.fullName || '',
      username: account.username || '',
      email: account.email || '',
      role: account.role || 'content_editor',
      password: '',
      confirmPassword: '',
      active: account.active !== false,
    });
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError('');

    if (values.password || values.confirmPassword) {
      if (values.password.length < 10) {
        setFormError('Password must be at least 10 characters.');
        return;
      }
      if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
        setFormError('Password must contain at least one letter and one number.');
        return;
      }
      if (values.password !== values.confirmPassword) {
        setFormError('The password confirmation does not match.');
        return;
      }
    }

    const payload = {
      fullName: values.fullName.trim(),
      username: values.username.trim().toLowerCase(),
      email: values.email.trim(),
      role: values.role,
    };

    if (values.password) payload.password = values.password;
    if (!isSelf) payload.active = Boolean(values.active);

    try {
      if (editing) {
        await api.put(`/users/${editing._id}`, payload);
        toast.success('Staff account updated.');
      } else {
        if (!values.password) {
          setFormError('A password is required for a new account.');
          return;
        }
        await api.post('/users', { ...payload, active: Boolean(values.active) });
        toast.success('Staff account created.');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(apiError(err, 'The account could not be saved.'));
    }
  }

  async function toggleActive(account) {
    setBusyId(account._id);
    try {
      await api.put(`/users/${account._id}`, { active: !account.active });
      toast.success(account.active ? 'Account deactivated.' : 'Account activated.');
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The account status could not be changed.'));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/users/${deleting._id}`);
      toast.success('Staff account deleted.');
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The account could not be deleted.'));
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Administration"
        title="Staff users"
        description="Create and manage staff accounts. There is no public registration — only super admins can add staff."
      >
        <button type="button" onClick={openCreate} className="admin-btn-primary">
          <Plus size={16} aria-hidden="true" />
          New staff account
        </button>
      </AdminPageHeader>

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand-green/15 bg-brand-greenLight/60 p-4">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
        <p className="text-xs leading-6 text-slate-600">
          <span className="font-bold text-brand-navy">Least privilege:</span> give each person only
          the access they need. Passwords are hashed with bcrypt and are never displayed or returned
          by the API.
        </p>
      </div>

      <div className="admin-card mb-5 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search staff…"
            className="admin-input pl-9"
            aria-label="Search staff"
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500" htmlFor="user-role-filter">
            Role
          </label>
          <select
            id="user-role-filter"
            value={roleFilter}
            onChange={(event) => setRoleFilter(event.target.value)}
            className="admin-input w-auto"
          >
            <option value="all">All roles</option>
            {ROLES.map((item) => (
              <option key={item} value={item}>
                {ROLE_LABELS[item]}
              </option>
            ))}
          </select>
          <span className="ml-auto text-xs font-semibold text-slate-400">
            {filtered.length} shown
          </span>
        </div>
      </div>

      {loading ? (
        <div className="admin-card">
          <Loading label="Loading staff accounts…" />
        </div>
      ) : error ? (
        <div className="admin-card p-8 text-center">
          <p className="text-sm font-semibold text-brand-red">{error}</p>
          <button type="button" onClick={refetch} className="admin-btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching staff accounts"
          message="Try a different search or role filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setRoleFilter('all');
              }}
              className="admin-btn-ghost"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="admin-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className="admin-th">Staff member</th>
                  <th className="admin-th">Role</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th">Last sign-in</th>
                  <th className="admin-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((account) => {
                  const self = account._id === currentUser?._id;
                  return (
                    <tr key={account._id} className="transition hover:bg-slate-50/60">
                      <td className="admin-td">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-greenLight text-[11px] font-extrabold text-brand-green">
                            {initials(account.fullName) || '?'}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-brand-navy">
                              {account.fullName}
                              {self && (
                                <span className="ml-2 rounded bg-brand-navy/5 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-slate-500">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-slate-400">
                              @{account.username} · {account.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="admin-td">
                        <span className="badge bg-slate-100 text-slate-600">
                          {ROLE_LABELS[account.role] || account.role}
                        </span>
                      </td>
                      <td className="admin-td">
                        <span
                          className={`badge ${
                            account.active
                              ? 'bg-brand-greenLight text-brand-green'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {account.active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="admin-td whitespace-nowrap text-xs text-slate-500">
                        {account.lastLoginAt
                          ? formatDate(account.lastLoginAt, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })
                          : 'Never'}
                      </td>
                      <td className="admin-td">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => toggleActive(account)}
                            disabled={self || busyId === account._id}
                            className="admin-btn-ghost !px-2.5 !py-2"
                            title={account.active ? 'Deactivate account' : 'Activate account'}
                          >
                            {busyId === account._id ? (
                              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                            ) : account.active ? (
                              <UserX size={14} aria-hidden="true" />
                            ) : (
                              <UserCheck size={14} aria-hidden="true" />
                            )}
                            <span className="sr-only">
                              {account.active ? 'Deactivate account' : 'Activate account'}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(account)}
                            className="admin-btn-ghost !px-2.5 !py-2"
                            title="Edit account"
                          >
                            <Pencil size={14} aria-hidden="true" />
                            <span className="sr-only">Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleting(account)}
                            disabled={self}
                            className="admin-btn-danger !px-2.5 !py-2"
                            title={self ? 'You cannot delete your own account' : 'Delete account'}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            <span className="sr-only">Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit staff account' : 'New staff account'}
        description="Staff accounts control access to the dashboard. Store passwords securely and share them privately."
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="admin-btn-ghost"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button type="submit" form="user-form" disabled={isSubmitting} className="admin-btn-primary">
              {isSubmitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              {editing ? 'Save changes' : 'Create account'}
            </button>
          </>
        }
      >
        <form id="user-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {formError && (
            <div className="rounded-xl border border-brand-red/20 bg-brand-red/[0.05] px-4 py-3 text-sm font-semibold text-brand-red">
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="admin-label" htmlFor="user-fullname">
                Full name *
              </label>
              <input
                id="user-fullname"
                type="text"
                className="admin-input"
                {...register('fullName', {
                  required: 'Full name is required.',
                  maxLength: { value: 120, message: 'Keep the name under 120 characters.' },
                })}
              />
              {errors.fullName && <p className="field-error">{errors.fullName.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="user-username">
                Username *
              </label>
              <input
                id="user-username"
                type="text"
                autoComplete="off"
                className="admin-input"
                placeholder="e.g. j.mugisha"
                {...register('username', {
                  required: 'Username is required.',
                  pattern: {
                    value: /^[a-z0-9._-]{3,40}$/i,
                    message: 'Use 3–40 letters, numbers, dots, dashes, or underscores.',
                  },
                })}
              />
              {errors.username && <p className="field-error">{errors.username.message}</p>}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="admin-label" htmlFor="user-email">
                Email address *
              </label>
              <input
                id="user-email"
                type="email"
                autoComplete="off"
                className="admin-input"
                {...register('email', {
                  required: 'Email is required.',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Please enter a valid email address.',
                  },
                })}
              />
              {errors.email && <p className="field-error">{errors.email.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="user-role">
                Role *
              </label>
              <select
                id="user-role"
                className="admin-input"
                disabled={isSelf}
                {...register('role', { required: 'Role is required.' })}
              >
                {ROLES.map((item) => (
                  <option key={item} value={item}>
                    {ROLE_LABELS[item]}
                  </option>
                ))}
              </select>
              {isSelf && <p className="field-hint">You cannot change your own role.</p>}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="flex items-center gap-2 text-xs font-bold text-slate-600">
              <KeyRound size={14} aria-hidden="true" />
              {editing ? 'Reset password' : 'Initial password'}
            </p>
            {editing && (
              <p className="mt-1 text-xs text-slate-400">
                Leave both fields blank to keep the current password.
              </p>
            )}
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="admin-label" htmlFor="user-password">
                  {editing ? 'New password' : 'Password *'}
                </label>
                <div className="relative">
                  <input
                    id="user-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className="admin-input pr-11"
                    {...register('password', {
                      validate: (value) => {
                        if (!editing && !value) return 'A password is required.';
                        if (value && value.length < 10) return 'Use at least 10 characters.';
                        if (value && (!/[A-Za-z]/.test(value) || !/\d/.test(value))) {
                          return 'Include at least one letter and one number.';
                        }
                        return true;
                      },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200/60"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {errors.password && <p className="field-error">{errors.password.message}</p>}
              </div>
              <div>
                <label className="admin-label" htmlFor="user-confirm">
                  Confirm password
                </label>
                <input
                  id="user-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  className="admin-input"
                  {...register('confirmPassword', {
                    validate: (value, values) =>
                      value === values.password || 'The password confirmation does not match.',
                  })}
                />
                {errors.confirmPassword && (
                  <p className="field-error">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-5 text-slate-400">
              At least 10 characters, including one letter and one number.
            </p>
          </div>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-brand-green focus:ring-brand-green"
              checked={isSelf ? true : active}
              disabled={isSelf}
              onChange={(event) => setValue('active', event.target.checked, { shouldDirty: true })}
            />
            <span className="text-sm font-semibold text-slate-600">Account is active</span>
          </label>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold text-brand-navy">{ROLE_LABELS[role]}</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">{ROLE_DESCRIPTIONS[role]}</p>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete this staff account?"
        message={`${deleting?.fullName || 'This account'} will lose access immediately. This cannot be undone.`}
      />
    </>
  );
}
