const MAP = {
  active: ["pill-green", "Active"], trial: ["pill-sky", "Trial"], expired: ["pill-red", "Expired"],
  paid: ["pill-green", "Paid"], partial: ["pill-amber", "Partial"], due: ["pill-red", "Due"],
  Premium: ["pill-gold", "Premium"], Standard: ["pill-sky", "Standard"], Basic: ["pill-gray", "Basic"],
};
export default function Pill({ k }) {
  const [cls, txt] = MAP[k] || ["pill-gray", k];
  const dot = { "pill-green": "bg-forest", "pill-red": "bg-coral", "pill-amber": "bg-amber", "pill-sky": "bg-sky", "pill-gold": "bg-gold-deep", "pill-gray": "bg-ink-muted", "pill-violet": "bg-violet" }[cls];
  return <span className={`pill ${cls}`}><span className={`w-1.5 h-1.5 rounded-full ${dot}`} />{txt}</span>;
}
