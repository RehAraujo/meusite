export function SectionHeading({ eyebrow, title, children, align = 'split', reveal = true }) {
  return (
    <header
      className={`section-heading section-heading--${align}`}
      data-reveal={reveal ? '' : undefined}
    >
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2>{title}</h2>
      </div>
      {children && <div className="section-heading__copy">{children}</div>}
    </header>
  );
}
