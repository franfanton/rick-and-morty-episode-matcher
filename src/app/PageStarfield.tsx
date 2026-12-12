import { ShootingStar } from "./ShootingStar";
import {
  LEFT_SIDE_SHOOTING_STARS,
  RIGHT_SIDE_SHOOTING_STARS,
} from "./shootingStars";

export function PageStarfield() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 bg-starfield-faint" />
      <div className="absolute inset-0 bg-starfield mask-outside-content" />
      <div className="absolute inset-0 bg-starfield-bright mask-outside-content" />
      <div className="absolute inset-y-0 left-0 side-gutter overflow-hidden">
        {LEFT_SIDE_SHOOTING_STARS.map((star) => (
          <ShootingStar key={star.delay} {...star} />
        ))}
      </div>
      <div className="absolute inset-y-0 right-0 side-gutter overflow-hidden">
        {RIGHT_SIDE_SHOOTING_STARS.map((star) => (
          <ShootingStar key={star.delay} {...star} />
        ))}
      </div>
    </div>
  );
}
