import type { ShootingStarConfig } from "./shootingStars";

export function ShootingStar({ className, delay }: ShootingStarConfig) {
  return (
    <span
      className={`absolute h-px w-24 rounded-full bg-linear-to-r from-transparent to-text opacity-0 motion-safe:animate-shooting-star ${className}`}
      style={{ animationDelay: delay }}
    />
  );
}
