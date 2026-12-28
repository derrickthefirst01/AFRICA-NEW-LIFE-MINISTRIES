import { useEffect, useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Activity,
  CalendarDays,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings,
  Users,
  BookOpen,
  Code2,
  ShieldCheck,
  X,
} from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  ROLE_LABELS,
  canEditContent,
  canManageImpact,
  canManageMessages,
  canManagePrograms,
  canManageSettings,
  canManageUsers,
} from '../../utils/permissions';
import { initials } from '../../utils/format';
import { usePageMeta } from '../../hooks/usePageMeta';

const NAVIGATION = [
  {
    section: 'Overview',
    items: [
      { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Website Analytics', to: '/admin/analytics', icon: Activity, can: (user) => ['super_admin', 'branch_admin'].includes(user?.role) },
    ],
  },
  {
    section: 'Content',
    items: [
      { label: 'Programs', to: '/admin/programs', icon: BookOpen, can: canManagePrograms },
      { label: 'Developer Team', to: '/admin/developer-team', icon: Code2, can: canManagePrograms },
      { label: 'Gallery', to: '/admin/gallery', icon: Images, can: canEditContent },
      { label: 'News', to: '/admin/news', icon: Newspaper, can: canEditContent },
      { label: 'Events', to: '/admin/events', icon: CalendarDays, can: canEditContent },
      { label: 'Impact', to: '/admin/impact', icon: BarChart3, can: canManageImpact },
    ],
  },
  {
    section: 'Engagement',
    items: [{ label: 'Messages', to: '/admin/messages', icon: Mail, can: canManageMessages }],
  },
  {
    section: 'Administration',
    items: [
      { label: 'Staff Users', to: '/admin/users', icon: Users, can: canManageUsers },
      { label: 'Website Settings', to: '/admin/settings', icon: Settings, can: canManageSettings },
      { label: 'My Account', to: '/admin/account', icon: ShieldCheck },
    ],
  },
];

function SidebarContent({ user, onNavigate, onLogout }) {
  const groups = useMemo(
    () =>
      NAVIGATION.map((group) => ({
        ...group,
        items: group.items.filter((item) => !item.can || item.can(user)),
      })).filter((group) => group.items.length > 0),
    [user],
  );

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[76px] shrink-0 items-center border-b border-white/10 px-5">
        <Logo light onDark to="/admin" />
      </div>

      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.section} className="mb-5">
            <p className="px-3 text-[9px] font-extrabold uppercase tracking-[0.22em] text-white/30">
              {group.section}
            </p>
            <ul className="mt-2 space-y-1">
              {group.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? 'bg-brand-green text-white shadow-md shadow-black/20'
                          : 'text-white/60 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    <item.icon size={17} aria-hidden="true" />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-green text-[11px] font-extrabold text-white">
            {initials(user?.fullName) || 'A'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">{user?.fullName}</p>
            <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-white/40">
              {ROLE_LABELS[user?.role] || user?.role}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-white/50 transition hover:bg-white/10 hover:text-white"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const current = useMemo(() => {
    const flat = NAVIGATION.flatMap((group) => group.items);
    if (pathname === '/admin') return 'Dashboard';
    return flat.find((item) => item.to !== '/admin' && pathname.startsWith(item.to))?.label || 'Dashboard';
  }, [pathname]);

  usePageMeta(`${current} · Staff`, 'Staff dashboard for Africa New Life Ministries — Bugesera Branch.');

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logout();
      toast.success('You have signed out.');
      navigate('/admin/login', { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-brand-navy lg:block">
        <SidebarContent user={user} onLogout={handleLogout} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-brand-navy/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative h-full w-72 max-w-[85vw] bg-brand-navy shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
            <SidebarContent
              user={user}
              onNavigate={() => setMobileOpen(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
          <div className="flex h-[68px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-brand-green hover:text-brand-green lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={19} />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400">
                  Staff dashboard
                </p>
                <h1 className="truncate font-display text-lg font-semibold text-brand-navy">{current}</h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-brand-green hover:text-brand-green sm:inline-flex"
              >
                View website
                <ExternalLink size={13} aria-hidden="true" />
              </a>
              <div className="hidden h-8 w-px bg-slate-200 sm:block" aria-hidden="true" />
              <div className="hidden items-center gap-2.5 sm:flex">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-greenLight text-[11px] font-extrabold text-brand-green">
                  {initials(user?.fullName) || 'A'}
                </span>
                <div className="leading-tight">
                  <p className="max-w-[10rem] truncate text-xs font-bold text-brand-navy">{user?.fullName}</p>
                  <p className="text-[9px] font-extrabold uppercase tracking-wider text-slate-400">
                    {ROLE_LABELS[user?.role] || user?.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                disabled={signingOut}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold text-slate-500 transition hover:bg-brand-red/10 hover:text-brand-red disabled:opacity-60"
              >
                <LogOut size={15} aria-hidden="true" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
