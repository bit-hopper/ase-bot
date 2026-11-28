import type { PlanetPosition } from "../astro/ephemeris.js";
import { POSTS_PER_SIGN, renderSignReply } from "./copy/assemble.js";
import { renderThreadRoot, rootSkyFrom } from "./copy/threadRoot.js";
import type { Cadence, HoroscopeSelection, TimeWindow } from "./types.js";

/** What the thread poster needs from the copy layer: the root post, and each sign's reply as a list of posts. */
export interface HoroscopeComposer {
  /** True for stand-in copy that must never reach a live audience. */
  readonly isPlaceholder: boolean;
  /**
   * The thread's first post. `sky` is the Sun and Moon at `window.start` (the window scan already has them),
   * so composing a root never needs an ephemeris call of its own.
   */
  composeRoot(cadence: Cadence, window: TimeWindow, sky: SkyAtStart): string;
  /**
   * One sign's reply: exactly `POSTS_PER_SIGN` posts, posted in order, each chained onto the one before.
   * `periodKey` seeds the choices that must stay stable on a resume (the supporting connector).
   */
  composeReply(selection: HoroscopeSelection, periodKey: string): string[];
}

/** The two bodies a root summarises, as the window scan reports them at `window.start`. */
export type SkyAtStart = { sun: Pick<PlanetPosition, "sign" | "longitude">; moon: Pick<PlanetPosition, "sign" | "longitude"> };

/** The real copy: the authored library of sessions 4-6, assembled. */
export const horoscopeComposer: HoroscopeComposer = {
  isPlaceholder: false,

  composeRoot(cadence, window, sky) {
    return renderThreadRoot(cadence, window, rootSkyFrom(cadence, sky.sun, sky.moon));
  },

  composeReply(selection, periodKey) {
    const posts = renderSignReply(selection, periodKey);
    if (posts.length !== POSTS_PER_SIGN) throw new Error(`A sign's reply must be ${POSTS_PER_SIGN} posts, got ${posts.length}`);
    return posts;
  },
};
