export default function Topbar({ title, sub, children }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-6 pl-12 md:pl-0">
      <div>
        <h1 className="font-display text-[26px] md:text-[30px] font-semibold leading-tight tracking-tight text-ink">{title}</h1>
        {sub && <p className="text-[13.5px] text-ink-muted font-medium mt-0.5">{sub}</p>}
      </div>
      {children && <div className="shrink-0">{children}</div>}
    </div>
  );
}
