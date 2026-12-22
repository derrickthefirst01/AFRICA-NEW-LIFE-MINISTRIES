import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Newspaper,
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
import { formatDate } from '../../utils/format';

const CATEGORIES = ['Ministry News', 'Stories', 'Announcements', 'Community', 'Events'];

const EMPTY = {
  title: '',
  category: 'Ministry News',
  description: '',
  content: '',
  image: '',
  author: '',
  status: 'draft',
};

export default function ManageNews() {
  const toast = useToast();
  const { user } = useAuth();
  const canDelete = canDeleteContent(user);
  const { data, loading, error, refetch } = useFetch('/news?all=true&limit=300');
  const articles = data?.news || [];

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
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

  const filtered = articles.filter((article) => {
    const matchesCategory = categoryFilter === 'all' || article.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || article.status === statusFilter;
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      article.title.toLowerCase().includes(term) ||
      (article.description || '').toLowerCase().includes(term) ||
      (article.author || '').toLowerCase().includes(term);
    return matchesCategory && matchesStatus && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setFormError('');
    reset(EMPTY);
    setModalOpen(true);
  }

  function openEdit(article) {
    setEditing(article);
    setFormError('');
    reset({
      title: article.title || '',
      category: article.category || 'Ministry News',
      description: article.description || '',
      content: article.content || '',
      image: article.image || '',
      author: article.author || '',
      status: article.status || 'draft',
    });
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError('');
    const payload = {
      title: values.title.trim(),
      category: values.category,
      description: values.description.trim(),
      content: values.content.trim(),
      image: values.image.trim(),
      author: values.author.trim(),
      status: values.status,
    };

    try {
      if (editing) {
        await api.put(`/news/${editing._id}`, payload);
        toast.success('Article updated.');
      } else {
        await api.post('/news', payload);
        toast.success('Article created.');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(apiError(err, 'The article could not be saved.'));
    }
  }

  async function toggleStatus(article) {
    setBusyId(article._id);
    try {
      await api.put(`/news/${article._id}`, {
        status: article.status === 'published' ? 'draft' : 'published',
      });
      toast.success(article.status === 'published' ? 'Article moved to draft.' : 'Article published.');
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
      await api.delete(`/news/${deleting._id}`);
      toast.success('Article deleted.');
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The article could not be deleted.'));
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="News & stories"
        description="Write and publish news, announcements, and stories for the branch website."
      >
        <Link to="/news" target="_blank" rel="noopener noreferrer" className="admin-btn-ghost">
          <ExternalLink size={15} aria-hidden="true" />
          View public page
        </Link>
        <button type="button" onClick={openCreate} className="admin-btn-primary">
          <Plus size={16} aria-hidden="true" />
          New article
        </button>
      </AdminPageHeader>

      <div className="admin-card mb-5 flex flex-col gap-3 p-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="relative w-full xl:max-w-xs">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search articles…"
            className="admin-input pl-9"
            aria-label="Search articles"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold text-slate-500" htmlFor="news-category-filter">
            Category
          </label>
          <select
            id="news-category-filter"
            value={categoryFilter}
            onChange={(event) => setCategoryFilter(event.target.value)}
            className="admin-input w-auto"
          >
            <option value="all">All categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <label className="text-xs font-bold text-slate-500" htmlFor="news-status-filter">
            Status
          </label>
          <select
            id="news-status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="admin-input w-auto"
          >
            <option value="all">All</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
          <span className="ml-auto text-xs font-semibold text-slate-400">
            {filtered.length} shown
          </span>
        </div>
      </div>

      {loading ? (
        <div className="admin-card">
          <Loading label="Loading articles…" />
        </div>
      ) : error ? (
        <div className="admin-card p-8 text-center">
          <p className="text-sm font-semibold text-brand-red">{error}</p>
          <button type="button" onClick={refetch} className="admin-btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : articles.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="No articles yet"
          message="Write the first news article or story to share with the community."
          action={
            <button type="button" onClick={openCreate} className="admin-btn-primary">
              <Plus size={16} aria-hidden="true" />
              Write article
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Newspaper}
          title="No matching articles"
          message="Try a different search or filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategoryFilter('all');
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
            <table className="w-full min-w-[860px] border-collapse">
              <thead className="bg-slate-50">
                <tr>
                  <th className="admin-th">Article</th>
                  <th className="admin-th">Category</th>
                  <th className="admin-th">Author</th>
                  <th className="admin-th">Status</th>
                  <th className="admin-th">Created</th>
                  <th className="admin-th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((article) => (
                  <tr key={article._id} className="transition hover:bg-slate-50/60">
                    <td className="admin-td">
                      <div className="flex items-center gap-3">
                        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                          {article.image ? (
                            <img
                              src={mediaUrl(article.image)}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-300">
                              <Newspaper size={17} aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-sm truncate font-bold text-brand-navy">{article.title}</p>
                          <p className="mt-0.5 max-w-sm truncate text-xs text-slate-400">
                            {article.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="admin-td">
                      <span className="badge bg-slate-100 text-slate-600">{article.category}</span>
                    </td>
                    <td className="admin-td text-xs text-slate-500">{article.author || '—'}</td>
                    <td className="admin-td">
                      <StatusBadge status={article.status} />
                    </td>
                    <td className="admin-td whitespace-nowrap text-xs text-slate-500">
                      {formatDate(article.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="admin-td">
                      <div className="flex items-center justify-end gap-1">
                        {article.status === 'published' && (
                          <Link
                            to={`/news/${article.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-btn-ghost !px-2.5 !py-2"
                            title="Open article"
                          >
                            <ExternalLink size={14} aria-hidden="true" />
                            <span className="sr-only">Open article</span>
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleStatus(article)}
                          disabled={busyId === article._id}
                          className="admin-btn-ghost !px-2.5 !py-2"
                          title={article.status === 'published' ? 'Move to draft' : 'Publish'}
                        >
                          {busyId === article._id ? (
                            <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                          ) : article.status === 'published' ? (
                            <EyeOff size={14} aria-hidden="true" />
                          ) : (
                            <Eye size={14} aria-hidden="true" />
                          )}
                          <span className="sr-only">
                            {article.status === 'published' ? 'Move to draft' : 'Publish'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(article)}
                          className="admin-btn-ghost !px-2.5 !py-2"
                          title="Edit article"
                        >
                          <Pencil size={14} aria-hidden="true" />
                          <span className="sr-only">Edit</span>
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleting(article)}
                            className="admin-btn-danger !px-2.5 !py-2"
                            title="Delete article"
                          >
                            <Trash2 size={14} aria-hidden="true" />
                            <span className="sr-only">Delete</span>
                          </button>
                        )}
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
        title={editing ? 'Edit article' : 'New article'}
        description="Published articles appear on the public News & Events page."
        size="xl"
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
            <button type="submit" form="news-form" disabled={isSubmitting} className="admin-btn-primary">
              {isSubmitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              {editing ? 'Save changes' : 'Create article'}
            </button>
          </>
        }
      >
        <form id="news-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {formError && (
            <div className="rounded-xl border border-brand-red/20 bg-brand-red/[0.05] px-4 py-3 text-sm font-semibold text-brand-red">
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-[1.5fr_0.5fr]">
            <div>
              <label className="admin-label" htmlFor="news-title">
                Title *
              </label>
              <input
                id="news-title"
                type="text"
                className="admin-input"
                {...register('title', {
                  required: 'Title is required.',
                  maxLength: { value: 180, message: 'Keep the title under 180 characters.' },
                })}
              />
              {errors.title && <p className="field-error">{errors.title.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="news-category">
                Category *
              </label>
              <select
                id="news-category"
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

          <div>
            <label className="admin-label" htmlFor="news-description">
              Short description *
            </label>
            <textarea
              id="news-description"
              rows={3}
              className="admin-input"
              placeholder="A short summary shown on cards and in search results."
              {...register('description', {
                required: 'Description is required.',
                maxLength: { value: 500, message: 'Keep the description under 500 characters.' },
              })}
            />
            {errors.description && <p className="field-error">{errors.description.message}</p>}
          </div>

          <div>
            <label className="admin-label" htmlFor="news-content">
              Article content *
            </label>
            <textarea
              id="news-content"
              rows={12}
              className="admin-input font-normal"
              placeholder="Write the full article. Separate paragraphs with a blank line."
              {...register('content', {
                required: 'Content is required.',
                minLength: { value: 20, message: 'Write at least 20 characters.' },
                maxLength: { value: 40000, message: 'Keep the content under 40,000 characters.' },
              })}
            />
            {errors.content && <p className="field-error">{errors.content.message}</p>}
          </div>

          <ImageField
            value={image}
            onChange={(url) => setValue('image', url, { shouldDirty: true })}
            label="Article image"
          />

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="admin-label" htmlFor="news-author">
                Author
              </label>
              <input
                id="news-author"
                type="text"
                className="admin-input"
                placeholder="Defaults to your name"
                {...register('author', {
                  maxLength: { value: 120, message: 'Keep the author under 120 characters.' },
                })}
              />
              {errors.author && <p className="field-error">{errors.author.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="news-status">
                Status
              </label>
              <select id="news-status" className="admin-input" {...register('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <p className="rounded-xl bg-slate-50 px-4 py-3 text-xs leading-5 text-slate-500">
            News can be published by all staff roles. Deleting articles is limited to branch admins
            and super admins.
          </p>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete this article?"
        message={`“${deleting?.title || ''}” will be permanently removed from the website.`}
      />
    </>
  );
}
