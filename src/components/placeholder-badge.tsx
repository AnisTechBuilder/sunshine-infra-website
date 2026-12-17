interface PlaceholderBadgeProps {
  label?: string;
  tone?: "light" | "dark";
}

export function PlaceholderBadge({
  label = "Placeholder",
  tone = "light",
}: PlaceholderBadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 font-label text-label-sm uppercase border ${
        tone === "dark"
          ? "border-champagne-gold/70 bg-matte-black/80 text-warm-ivory"
          : "border-outline-variant bg-sand-linen text-on-surface-variant"
      }`}
    >
      {label}
    </span>
  );
}
