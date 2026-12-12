export function PortalBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div className="aspect-square w-3/4 max-w-64 rounded-full bg-radial from-primary/40 via-accent-rick/10 to-transparent blur-2xl motion-safe:animate-portal" />
    </div>
  );
}
