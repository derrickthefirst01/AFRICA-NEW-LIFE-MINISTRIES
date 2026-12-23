import { useState } from 'react';
import { KeyRound, Mail, Save, ShieldCheck } from 'lucide-react';
import api, { apiError } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { usePageMeta } from '../../hooks/usePageMeta';

export default function AccountSecurity() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState(user?.email || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  usePageMeta('My Account · Staff', 'Manage your staff account sign-in details.');

  async function handleSubmit(event) {
    event.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      toast.error('The new passwords do not match.');
      return;
    }
    if (!email.trim()) {
      toast.error('Email address is required.');
      return;
    }

    setSaving(true);
    try {
      await api.patch('/auth/me', {
        email: email.trim(),
        currentPassword,
        ...(newPassword ? { newPassword } : {}),
      });
      await refresh();
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      toast.success('Your account details have been updated.');
    } catch (error) {
      toast.error(apiError(error, 'Could not update your account.'));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-green">Personal security</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-brand-navy">My Account</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Update the email address you use to sign in or choose a new password. These changes affect only your own staff account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="admin-card max-w-3xl space-y-6 p-5 sm:p-7">
        <div className="flex items-start gap-3 rounded-xl border border-brand-green/15 bg-brand-greenLight/40 p-4">
          <ShieldCheck className="mt-0.5 shrink-0 text-brand-green" size={20} />
          <div>
            <p className="text-sm font-bold text-brand-navy">{user?.fullName || 'Staff account'}</p>
            <p className="mt-1 text-xs text-slate-500">Username: {user?.username} · Changes require your current password.</p>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Mail size={18} className="text-brand-green" />
            <h3 className="font-display text-lg font-semibold text-brand-navy">Sign-in email</h3>
          </div>
          <div>
            <label className="admin-label" htmlFor="account-email">Email address</label>
            <input id="account-email" type="email" autoComplete="email" required maxLength={160}
              className="admin-input" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
        </section>

        <div className="h-px bg-slate-100" />

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <KeyRound size={18} className="text-brand-green" />
            <h3 className="font-display text-lg font-semibold text-brand-navy">Change password</h3>
          </div>
          <p className="text-xs leading-5 text-slate-500">Leave the new password fields empty if you only want to change your email. Use at least 10 characters, including a letter and a number.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="admin-label" htmlFor="account-new-password">New password</label>
              <input id="account-new-password" type="password" autoComplete="new-password" minLength={10} maxLength={128}
                className="admin-input" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
            </div>
            <div>
              <label className="admin-label" htmlFor="account-confirm-password">Confirm new password</label>
              <input id="account-confirm-password" type="password" autoComplete="new-password" minLength={10} maxLength={128}
                className="admin-input" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
            </div>
          </div>
        </section>

        <div className="h-px bg-slate-100" />

        <div>
          <label className="admin-label" htmlFor="account-current-password">Current password (required to save)</label>
          <input id="account-current-password" type="password" autoComplete="current-password" required maxLength={128}
            className="admin-input" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="admin-btn-primary">
            <Save size={16} aria-hidden="true" />
            {saving ? 'Saving…' : 'Save account changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
