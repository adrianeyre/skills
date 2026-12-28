// The rating, out of 5: worked out from things anyone can check, never from
// made-up reviews. The "How we choose" page explains it in the same words,
// and takes the numbers from here.

export interface Evidence {
  /** The repository's GitHub stars. */
  readonly stars: number;
  /** Published by the team behind the product it's about. */
  readonly official: boolean;
  /** One of our picks, which we checked by hand. */
  readonly pick: boolean;
  /** Changed in the last six months, and has a licence GitHub recognises. */
  readonly maintained: boolean;
}

/** Points for GitHub stars: the most popular first. */
export const starPoints: readonly { atLeast: number; points: number }[] = [
  { atLeast: 100_000, points: 2 },
  { atLeast: 25_000, points: 1.5 },
  { atLeast: 5_000, points: 1 },
  { atLeast: 500, points: 0.5 },
];

export const points = {
  listed: 1,
  pick: 1,
  official: 0.5,
  maintained: 0.5,
} as const;

/** From 1 to 5, in halves. */
export function rate({ stars, official, pick, maintained }: Evidence): number {
  return (
    points.listed +
    (starPoints.find(({ atLeast }) => stars >= atLeast)?.points ?? 0) +
    (pick ? points.pick : 0) +
    (official ? points.official : 0) +
    (maintained ? points.maintained : 0)
  );
}
