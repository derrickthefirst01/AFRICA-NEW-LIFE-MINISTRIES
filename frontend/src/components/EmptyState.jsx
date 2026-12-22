import { Inbox } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Inbox,
  title = 'Nothing here yet',
  message = '',
  action = null,
  className = '',
  compact = false,
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-navy/15 bg-white/60 px-6 ${
        compact ? 'py-10' : 'py-16'
      } text-center ${className}`}
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-greenLight text-brand-green">
        <Icon size={26} aria-hidden="true" />
      </span>
      <h3 className="mt-5 font-display text-xl font-semibold text-brand-navy">{title}</h3>
      {message && <p className="mt-2 max-w-md text-sm leading-6 text-ink/60">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
