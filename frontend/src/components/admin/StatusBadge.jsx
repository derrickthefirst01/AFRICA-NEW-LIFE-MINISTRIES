export default function StatusBadge({ status = 'draft' }) {
  const styles =
    status === 'published'
      ? 'bg-brand-greenLight text-brand-green'
      : 'bg-amber-100 text-amber-700';

  return (
    <span className={`badge ${styles}`}>
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'published' ? 'bg-brand-green' : 'bg-amber-500'
        }`}
      />
      {status === 'published' ? 'Published' : 'Draft'}
    </span>
  );
}
