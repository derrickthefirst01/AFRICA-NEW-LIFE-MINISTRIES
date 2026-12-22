import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  CalendarDays,
  Images,
  Mail,
  Newspaper,
  Plus,
  Users,
  BookOpen,
  ShieldCheck,
} from 'lucide-react';
import AdminPageHeader from '../../components/admin/AdminPageHeader';
import Loading from '../../components/Loading';
import useFetch from '../../hooks/useFetch';
import { useAuth } from '../../context/AuthContext';
import {
  ROLE_LABELS,
  canEditContent,
  canManageMessages,
  canManagePrograms,
  canManageSettings,
  canManageUsers,
} from '../../utils/permissions';
import { formatDate } from '../../utils/format';

function StatCard({ icon: Icon, label, value, detail, to, tone = 'green' }) {
  const tones = {
    green: 'bg-brand-greenLight text-brand-green',
    red: 'bg-brand-red/10 text-brand-red',
    navy: 'bg-brand-navy/10 text-brand-navy',
    gold: 'bg-amber-100 text-amber-700',
  };

  return (
    <Link
      to={to}
      className="admin-card group flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
        <Icon size={20} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
          {label}
        </span>
        <span className="mt-1 block font-display text-2xl font-semibold leading-none text-brand-navy">
          {value}
        </span>
        {detail && <span className="mt-1.5 block text-[11px] font-semibold text-slate-400">{detail}</span>}
      </span>
      <ArrowUpRight
        size={15}
        aria-hidden="true"
        className="text-slate-300 transition group-hover:text-brand-green"
      />
    </Link>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch('/stats');
  const stats = data?.stats;

  const firstName = user?.fullName?.split(' ')[0] || 'there';
  const canMessages = canManageMessages(user);
  const canUsers = canManageUsers(user);

  const quickActions = [
    canManagePrograms(user) && { label: 'New program', to: '/admin/programs', icon: BookOpen },
    canEditContent(user) && { label: 'Upload photo', to: '/admin/gallery', icon: Images },
    canEditContent(user) && { label: 'Write news', to: '/admin/news', icon: Newspaper },
    canEditContent(user) && { label: 'Add event', to: '/admin/events', icon: CalendarDays },
    canManageSettings(user) && { label: 'Website settings', to: '/admin/settings', icon: ShieldCheck },
  ].filter(Boolean);

  return (
    <>
      <AdminPageHeader
        eyebrow={`${ROLE_LABELS[user?.role] || 'Staff'} · ${new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        })}`}
        title={`Welcome back, ${firstName}.`}
        description="Here is a current snapshot of the branch website. Counts come directly from the database."
      >
        {canMessages && (
          <Link to="/admin/messages" className="admin-btn-ghost">
            <Mail size={15} aria-hidden="true" />
            Messages
          </Link>
        )}
        {canEditContent(user) && (
          <Link to="/admin/news" className="admin-btn-primary">
            <Plus size={15} aria-hidden="true" />
            Create content
          </Link>
        )}
      </AdminPageHeader>

      {loading ? (
        <div className="admin-card">
          <Loading label="Loading dashboard…" />
        </div>
      ) : error ? (
        <div className="admin-card p-8 text-center">
          <p className="text-sm font-semibold text-brand-red">{error}</p>
          <button type="button" onClick={refetch} className="admin-btn-primary mt-4">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={BookOpen}
              label="Programs"
              value={stats?.programs?.total ?? 0}
              detail={`${stats?.programs?.published ?? 0} published`}
              to="/admin/programs"
            />
            <StatCard
              icon={Images}
              label="Gallery"
              value={stats?.gallery?.total ?? 0}
              detail={`${stats?.gallery?.published ?? 0} published`}
              to="/admin/gallery"
              tone="navy"
            />
            <StatCard
              icon={Newspaper}
              label="News articles"
              value={stats?.news?.total ?? 0}
              detail={`${stats?.news?.published ?? 0} published`}
              to="/admin/news"
              tone="red"
            />
            <StatCard
              icon={CalendarDays}
              label="Events"
              value={stats?.events?.total ?? 0}
              detail={`${stats?.events?.upcoming ?? 0} upcoming`}
              to="/admin/events"
              tone="gold"
            />
            {canMessages && stats?.messages && (
              <StatCard
                icon={Mail}
                label="Messages"
                value={stats.messages.unread}
                detail={`unread of ${stats.messages.total} total`}
                to="/admin/messages"
                tone="red"
              />
            )}
            {canUsers && stats?.users && (
              <StatCard
                icon={Users}
                label="Staff accounts"
                value={stats.users.total}
                detail={`${stats.users.active} active`}
                to="/admin/users"
              />
            )}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
            <div className="admin-card p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-semibold text-brand-navy">Publication overview</h2>
                  <p className="mt-1 text-xs text-slate-400">
                    Published items compared with all items in each content type.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                {(stats?.chart || []).map((item) => {
                  const percent = item.max > 0 ? Math.round((item.value / item.max) * 100) : 0;
                  return (
                    <div key={item.label}>
                      <div className="flex items-center justify-between gap-4 text-xs">
                        <span className="font-bold text-slate-600">{item.label}</span>
                        <span className="tabular-nums font-semibold text-slate-400">
                          {item.value} / {item.max}
                        </span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-green to-brand-greenDark transition-all duration-700"
                          style={{ width: `${percent}%` }}
                          role="progressbar"
                          aria-valuenow={item.value}
                          aria-valuemin={0}
                          aria-valuemax={item.max}
                          aria-label={`${item.label} published`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 border-t border-slate-100 pt-5">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">
                  Quick actions
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {quickActions.map((action) => (
                    <Link key={action.label} to={action.to} className="admin-btn-ghost text-xs">
                      <action.icon size={14} aria-hidden="true" />
                      {action.label}
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            <div className="admin-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-brand-navy">
                  {canMessages ? 'Recent messages' : 'Recent news'}
                </h2>
                <Link
                  to={canMessages ? '/admin/messages' : '/admin/news'}
                  className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-brand-green hover:text-brand-greenDark"
                >
                  View all
                </Link>
              </div>

              <div className="mt-4 divide-y divide-slate-100">
                {canMessages ? (
                  (stats?.recentMessages || []).length > 0 ? (
                    stats.recentMessages.map((message) => (
                      <Link
                        key={message._id}
                        to="/admin/messages"
                        className="flex items-start gap-3 py-3.5 transition hover:bg-slate-50"
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                            message.read ? 'bg-slate-200' : 'bg-brand-red'
                          }`}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center justify-between gap-2">
                            <span className="truncate text-sm font-bold text-brand-navy">
                              {message.fullName}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-400">
                              {formatDate(message.createdAt, { month: 'short', day: 'numeric' })}
                            </span>
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-500">
                            {message.subject}
                          </span>
                        </span>
                      </Link>
                    ))
                  ) : (
                    <p className="py-8 text-center text-sm text-slate-400">No messages yet.</p>
                  )
                ) : (stats?.recentNews || []).length > 0 ? (
                  stats.recentNews.map((article) => (
                    <Link
                      key={article._id}
                      to="/admin/news"
                      className="flex items-start gap-3 py-3.5 transition hover:bg-slate-50"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-brand-navy">
                          {article.title}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-500">
                          {article.category} · {formatDate(article.createdAt, { month: 'short', day: 'numeric' })}
                        </span>
                      </span>
                    </Link>
                  ))
                ) : (
                  <p className="py-8 text-center text-sm text-slate-400">No published news yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <div className="admin-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-brand-navy">Upcoming events</h2>
                <Link
                  to="/admin/events"
                  className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-brand-green hover:text-brand-greenDark"
                >
                  Manage
                </Link>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {(stats?.recentEvents || []).length > 0 ? (
                  stats.recentEvents.map((event) => (
                    <div key={event._id} className="flex items-center gap-3 py-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-greenLight text-brand-green">
                        <CalendarDays size={17} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-brand-navy">{event.title}</span>
                        <span className="block text-xs text-slate-500">
                          {formatDate(event.date, { month: 'long', day: 'numeric', year: 'numeric' })}
                        </span>
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-8 text-center text-sm text-slate-400">No published upcoming events.</p>
                )}
              </div>
            </div>

            <div className="admin-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-semibold text-brand-navy">Latest news</h2>
                <Link
                  to="/admin/news"
                  className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-brand-green hover:text-brand-greenDark"
                >
                  Manage
                </Link>
              </div>
              <div className="mt-4 divide-y divide-slate-100">
                {(stats?.recentNews || []).length > 0 ? (
                  stats.recentNews.map((article) => (
                    <div key={article._id} className="flex items-center gap-3 py-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-greenLight text-brand-green">
                        <Newspaper size={17} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-brand-navy">{article.title}</span>
                        <span className="block text-xs text-slate-500">{article.category}</span>
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="py-8 text-center text-sm text-slate-400">No published news yet.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
