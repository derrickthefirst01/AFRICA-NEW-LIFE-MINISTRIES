import { useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  BarChart3,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/admin/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import Loading from '../../components/Loading';
import useFetch from '../../hooks/useFetch';
import api, { apiError } from '../../services/api';
import { useToast } from '../../context/ToastContext';

const EMPTY = {
  metricName: '',
  value: '',
  description: '',
  order: 0,
  visible: true,
};

export default function ManageImpact() {
  const toast = useToast();
  const { data, loading, error, refetch } = useFetch('/impact?all=true');
  const metrics = data?.metrics || [];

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

  const visible = watch('visible');

  function openCreate() {
    setEditing(null);
    setFormError('');
    reset(EMPTY);
    setModalOpen(true);
  }

  function openEdit(metric) {
    setEditing(metric);
    setFormError('');
    reset({
      metricName: metric.metricName || '',
      value: metric.value || '',
      description: metric.description || '',
      order: metric.order ?? 0,
      visible: metric.visible !== false,
    });
    setModalOpen(true);
  }

  async function onSubmit(values) {
    setFormError('');
    const payload = {
      metricName: values.metricName.trim(),
      value: values.value.trim(),
      description: values.description.trim(),
      order: Number(values.order) || 0,
      visible: Boolean(values.visible),
    };

    try {
      if (editing) {
        await api.put(`/impact/${editing._id}`, payload);
        toast.success('Impact metric updated.');
      } else {
        await api.post('/impact', payload);
        toast.success('Impact metric created.');
      }
      setModalOpen(false);
      refetch();
    } catch (err) {
      setFormError(apiError(err, 'The impact metric could not be saved.'));
    }
  }

  async function toggleVisible(metric) {
    setBusyId(metric._id);
    try {
      await api.put(`/impact/${metric._id}`, { visible: !metric.visible });
      toast.success(metric.visible ? 'Metric hidden from the website.' : 'Metric shown on the website.');
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The visibility could not be changed.'));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/impact/${deleting._id}`);
      toast.success('Impact metric deleted.');
      setDeleting(null);
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The metric could not be deleted.'));
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Content"
        title="Impact figures"
        description="Publish only figures confirmed by the branch. Metrics appear in the homepage impact section."
      >
        <button type="button" onClick={openCreate} className="admin-btn-primary">
          <Plus size={16} aria-hidden="true" />
          New metric
        </button>
      </AdminPageHeader>

      <div className="mb-5 flex items-start gap-3 rounded-2xl border border-brand-gold/30 bg-brand-gold/[0.08] p-4">
        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-amber-600" aria-hidden="true" />
        <p className="text-xs leading-6 text-slate-600">
          <span className="font-bold text-brand-navy">Accuracy matters.</span> Do not publish
          estimates, projections, or unverified numbers. Every metric shown publicly should come
          from confirmed branch records.
        </p>
      </div>

      {loading ? (
        <div className="admin-card">
          <Loading label="Loading metrics…" />
        </div>
      ) : error ? (
        <div className="admin-card p-8 text-center">
          <p className="text-sm font-semibold text-brand-red">{error}</p>
          <button type="button" onClick={refetch} className="admin-btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : metrics.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No impact metrics yet"
          message="Add a verified figure to display it on the homepage. An empty state is shown publicly until then."
          action={
            <button type="button" onClick={openCreate} className="admin-btn-primary">
              <Plus size={16} aria-hidden="true" />
              Add metric
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map((metric) => (
            <article key={metric._id} className="admin-card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="font-display text-4xl font-semibold leading-none text-brand-navy">
                  {metric.value}
                </p>
                <span
                  className={`badge ${
                    metric.visible ? 'bg-brand-greenLight text-brand-green' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {metric.visible ? 'Visible' : 'Hidden'}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-extrabold uppercase tracking-[0.08em] text-brand-green">
                {metric.metricName}
              </h3>
              {metric.description && (
                <p className="mt-2 flex-1 text-xs leading-5 text-slate-500">{metric.description}</p>
              )}
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Order {metric.order ?? 0}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleVisible(metric)}
                    disabled={busyId === metric._id}
                    className="admin-btn-ghost !px-2.5 !py-2"
                    title={metric.visible ? 'Hide metric' : 'Show metric'}
                  >
                    {busyId === metric._id ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : metric.visible ? (
                      <EyeOff size={14} aria-hidden="true" />
                    ) : (
                      <Eye size={14} aria-hidden="true" />
                    )}
                    <span className="sr-only">{metric.visible ? 'Hide metric' : 'Show metric'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(metric)}
                    className="admin-btn-ghost !px-2.5 !py-2"
                    title="Edit metric"
                  >
                    <Pencil size={14} aria-hidden="true" />
                    <span className="sr-only">Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(metric)}
                    className="admin-btn-danger !px-2.5 !py-2"
                    title="Delete metric"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span className="sr-only">Delete</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit impact metric' : 'New impact metric'}
        description="Only enter figures confirmed by the branch team."
        size="md"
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
            <button type="submit" form="impact-form" disabled={isSubmitting} className="admin-btn-primary">
              {isSubmitting && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
              {editing ? 'Save changes' : 'Add metric'}
            </button>
          </>
        }
      >
        <form id="impact-form" onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          {formError && (
            <div className="rounded-xl border border-brand-red/20 bg-brand-red/[0.05] px-4 py-3 text-sm font-semibold text-brand-red">
              {formError}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-[1.4fr_0.6fr]">
            <div>
              <label className="admin-label" htmlFor="impact-name">
                Metric name *
              </label>
              <input
                id="impact-name"
                type="text"
                className="admin-input"
                placeholder="e.g. Students sponsored"
                {...register('metricName', {
                  required: 'Metric name is required.',
                  maxLength: { value: 160, message: 'Keep the name under 160 characters.' },
                })}
              />
              {errors.metricName && <p className="field-error">{errors.metricName.message}</p>}
            </div>
            <div>
              <label className="admin-label" htmlFor="impact-value">
                Value *
              </label>
              <input
                id="impact-value"
                type="text"
                className="admin-input"
                placeholder="e.g. 1,700+"
                {...register('value', {
                  required: 'Metric value is required.',
                  maxLength: { value: 40, message: 'Keep the value under 40 characters.' },
                })}
              />
              {errors.value && <p className="field-error">{errors.value.message}</p>}
            </div>
          </div>

          <div>
            <label className="admin-label" htmlFor="impact-description">
              Description / source
            </label>
            <textarea
              id="impact-description"
              rows={4}
              className="admin-input"
              placeholder="What the figure measures and where it comes from."
              {...register('description', {
                maxLength: { value: 600, message: 'Keep the description under 600 characters.' },
              })}
            />
            {errors.description && <p className="field-error">{errors.description.message}</p>}
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="admin-label" htmlFor="impact-order">
                Display order
              </label>
              <input
                id="impact-order"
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
                checked={visible}
                onChange={(event) => setValue('visible', event.target.checked, { shouldDirty: true })}
              />
              <span className="text-sm font-semibold text-slate-600">Show on the website</span>
            </label>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete this impact metric?"
        message={`“${deleting?.metricName || ''}” will be permanently removed from the website.`}
      />
    </>
  );
}
