import { PAGE_CONTAINER_CLASS } from "./pageContainer";

const STARS_FADE_CLASS =
  "[mask-image:linear-gradient(to_bottom,black_70%,transparent)]";

export function SiteHeader() {
  return (
    <header className="relative isolate overflow-hidden py-10">
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-starfield ${STARS_FADE_CLASS}`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-starfield-bright ${STARS_FADE_CLASS} motion-safe:animate-twinkle`}
      />
      <div className={PAGE_CONTAINER_CLASS}>
        <div className="relative w-fit">
          <div
            aria-hidden="true"
            className="absolute -inset-x-8 -inset-y-4 bg-background header-halo"
          />
          <div
            aria-hidden="true"
            className="absolute -inset-x-24 -inset-y-8 bg-radial-[closest-side] from-primary/25 from-20% via-header/60 via-55% to-transparent"
          />
          <h1 className="relative font-display text-3xl tracking-wide text-accent-rick text-shadow-lg text-shadow-primary/60 md:text-5xl">
            Rick and Morty Episode Matcher
          </h1>
          <p className="relative mt-1 text-text">
            Compare the episodes of any two characters.
          </p>
        </div>
      </div>
    </header>
  );
}
