import { Loader2, TriangleAlert } from 'lucide-react';
import Modal from '../Modal';

export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title = 'Delete this item?',
  message = 'This action cannot be undone.',
  confirmLabel = 'Delete',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={loading ? () => {} : onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={loading} className="admin-btn-ghost">
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="admin-btn-danger"
          >
            {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-red/10 text-brand-red">
          <TriangleAlert size={21} aria-hidden="true" />
        </span>
        <p className="pt-1 text-sm leading-6 text-slate-600">{message}</p>
      </div>
    </Modal>
  );
}
