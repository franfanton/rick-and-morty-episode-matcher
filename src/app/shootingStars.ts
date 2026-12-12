export type ShootingStarConfig = {
  className: string;
  delay: string;
};

// Each pass lasts 1.2s: the last delay (3.3s) ends at 4.5s, under the 5s of WCAG 2.2.2.
export const HEADER_SHOOTING_STARS: ShootingStarConfig[] = [
  { className: "top-1 right-[6%] rotate-[176deg]", delay: "0.6s" },
  { className: "top-0.5 right-[38%] rotate-[177deg]", delay: "1.5s" },
  { className: "top-0.5 right-[20%] rotate-[175deg]", delay: "2.4s" },
  { className: "top-1 right-[55%] rotate-[176deg]", delay: "3.3s" },
];

export const LEFT_SIDE_SHOOTING_STARS: ShootingStarConfig[] = [
  { className: "top-[10%] right-4 rotate-[150deg]", delay: "1s" },
  { className: "top-[45%] right-12 rotate-[145deg]", delay: "2.7s" },
];

export const RIGHT_SIDE_SHOOTING_STARS: ShootingStarConfig[] = [
  { className: "top-[22%] left-4 rotate-[30deg]", delay: "1.9s" },
  { className: "top-[60%] left-12 rotate-[35deg]", delay: "3s" },
];
