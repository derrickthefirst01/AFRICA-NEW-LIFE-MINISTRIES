export default function Loading({ label = 'Loading…', full = false, light = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-4 ${full ? 'min-h-[60vh]' : 'py-16'}`}
      role="status"
      aria-live="polite"
    >
      <span
        className={`h-10 w-10 animate-spin rounded-full border-2 border-t-transparent ${
          light ? 'border-white/30 border-t-white' : 'border-brand-green/25 border-t-brand-green'
        }`}
        aria-hidden="true"
      />
      <span className={`text-sm font-semibold ${light ? 'text-white/70' : 'text-ink/60'}`}>{label}</span>
    </div>
  );
}
