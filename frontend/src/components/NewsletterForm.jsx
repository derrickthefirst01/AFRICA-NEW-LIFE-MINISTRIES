import { useState } from 'react';
import { Send } from 'lucide-react';
import api, { apiError } from '../services/api';
import { useToast } from '../context/ToastContext';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function NewsletterForm({ variant = 'dark' }) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');
  const toast = useToast();

  const isDark = variant === 'dark';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!EMAIL_RE.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/messages', {
        fullName: 'Newsletter Subscriber',
        email: email.trim(),
        subject: 'Newsletter Subscription',
        message: `Please add ${email.trim()} to the Bugesera Branch newsletter list.`,
      });
      setSubscribed(true);
      setEmail('');
      toast.success('Thank you for subscribing. We will keep you updated with care.');
    } catch (err) {
      setError(apiError(err, 'Subscription failed. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="newsletter-email">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setSubscribed(false);
          }}
          placeholder="Your email address"
          autoComplete="email"
          className={
            isDark
              ? 'min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/40 focus:border-brand-gold focus:outline-none focus:ring-2 focus:ring-brand-gold/20'
              : 'min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm text-ink placeholder:text-slate-400 focus:border-brand-green focus:outline-none focus:ring-4 focus:ring-brand-green/10'
          }
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'newsletter-error' : undefined}
        />
        <button
          type="submit"
          disabled={submitting}
          className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[11px] font-extrabold uppercase tracking-[0.12em] transition disabled:opacity-60 ${
            isDark ? 'bg-brand-gold text-brand-navy hover:bg-white' : 'bg-brand-green text-white hover:bg-brand-greenDark'
          }`}
        >
          <Send size={14} aria-hidden="true" />
          {submitting ? 'Sending…' : 'Subscribe'}
        </button>
      </div>
      {error && (
        <p id="newsletter-error" className="mt-2 text-xs font-semibold text-brand-red">
          {error}
        </p>
      )}
      {subscribed && !error && (
        <p className={`mt-2 text-xs font-semibold ${isDark ? 'text-brand-gold' : 'text-brand-green'}`}>
          You are subscribed. Thank you for staying connected.
        </p>
      )}
    </form>
  );
}
