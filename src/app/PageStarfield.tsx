export function PageStarfield() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-starfield-faint" />
      <div className="absolute inset-0 bg-starfield mask-outside-content" />
      <div className="absolute inset-0 bg-starfield-bright mask-outside-content" />
    </div>
  );
}
