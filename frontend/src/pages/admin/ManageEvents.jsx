import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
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
import { eventDateParts, formatEventDate, toDateInput } from '../../utils/format';

const EMPTY = {
  title: '',
  description: '',
  date: '',
  time: '',
  venue: '',
  registrationInfo: '',
  image: '',
  status: 'draft',
  featured: false,
};

export default function ManageEvents() {
  const toast = useToast();
  const { user } = useAuth();
  const canDelete = canDeleteContent(user);
  const { data, loading, error, refetch } = useFetch('/events?all=true&type=all&limit=500');
  const events = data?.events || [];

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState('all');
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

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filtered = events.filter((event) => {
    const matchesStatus = statusFilter === 'all' || event.status === statusFilter;
    const isUpcoming = new Date(event.date) >= today;
    const matchesTime =
      timeFilter === 'all' || (timeFilter === 'upcoming' ? isUpcoming : !isUpcoming);
    const term = search.trim().toLowerCase();
    const matchesSearch =
      !term ||
      event.title.toLowerCase().includes(term) ||
      (event.venue || '').toLowerCase().includes(term) ||
      (event.description || '').toLowerCase().includes(term);
    return matchesStatus && matchesTime && matchesSearch;
  });

  function openCreate() {
    setEditing(null);
    setFormError('');
    reset(EMPTY);
    setModalOpen(true);
  }

  function openEdit(event) {
    setEditing(event);
    setFormError('');
    reset({
      title: event.title || '',
      description: event.description || '',
      date: toDateInput(event.date),
      time: event.time || '',
      venue: event.venue || '',
      registrationInfo: event.registrationInfo || '',
      image: event.image || '',
      status: event.status || 'draft',
      featured: Boolean(event.featured),
    });
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError('');
    const payload = {
      title: values.title.trim(),
      description: values.description.trim(),
      date: new Date(`${values.date}T00:00:00.000Z`).toISOString(),
      time: values.time.trim(),
      venue: values.venue.trim(),
      registrationInfo: values.registrationInfo.trim(),
      image: values.image.trim(),
      status: values.status,
      featured: Boolean(values.featured),
    };

    try {
      if (editing) {
        await api.put(`/events/${editing._id}`, payload);
        toast.success('Event updated.');
      } else {
        await api.post('/events', payload);
        toast.success('Event created.');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(apiError(err, 'The event could not be saved.'));
    }
  }

  async function toggleStatus(event) {
    setBusyId(event._id);
    try {
      await api.put(`/events/${event._id}`, {
        status: event.status === 'published' ? 'draft' : 'published',
      });
      toast.success(event.status === 'published' ? 'Event moved to draft.' : 'Event published.');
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
      await api.delete(`/events/${deleting._id}`);
      toast.success('Event deleted.');
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The event could not be deleted.'));
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Events"
        description="Manage upcoming gatherings displayed on the public News & Events page."
      >
        <Link to="/news" target="_blank" rel="noopener noreferrer" className="admin-btn-ghost">
          <ExternalLink size={15} aria-hidden="true" />
          View public page
        </Link>
        <button type="button" onClick={openCreate} className="admin-btn-primary">
          <Plus size={16} aria-hidden="true" />
          New event
        </button>
      </AdminPageHeader>

      <div className="admin-card mb-5 flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search events…"
            className="admin-input pl-9"
            aria-label="Search events"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold text-slate-500" htmlFor="event-time-filter">
            When
          </label>
          <select
            id="event-time-filter"
            value={timeFilter}
            onChange={(event) => setTimeFilter(event.target.value)}
            className="admin-input w-auto"
          >
            <option value="all">All dates</option>
            <option value="upcoming">Upcoming</option>
            <option value="past">Past</option>
          </select>
          <label className="text-xs font-bold text-slate-500" htmlFor="event-status-filter">
            Status
          </label>
          <select
            id="event-status-filter"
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
          <Loading label="Loading events…" />
        </div>
      ) : error ? (
        <div className="admin-card p-8 text-center">
          <p className="text-sm font-semibold text-brand-red">{error}</p>
          <button type="button" onClick={refetch} className="admin-btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No events yet"
          message="Create the first event to publish it on the website."
          action={
            <button type="button" onClick={openCreate} className="admin-btn-primary">
              <Plus size={16} aria-hidden="true" />
              Create event
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No matching events"
          message="Try a different search or filter."
          action={
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setTimeFilter('all');
              }}
              className="admin-btn-ghost"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((event) => {
            const parts = eventDateParts(event.date);
            const isUpcoming = new Date(event.date) >= today;
            return (
              <article
                key={event._id}
                className="admin-card flex flex-col gap-4 p-4 sm:flex-row sm:items-center"
              >
                <div className="flex w-full shrink-0 items-center gap-3 sm:w-auto">
                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-navy text-white">
                    <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-brand-gold">
                      {parts.month}
                    </span>
                    <span className="font-display text-2xl font-semibold leading-none">{parts.day}</span>
                  </div>
                  {event.image && (
                    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:hidden lg:block">
                      <img
                        src={mediaUrl(event.image)}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={event.status} />
                    <span
                      className={`badge ${
                        isUpcoming ? 'bg-brand-greenLight text-brand-green' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isUpcoming ? 'Upcoming' : 'Past'}
                    </span>
                  </div>
                  <h3 className="mt-1.5 truncate font-display text-lg font-semibold text-brand-navy">
                    {event.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span>{formatEventDate(event.date)}</span>
                    {event.time && <span>{event.time}</span>}
                    {event.venue && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} aria-hidden="true" />
                        {event.venue}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => toggleStatus(event)}
                    disabled={busyId === event._id}
                    className="admin-btn-ghost !px-2.5 !py-2"
                    title={event.status === 'published' ? 'Move to draft' : 'Publish'}
                  >
                    {busyId === event._id ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : event.status === 'published' ? (
                      <EyeOff size={14} aria-hidden="true" />
                    ) : (
                      <Eye size={14} aria-hidden="true" />
                    )}
                    <span className="sr-only">
                      {event.status === 'published' ? 'Move to draft' : 'Publish'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(event)}
                    className="admin-btn-ghost !px-2.5 !py-2"
                    title="Edit event"
                  >
                    <Pencil size={14} aria-hidden="true" />
                    <span className="sr-only">Edit</span>
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleting(event)}
                      className="admin-btn-danger !px-2.5 !py-2"
                      title="Delete event"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span className="sr-only">Delete</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit event' : 'New event'}
        description="Published upcoming events appear on the public News & Events page."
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
            <button type="submit" form="event-form" disabled={isSubmitting} className="admin-btn-primary">
              {isSubmitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              {editing ? 'Save changes' : 'Create event'}
            </button>
          </>
        }
      >
        <form id="event-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {formError && (
            <div className="rounded-xl border border-brand-red/20 bg-brand-red/[0.05] px-4 py-3 text-sm font-semibold text-brand-red">
              {formError}
            </div>
          )}

          <div>
            <label className="admin-label" htmlFor="event-title">
              Event title *
            </label>
            <input
              id="event-title"
              type="text"
              className="admin-input"
              {...register('title', {
                required: 'Event title is required.',
                maxLength: { value: 180, message: 'Keep the title under 180 characters.' },
              })}
            />
            {errors.title && <p className="field-error">{errors.title.message}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="admin-label" htmlFor="event-date">
                Date *
              </label>
              <input
                id="event-date"
                type="date"
                className="admin-input"
                {...register('date', { required: 'A valid event date is required.' })}
              />
              {errors.date && <p className="field-error">{errors.date.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="event-time">
                Time
              </label>
              <input
                id="event-time"
                type="text"
                className="admin-input"
                placeholder="e.g. 10:00 AM"
                {...register('time', {
                  maxLength: { value: 80, message: 'Keep the time under 80 characters.' },
                })}
              />
              {errors.time && <p className="field-error">{errors.time.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="event-venue">
                Venue
              </label>
              <input
                id="event-venue"
                type="text"
                className="admin-input"
                placeholder="Location"
                {...register('venue', {
                  maxLength: { value: 240, message: 'Keep the venue under 240 characters.' },
                })}
              />
              {errors.venue && <p className="field-error">{errors.venue.message}</p>}
            </div>
          </div>

          <div>
            <label className="admin-label" htmlFor="event-description">
              Description *
            </label>
            <textarea
              id="event-description"
              rows={6}
              className="admin-input"
              placeholder="What is happening and who is it for?"
              {...register('description', {
                required: 'Description is required.',
                minLength: { value: 10, message: 'Write at least 10 characters.' },
                maxLength: { value: 5000, message: 'Keep the description under 5,000 characters.' },
              })}
            />
            {errors.description && <p className="field-error">{errors.description.message}</p>}
          </div>

          <div>
            <label className="admin-label" htmlFor="event-registration">
              Registration & information
            </label>
            <textarea
              id="event-registration"
              rows={3}
              className="admin-input"
              placeholder="How to register, who to contact, or anything attendees should know."
              {...register('registrationInfo', {
                maxLength: { value: 1000, message: 'Keep this under 1,000 characters.' },
              })}
            />
            {errors.registrationInfo && (
              <p className="field-error">{errors.registrationInfo.message}</p>
            )}
          </div>

          <ImageField
            value={image}
            onChange={(url) => setValue('image', url, { shouldDirty: true })}
            label="Event image"
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="admin-label" htmlFor="event-status">
                Status
              </label>
              <select id="event-status" className="admin-input" {...register('status')}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <label className="flex items-end gap-3 pb-3">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-slate-300 text-brand-green focus:ring-brand-green"
                checked={featured}
                onChange={(event) => setValue('featured', event.target.checked, { shouldDirty: true })}
              />
              <span className="text-sm font-semibold text-slate-600">Featured event</span>
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete this event?"
        message={`“${deleting?.title || ''}” will be permanently removed from the website.`}
      />
    </>
  );
}
