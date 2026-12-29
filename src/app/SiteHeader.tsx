import { ThemeToggle } from "@/features/theme/components/ThemeToggle";
import type { ThemePreference } from "@/features/theme/lib/themePreference";

import { PAGE_CONTAINER_CLASS } from "./pageContainer";
import { ShootingStar } from "./ShootingStar";
import { HEADER_SHOOTING_STARS } from "./shootingStars";

const STARS_FADE_CLASS =
  "[mask-image:linear-gradient(to_bottom,black_70%,transparent)]";

type SiteHeaderProps = {
  themePreference: ThemePreference;
};

export function SiteHeader({ themePreference }: SiteHeaderProps) {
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
      {/* Ends where the halo starts (py-10 minus its 1rem inset), so the streak never crosses the text. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-6 overflow-hidden"
      >
        {HEADER_SHOOTING_STARS.map((star) => (
          <ShootingStar key={star.delay} {...star} />
        ))}
      </div>
      <div
        className={`${PAGE_CONTAINER_CLASS} flex flex-wrap items-center justify-between gap-x-8 gap-y-6`}
      >
        <div className="relative w-fit">
          <div
            aria-hidden="true"
            className="absolute -inset-x-8 -inset-y-4 bg-background header-halo"
          />
          <div
            aria-hidden="true"
            className="absolute -inset-x-24 -inset-y-8 bg-radial-[closest-side] from-glow/25 from-20% via-header/60 via-55% to-transparent"
          />
          <h1 className="relative font-display text-3xl tracking-wide text-accent-rick text-shadow-lg text-shadow-glow/60 md:text-5xl">
            Rick and Morty Episode Matcher
          </h1>
          <p className="relative mt-1 font-heading tracking-wide text-text">
            Compare the episodes of any two characters.
          </p>
        </div>
        {/* Positioned, so the title's glow doesn't paint over it. */}
        <div className="relative flex">
          <ThemeToggle initialPreference={themePreference} />
        </div>
      </div>
    </header>
  );
}
