import Icon from "@/components/Icon";

const TINT = {
  forest: ["bg-forest-tint", "text-forest"], gold: ["bg-gold-tint", "text-gold-deep"],
  amber: ["bg-amber-tint", "text-[#9a6a12]"], sky: ["bg-sky-tint", "text-sky"],
  coral: ["bg-coral-tint", "text-coral"], violet: ["bg-violet-tint", "text-violet"],
};

export default function StatCard({ icon, color = "forest", value, label, hint }) {
  const [bg, fg] = TINT[color] || TINT.forest;
  return (
    <div className="card p-5 hover-lift group">
      <div className={`w-10 h-10 rounded-xl grid place-items-center ${bg} ${fg}`}>
        <Icon name={icon} className="w-5 h-5 transition-transform group-hover:scale-110" />
      </div>
      <div className="font-display text-[28px] leading-none font-semibold mt-4 tnum text-ink">{value}</div>
      <div className="text-[13px] text-ink-muted font-medium mt-1">{label}</div>
      {hint && <div className="text-[11px] text-ink-muted/70 mt-0.5">{hint}</div>}
    </div>
  );
}
