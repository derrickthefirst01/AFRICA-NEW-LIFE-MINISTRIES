import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Images,
  Loader2,
  Pencil,
  Plus,
  Search,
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
import { useAuth } from '../../context/AuthContext';
import { canDeleteContent } from '../../utils/permissions';

const CATEGORIES = ['Church', 'Children', 'Education', 'Community', 'Events', 'Projects'];

const EMPTY = {
  title: '',
  imageUrl: '',
  description: '',
  category: 'Community',
  status: 'published',
};

export default function ManageGallery() {
  const toast = useToast();
  const { user } = useAuth();
  const canDelete = canDeleteContent(user);
  const { data, loading, error, refetch } = useFetch('/gallery?all=true&limit=500');
  const items = data?.items || [];

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: EMPTY });

  const imageUrl = watch('imageUrl');

  const filtered = items.filter((item) => {
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      (item.title || '').toLowerCase().includes(term) ||
      (item.description || '').toLowerCase().includes(term);
    return matchesCategory && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setFormError('');
    reset(EMPTY);
    setModalOpen(true);
  }

  function openEdit(item) {
    setEditing(item);
    setFormError('');
    reset({
      title: item.title || '',
      imageUrl: item.imageUrl || '',
      description: item.description || '',
      category: item.category || 'Community',
      status: item.status || 'published',
    });
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError('');
    if (!values.imageUrl.trim()) {
      setFormError('Please upload or choose an image.');
      return;
    }

    const payload = {
      title: values.title.trim(),
      imageUrl: values.imageUrl.trim(),
      description: values.description.trim(),
      category: values.category,
      status: values.status,
    };

    try {
      if (editing) {
        await api.put(`/gallery/${editing._id}`, payload);
        toast.success('Photo updated.');
      } else {
        await api.post('/gallery', payload);
        toast.success('Photo added to the gallery.');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(apiError(err, 'The photo could not be saved.'));
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/gallery/${deleting._id}`);
      toast.success('Photo deleted.');
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The photo could not be deleted.'));
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Gallery"
        description="Upload and manage photos shown on the public gallery and homepage preview."
      >
        <Link to="/gallery" target="_blank" rel="noopener noreferrer" className="admin-btn-ghost">
          <ExternalLink size={15} aria-hidden="true" />
          View public page
        </Link>
        <button type="button" onClick={openCreate} className="admin-btn-primary">
          <Plus size={16} aria-hidden="true" />
          Add photo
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
            placeholder="Search photos…"
            className="admin-input pl-9"
            aria-label="Search photos"
          />
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-bold text-slate-500" htmlFor="gallery-category-filter">
            Category
          </label>
          <select
            id="gallery-category-filter"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="admin-input w-auto"
          >
            <option value="all">All</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <span className="ml-auto text-xs font-semibold text-slate-400 sm:ml-2">
            {filtered.length} shown
          </span>
        </div>
      </div>

      {loading ? (
        <div className="admin-card">
          <Loading label="Loading photos…" />
        </div>
      ) : error ? (
        <div className="admin-card p-8 text-center">
          <p className="text-sm font-semibold text-brand-red">{error}</p>
          <button type="button" onClick={refetch} className="admin-btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Images}
          title="No gallery photos yet"
          message="Upload the first photo to start building the public gallery."
          action={
            <button type="button" onClick={openCreate} className="admin-btn-primary">
              <Plus size={16} aria-hidden="true" />
              Add photo
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Images}
          title="No matching photos"
          message="Try a different search term or category."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
              }}
              className="admin-btn-ghost"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((item) => (
            <article
              key={item._id}
              className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="relative aspect-[4/3] bg-slate-100">
                <img
                  src={mediaUrl(item.imageUrl)}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-3 top-3">
                  <StatusBadge status={item.status} />
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-brand-navy">{item.title}</h3>
                    <p className="mt-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-slate-400">
                      {item.category}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="admin-btn-ghost !px-2.5 !py-2"
                      title="Edit photo"
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span className="sr-only">Edit</span>
                    </button>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleting(item)}
                        className="admin-btn-danger !px-2.5 !py-2"
                        title="Delete photo"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span className="sr-only">Delete</span>
                      </button>
                    )}
                  </div>
                </div>
                {item.description && (
                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{item.description}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit photo' : 'Add gallery photo'}
        description="Published photos may appear on the homepage and gallery page."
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
            <button type="submit" form="gallery-form" disabled={isSubmitting} className="admin-btn-primary">
              {isSubmitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              {editing ? 'Save changes' : 'Add photo'}
            </button>
          </>
        }
      >
        <form id="gallery-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {formError && (
            <div className="rounded-xl border border-brand-red/20 bg-brand-red/[0.05] px-4 py-3 text-sm font-semibold text-brand-red">
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-[1.4fr_0.6fr]">
            <div>
              <label className="admin-label" htmlFor="gallery-title">
                Title *
              </label>
              <input
                id="gallery-title"
                type="text"
                className="admin-input"
                {...register('title', {
                  required: 'Title is required.',
                  maxLength: { value: 160, message: 'Keep the title under 160 characters.' },
                })}
              />
              {errors.title && <p className="field-error">{errors.title.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="gallery-category">
                Category *
              </label>
              <select
                id="gallery-category"
                className="admin-input"
                {...register('category', { required: 'Category is required.' })}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <ImageField
            value={imageUrl}
            onChange={(url) => setValue('imageUrl', url, { shouldDirty: true })}
            label="Photo *"
          />

          <div>
            <label className="admin-label" htmlFor="gallery-description">
              Description
            </label>
            <textarea
              id="gallery-description"
              rows={3}
              className="admin-input"
              placeholder="A short caption shown with the photo."
              {...register('description', {
                maxLength: { value: 600, message: 'Keep the description under 600 characters.' },
              })}
            />
            {errors.description && <p className="field-error">{errors.description.message}</p>}
          </div>

          <div className="sm:max-w-xs">
            <label className="admin-label" htmlFor="gallery-status">
              Status
            </label>
            <select id="gallery-status" className="admin-input" {...register('status')}>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>

          <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
            Only upload photos the branch has permission to publish. Avoid images that reveal a
            child&apos;s private or identifying information without appropriate consent.
          </p>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete this photo?"
        message={`“${deleting?.title || ''}” will be permanently removed from the gallery.`}
      />
    </>
  );
}
