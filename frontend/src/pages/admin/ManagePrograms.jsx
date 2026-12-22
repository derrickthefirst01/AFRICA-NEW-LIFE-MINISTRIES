import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import ImageField from '../../components/admin/ImageField';
import StatusBadge from '../../components/admin/StatusBadge';
import EmptyState from '../../components/EmptyState';
import Loading from '../../components/Loading';
import useFetch from '../../hooks/useFetch';
import api, { apiError, mediaUrl } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = [
  'Education',
  'Church Ministry',
  'Health',
  'Community Development',
  'Child Sponsorship',
  'Youth Activities',
];

const EMPTY = {
  title: '',
  category: 'Education',
  summary: '',
  description: '',
  image: '',
  status: 'draft',
  featured: false,
  order: 0,
};

export default function ManagePrograms() {
  const toast = useToast();
  const { data, loading, error, refetch } = useFetch('/programs?all=true&limit=500');
  const programs = data?.programs || [];

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  const image = watch('image');
  const featured = watch('featured');

  const filtered = programs.filter((program) => {
    const matchesStatus = statusFilter === 'all' || program.status === statusFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      program.title.toLowerCase().includes(term) ||
      program.category.toLowerCase().includes(term) ||
      (program.summary || '').toLowerCase().includes(term);
    return matchesStatus && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setFormError('');
    reset(EMPTY);
    setModalOpen(true);
  }

  function openEdit(program) {
    setEditing(program);
    setFormError('');
    reset({
      title: program.title || '',
      category: program.category || 'Education',
      summary: program.summary || '',
      description: program.description || '',
      image: program.image || '',
      status: program.status || 'draft',
      featured: Boolean(program.featured),
      order: program.order ?? 0,
    });
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError('');
    const payload = {
      title: values.title.trim(),
      category: values.category,
      summary: values.summary.trim(),
      description: values.description.trim(),
      image: values.image.trim(),
      status: values.status,
      featured: Boolean(values.featured),
      order: Number(values.order) || 0,
    };

    try {
      if (editing) {
        await api.put(`/programs/${editing._id}`, payload);
        toast.success('Program updated.');
      } else {
        await api.post('/programs', payload);
        toast.success('Program created.');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(apiError(err, 'The program could not be saved.'));
    }
  }

  async function toggleStatus(program) {
    setBusyId(program._id);
    try {
      await api.put(`/programs/${program._id}`, {
        status: program.status === 'published' ? 'draft' : 'published',
      });
      toast.success(program.status === 'published' ? 'Program moved to draft.' : 'Program published.');
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The status could not be changed.'));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/programs/${deleting._id}`);
      toast.success('Program deleted.');
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The program could not be deleted.'));
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Programs"
        description="Create and manage the ministry programs displayed on the public website."
      >
        <Link to="/programs" target="_blank" rel="noopener noreferrer" className="admin-btn-ghost">
          <ExternalLink size={15} aria-hidden="true" />
          View public page
        </Link>
        <button type="button" onClick={openCreate} className="admin-btn-primary">
          <Plus size={16} aria-hidden="true" />
          New program
        </button>
      </AdminPageHeader>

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
            placeholder="Search programs…"
            className="admin-input pl-9"
            aria-label="Search programs"
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500" htmlFor="program-status-filter">
            Status
          </label>
          <select
            id="program-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="admin-input w-auto"
          >
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
          <span className="ml-auto text-xs font-semibold text-slate-400 sm:ml-2">
            {filtered.length} shown
          </span>
        </div>
      </div>

      {loading ? (
        <div className="admin-card">
          <Loading label="Loading programs…" />
        </div>
      ) : error ? (
        <div className="admin-card p-8 text-center">
          <p className="text-sm font-semibold text-brand-red">{error}</p>
          <button type="button" onClick={refetch} className="admin-btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : programs.length === 0 ? (
        <EmptyState
          title="No programs yet"
          message="Create the first program to display it on the public website."
          action={
            <button type="button" onClick={openCreate} className="admin-btn-primary">
              <Plus size={16} aria-hidden="true" />
              Create program
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching programs"
          message="Try a different search term or status filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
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
            <table className="w-full min-w-[820px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className="admin-th">Program</th>
                  <th className="admin-th">Category</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th">Order</th>
                  <th className="admin-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((program) => (
                  <tr key={program._id} className="transition hover:bg-slate-50/60">
                    <td className="admin-td">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          {program.image ? (
                            <img
                              src={mediaUrl(program.image)}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-300">
                              <Star size={16} aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 font-bold text-brand-navy">
                            <span className="truncate">{program.title}</span>
                            {program.featured && (
                              <Star
                                size={12}
                                className="shrink-0 fill-brand-gold text-brand-gold"
                                aria-label="Featured"
                              />
                            )}
                          </p>
                          <p className="mt-0.5 max-w-xs truncate text-xs text-slate-400">
                            {program.summary || 'No summary'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="admin-td">
                      <span className="badge bg-slate-100 text-slate-600">{program.category}</span>
                    </td>
                    <td className="admin-td">
                      <StatusBadge status={program.status} />
                    </td>
                    <td className="admin-td tabular-nums text-slate-500">{program.order ?? 0}</td>
                    <td className="admin-td">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => toggleStatus(program)}
                          disabled={busyId === program._id}
                          className="admin-btn-ghost !px-2.5 !py-2 text-xs"
                          title={program.status === 'published' ? 'Move to draft' : 'Publish'}
                        >
                          {busyId === program._id ? (
                            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                          ) : program.status === 'published' ? (
                            <EyeOff size={14} aria-hidden="true" />
                          ) : (
                            <Eye size={14} aria-hidden="true" />
                          )}
                          <span className="sr-only">
                            {program.status === 'published' ? 'Move to draft' : 'Publish'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(program)}
                          className="admin-btn-ghost !px-2.5 !py-2 text-xs"
                          title="Edit program"
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span className="sr-only">Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleting(program)}
                          className="admin-btn-danger !px-2.5 !py-2 text-xs"
                          title="Delete program"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span className="sr-only">Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit program' : 'New program'}
        description="Published programs appear on the public Programs page."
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
            <button
              type="submit"
              form="program-form"
              disabled={isSubmitting}
              className="admin-btn-primary"
            >
              {isSubmitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              {editing ? 'Save changes' : 'Create program'}
            </button>
          </>
        }
      >
        <form id="program-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {formError && (
            <div className="rounded-xl border border-brand-red/20 bg-brand-red/[0.05] px-4 py-3 text-sm font-semibold text-brand-red">
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-[1.4fr_0.6fr]">
            <div>
              <label className="admin-label" htmlFor="program-title">
                Title *
              </label>
              <input
                id="program-title"
                type="text"
                className="admin-input"
                {...register('title', {
                  required: 'Title is required.',
                  minLength: { value: 3, message: 'Use at least 3 characters.' },
                  maxLength: { value: 160, message: 'Keep the title under 160 characters.' },
                })}
              />
              {errors.title && <p className="field-error">{errors.title.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="program-category">
                Category *
              </label>
              <select
                id="program-category"
                className="admin-input"
                {...register('category', { required: 'Category is required.' })}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {errors.category && <p className="field-error">{errors.category.message}</p>}
            </div>
          </div>

          <div>
            <label className="admin-label" htmlFor="program-summary">
              Short summary
            </label>
            <textarea
              id="program-summary"
              rows={2}
              className="admin-input"
              placeholder="One or two sentences shown on program cards."
              {...register('summary', {
                maxLength: { value: 300, message: 'Keep the summary under 300 characters.' },
              })}
            />
            {errors.summary && <p className="field-error">{errors.summary.message}</p>}
          </div>

          <div>
            <label className="admin-label" htmlFor="program-description">
              Full description *
            </label>
            <textarea
              id="program-description"
              rows={8}
              className="admin-input"
              placeholder="Describe the program. Separate paragraphs with a blank line."
              {...register('description', {
                required: 'Description is required.',
                minLength: { value: 20, message: 'Write at least 20 characters.' },
                maxLength: { value: 6000, message: 'Keep the description under 6,000 characters.' },
              })}
            />
            {errors.description && <p className="field-error">{errors.description.message}</p>}
          </div>

          <ImageField
            value={image}
            onChange={(url) => setValue('image', url, { shouldDirty: true })}
            label="Program image"
          />

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="admin-label" htmlFor="program-status">
                Status
              </label>
              <select id="program-status" className="admin-input" {...register('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div>
              <label className="admin-label" htmlFor="program-order">
                Display order
              </label>
              <input
                id="program-order"
                type="number"
                min="0"
                max="999"
                className="admin-input"
                {...register('order', {
                  min: { value: 0, message: 'Minimum is 0.' },
                  max: { value: 999, message: 'Maximum is 999.' },
                })}
              />
              {errors.order && <p className="field-error">{errors.order.message}</p>}
            </div>
            <label className="flex items-end gap-3 pb-3">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-green focus:ring-brand-green"
                checked={featured}
                onChange={(event) => setValue('featured', event.target.checked, { shouldDirty: true })}
              />
              <span className="text-sm font-semibold text-slate-600">Featured program</span>
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete this program?"
        message={`“${deleting?.title || ''}” will be permanently removed from the website and database.`}
      />
    </>
  );
}
