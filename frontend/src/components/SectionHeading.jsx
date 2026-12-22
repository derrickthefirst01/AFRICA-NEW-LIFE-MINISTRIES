export default function SectionHeading({
  eyebrow,
  title,
  lead,
  align = 'left',
  light = false,
  className = '',
}) {
  const alignment = align === 'center' ? 'items-center text-center' : 'items-start text-left';
  const leadAlignment = align === 'center' ? 'mx-auto' : '';

  return (
    <div className={`flex flex-col ${alignment} ${className}`}>
      {eyebrow && <span className={`eyebrow ${light ? 'eyebrow-light' : ''}`}>{eyebrow}</span>}
      {title && (
        <h2 className={`section-title mt-4 text-balance ${light ? 'text-white' : ''}`}>{title}</h2>
      )}
      {lead && (
        <p className={`section-lead text-pretty ${leadAlignment} ${light ? 'text-white/70' : ''}`}>{lead}</p>
      )}
    </div>
  );
}
