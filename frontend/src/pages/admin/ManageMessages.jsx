import { useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  Check,
  Copy,
  ExternalLink,
  Inbox,
  Loader2,
  Mail,
  MailOpen,
  Phone,
  Reply,
  Search,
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
import { formatDate } from '../../utils/format';

const TABS = [
  { key: 'active', label: 'Inbox' },
  { key: 'unread', label: 'Unread' },
  { key: 'archived', label: 'Archived' },
];

export default function ManageMessages() {
  const toast = useToast();
  const [tab, setTab] = useState('active');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [replyOpen, setReplyOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [busyId, setBusyId] = useState(null);

  const { data, loading, error, refetch, setData } = useFetch(
    `/messages?limit=500&status=${tab}`,
  );
  const messages = data?.messages || [];

  const filtered = messages.filter((message) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      message.fullName.toLowerCase().includes(term) ||
      message.email.toLowerCase().includes(term) ||
      message.subject.toLowerCase().includes(term) ||
      message.message.toLowerCase().includes(term)
    );
  });

  function markLocally(id, patch) {
    setData((current) =>
      current
        ? {
            ...current,
            messages: current.messages.map((message) =>
              message._id === id ? { ...message, ...patch } : message,
            ),
          }
        : current,
    );
  }

  async function openMessage(message) {
    setSelected(message);
    if (!message.read) {
      markLocally(message._id, { read: true });
      try {
        await api.put(`/messages/${message._id}`, { read: true });
      } catch (err) {
        toast.error(apiError(err, 'The message could not be marked as read.'));
      }
    }
  }

  async function toggleRead(message) {
    const nextRead = !message.read;
    setBusyId(message._id);
    markLocally(message._id, { read: nextRead });
    try {
      await api.put(`/messages/${message._id}`, { read: nextRead });
      setSelected((current) =>
        current && current._id === message._id ? { ...current, read: nextRead } : current,
      );
      toast.success(nextRead ? 'Marked as read.' : 'Marked as unread.');
    } catch (err) {
      markLocally(message._id, { read: message.read });
      toast.error(apiError(err, 'The message could not be updated.'));
    } finally {
      setBusyId(null);
    }
  }

  async function toggleArchive(message) {
    const nextArchived = !message.archived;
    setBusyId(message._id);
    try {
      await api.put(`/messages/${message._id}`, { archived: nextArchived, read: true });
      toast.success(nextArchived ? 'Message archived.' : 'Message moved to inbox.');
      setSelected(null);
      setReplyOpen(false);
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The message could not be archived.'));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/messages/${deleting._id}`);
      toast.success('Message deleted.');
      setDeleting(null);
      setSelected(null);
      setReplyOpen(false);
      refetch();
    } catch (err) {
      toast.error(apiError(err, 'The message could not be deleted.'));
    } finally {
      setDeleteLoading(false);
    }
  }

  function gmailReplyUrl(message) {
    const params = new URLSearchParams({
      view: 'cm',
      fs: '1',
      to: message.email,
      su: `Re: ${message.subject}`,
    });
    return `https://mail.google.com/mail/?${params.toString()}`;
  }

  function mailtoReplyUrl(message) {
    return `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;
  }

  async function copyReplyAddress() {
    if (!selected?.email) return;
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable.');
      await navigator.clipboard.writeText(selected.email);
      setCopied(true);
      toast.success('Email address copied.');
    } catch {
      toast.error('Could not copy automatically. Select the address and copy it manually.');
    }
  }

  return (
    <>
      <AdminPageHeader
        eyebrow="Engagement"
        title="Messages"
        description="Read and manage inquiries sent through the public contact and sponsorship forms."
      />

      <div className="admin-card mb-5 flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setTab(item.key);
                setSearch('');
              }}
              aria-pressed={tab === item.key}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                tab === item.key
                  ? 'bg-white text-brand-navy shadow-sm'
                  : 'text-slate-500 hover:text-brand-navy'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative w-full lg:w-72">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search messages…"
              className="admin-input pl-9"
              aria-label="Search messages"
            />
          </div>
          <span className="hidden shrink-0 text-xs font-semibold text-slate-400 sm:block">
            {filtered.length} shown
          </span>
        </div>
      </div>

      {loading ? (
        <div className="admin-card">
          <Loading label="Loading messages…" />
        </div>
      ) : error ? (
        <div className="admin-card p-8 text-center">
          <p className="text-sm font-semibold text-brand-red">{error}</p>
          <button type="button" onClick={refetch} className="admin-btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : messages.length === 0 ? (
        <EmptyState
          icon={tab === 'archived' ? Archive : Inbox}
          title={tab === 'archived' ? 'No archived messages' : 'No messages here'}
          message={
            tab === 'unread'
              ? 'Everything has been read. New inquiries will appear here.'
              : tab === 'archived'
                ? 'Archived messages will appear here when you archive them.'
                : 'Messages sent through the website contact and sponsorship forms will appear here.'
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching messages"
          message="Try a different search term."
          action={
            <button type="button" onClick={() => setSearch('')} className="admin-btn-ghost">
              Clear search
            </button>
          }
        />
      ) : (
        <div className="admin-card divide-y divide-slate-100 overflow-hidden">
          {filtered.map((message) => (
            <div
              key={message._id}
              className={`flex flex-col gap-3 p-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center ${
                message.read ? '' : 'bg-brand-green/[0.03]'
              }`}
            >
              <button
                type="button"
                onClick={() => openMessage(message)}
                className="flex min-w-0 flex-1 items-start gap-3 text-left"
              >
                <span
                  className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                    message.read ? 'bg-slate-100 text-slate-400' : 'bg-brand-greenLight text-brand-green'
                  }`}
                >
                  {message.read ? <MailOpen size={18} /> : <Mail size={18} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className={`truncate text-sm ${message.read ? 'font-semibold' : 'font-extrabold'} text-brand-navy`}>
                      {message.fullName}
                    </span>
                    {!message.read && (
                      <span className="rounded-full bg-brand-red/10 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-brand-red">
                        New
                      </span>
                    )}
                    <span className="text-[10px] font-semibold text-slate-400">
                      {formatDate(message.createdAt, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  </span>
                  <span className="mt-1 block truncate text-sm font-semibold text-slate-600">
                    {message.subject}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-400">
                    {message.email}
                  </span>
                </span>
              </button>

              <div className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => openMessage(message)}
                  className="admin-btn-ghost !px-2.5 !py-2"
                  title="Open message"
                >
                  <MailOpen size={14} aria-hidden="true" />
                  <span className="sr-only">Open message</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleArchive(message)}
                  disabled={busyId === message._id}
                  className="admin-btn-ghost !px-2.5 !py-2"
                  title={message.archived ? 'Move to inbox' : 'Archive'}
                >
                  {busyId === message._id ? (
                    <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                  ) : message.archived ? (
                    <ArchiveRestore size={14} aria-hidden="true" />
                  ) : (
                    <Archive size={14} aria-hidden="true" />
                  )}
                  <span className="sr-only">{message.archived ? 'Move to inbox' : 'Archive'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(message)}
                  className="admin-btn-danger !px-2.5 !py-2"
                  title="Delete message"
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span className="sr-only">Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject}
        description={
          selected
            ? `${selected.fullName} · ${formatDate(selected.createdAt, {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}`
            : ''
        }
        size="lg"
        footer={
          selected ? (
            <>
              <button
                type="button"
                onClick={() => setDeleting(selected)}
                className="admin-btn-danger mr-auto"
              >
                <Trash2 size={15} aria-hidden="true" />
                Delete
              </button>
              <button
                type="button"
                onClick={() => toggleArchive(selected)}
                className="admin-btn-ghost"
                disabled={busyId === selected._id}
              >
                {selected.archived ? (
                  <ArchiveRestore size={15} aria-hidden="true" />
                ) : (
                  <Archive size={15} aria-hidden="true" />
                )}
                {selected.archived ? 'Move to inbox' : 'Archive'}
              </button>
              <button
                type="button"
                onClick={() => toggleRead(selected)}
                className="admin-btn-ghost"
                disabled={busyId === selected._id}
              >
                <Mail size={15} aria-hidden="true" />
                Mark {selected.read ? 'unread' : 'read'}
              </button>
              {selected.email && (
                <button
                  type="button"
                  onClick={() => {
                    setCopied(false);
                    setReplyOpen(true);
                  }}
                  className="admin-btn-primary"
                >
                  <Reply size={15} aria-hidden="true" />
                  Reply
                </button>
              )}
            </>
          ) : null
        }
      >
        {selected && (
          <div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                <span className="inline-flex items-center gap-2 text-slate-600">
                  <Mail size={15} className="text-brand-green" aria-hidden="true" />
                  <a href={`mailto:${selected.email}`} className="font-semibold hover:text-brand-green">
                    {selected.email}
                  </a>
                </span>
                {selected.phone && (
                  <span className="inline-flex items-center gap-2 text-slate-600">
                    <Phone size={15} className="text-brand-green" aria-hidden="true" />
                    <a href={`tel:${selected.phone.replace(/\s+/g, '')}`} className="font-semibold hover:text-brand-green">
                      {selected.phone}
                    </a>
                  </span>
                )}
              </div>
            </div>

            <p className="mt-5 whitespace-pre-line text-[15px] leading-7 text-slate-700">
              {selected.message}
            </p>

            <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-400">
              Sent {formatDate(selected.createdAt, { month: 'long', day: 'numeric', year: 'numeric' })} at{' '}
              {new Date(selected.createdAt).toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          </div>
        )}
      </Modal>

      <Modal
        open={replyOpen && Boolean(selected)}
        onClose={() => {
          setReplyOpen(false);
          setCopied(false);
        }}
        title="Reply to message"
        description={selected ? `${selected.fullName} · ${selected.email}` : ''}
        size="sm"
      >
        <p className="text-sm leading-6 text-slate-600">
          Choose how you want to reply. This website does not send email on your behalf — your
          message opens in the mail service you select.
        </p>

        <div className="mt-5 flex flex-col gap-3">
          <a
            href={selected ? gmailReplyUrl(selected) : '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="admin-btn-primary w-full justify-center"
          >
            <ExternalLink size={15} aria-hidden="true" />
            Open in Gmail
          </a>
          <a
            href={selected ? mailtoReplyUrl(selected) : '#'}
            className="admin-btn-ghost w-full justify-center"
          >
            <Mail size={15} aria-hidden="true" />
            Open default mail app
          </a>
          <button
            type="button"
            onClick={copyReplyAddress}
            className="admin-btn-ghost w-full justify-center"
          >
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? 'Email address copied' : 'Copy email address'}
          </button>
        </div>

        <p className="mt-4 text-xs leading-5 text-slate-400">
          If the mail-app button does nothing, use Gmail or copy the address into your email
          provider.
        </p>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Delete this message?"
        message={`The message from ${deleting?.fullName || 'this sender'} will be permanently removed.`}
      />
    </>
  );
}
