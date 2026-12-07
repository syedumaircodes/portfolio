import { stagger, waapi, type WAAPIAnimation } from "animejs"

/**
 * Hero reveal.
 *
 * One short, orchestrated on-load reveal built on AnimeJS `waapi.animate`
 * (native Web Animations API under the hood):
 *
 *   - The statement rises and fades in word by word.
 *   - The supporting column follows.
 *   - The capability index staggers in row by row.
 *
 * Performance:
 *   - Only `transform` and `opacity` are animated; nothing can lay out,
 *     paint, or shift the page while it runs.
 *   - When the last animation lands, every inline style AnimeJS added is
 *     reverted, `is-settled` marks the hero, and the temporary compositing
 *     layers are released. Nothing keeps running afterwards.
 *   - There is no curtain, no scroll lock, no scroll-linked or pointer
 *     parallax. The page is scrollable the whole time.
 *   - Nothing is hidden in the stylesheet unless JavaScript is present and
 *     the visitor has not asked for reduced motion; with no JavaScript the
 *     hero simply renders.
 *
 * Accessibility:
 *   - Content stays in the accessibility tree; only opacity/transform are
 *     touched, never visibility, display, or reading order.
 *   - `prefers-reduced-motion: reduce` renders the final composition
 *     immediately, with no animation at all.
 */

/* Premium, restrained expo-out: quick pickup, long settle. */
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

/* Page-load choreography (ms). Structure first, statement, then support. */
const TITLE_DELAY = 60
const TITLE_DURATION = 700
const WORD_STAGGER = 30

const SUPPORT_DELAY = 320
const SUPPORT_DURATION = 650

const INDEX_DELAY = 420
const INDEX_DURATION = 600
const INDEX_STAGGER = 50

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

const q = <T extends Element>(root: ParentNode, sel: string) =>
  root.querySelector<T>(sel)

const qa = <T extends Element>(root: ParentNode, sel: string) =>
  Array.from(root.querySelectorAll<T>(sel))

export function initHero() {
  const root = q<HTMLElement>(document, "[data-hero]")
  if (!root) return

  try {
    run(root)
  } catch (error) {
    // If anything in the reveal fails, drop back to the static composition
    // rather than leaving the hero half-animated.
    root.classList.add("is-settled")
    document.documentElement.classList.remove("js")
    console.error("[hero] choreography failed", error)
  }
}

function run(root: HTMLElement) {
  reveal(root)
  initClock(root)
}

/* ---------------------------------------------------------------------
   On-load reveal
   --------------------------------------------------------------------- */
function reveal(root: HTMLElement) {
  // No motion requested: render the finished composition, no animation.
  if (reduced()) {
    root.classList.add("is-settled")
    return
  }

  const animations: WAAPIAnimation[] = []
  let settled = false

  /* Revert every inline style AnimeJS added, then drop the hidden state.
     Cancelled `fill` keyframes would otherwise override the stylesheet. */
  const settle = () => {
    if (settled) return
    settled = true

    for (const animation of animations) {
      try {
        animation.revert()
      } catch {
        /* already gone */
      }
      // `revert()` restores `transform`, but AnimeJS' individual-transform
      // custom properties it set are not covered; remove what we animated.
      for (const target of animation.targets) {
        target.style.removeProperty("--translateY")
        target.style.removeProperty("--scale")
      }
    }
    root.classList.add("is-settled")
  }

  try {
    const words = qa<HTMLElement>(root, "[data-word]")
    const support = q<HTMLElement>(root, "[data-support]")
    const indexLabel = q<HTMLElement>(root, "[data-index-label]")
    const indexItems = qa<HTMLElement>(root, "[data-index-item]")

    /* `from`/`to` are explicit: the hidden stylesheet state would otherwise
       leak into AnimeJS' computed `to` values. */
    if (words.length > 0) {
      animations.push(
        waapi.animate(words, {
          opacity: { from: 0, to: 1 },
          translateY: { from: 12, to: 0 },
          scale: { from: 0.985, to: 1 },
          duration: TITLE_DURATION,
          delay: stagger(WORD_STAGGER, { start: TITLE_DELAY }),
          ease: EASE,
        })
      )
    }

    if (support) {
      animations.push(
        waapi.animate(support, {
          opacity: { from: 0, to: 1 },
          translateY: { from: 12, to: 0 },
          duration: SUPPORT_DURATION,
          delay: SUPPORT_DELAY,
          ease: EASE,
        })
      )
    }

    if (indexLabel) {
      animations.push(
        waapi.animate(indexLabel, {
          opacity: { from: 0, to: 1 },
          translateY: { from: 12, to: 0 },
          duration: INDEX_DURATION,
          delay: INDEX_DELAY,
          ease: EASE,
        })
      )
    }

    if (indexItems.length > 0) {
      animations.push(
        waapi.animate(indexItems, {
          opacity: { from: 0, to: 1 },
          translateY: { from: 12, to: 0 },
          duration: INDEX_DURATION,
          delay: stagger(INDEX_STAGGER, { start: INDEX_DELAY + 60 }),
          ease: EASE,
        })
      )
    }

    if (animations.length === 0) {
      root.classList.add("is-settled")
      return
    }

    void Promise.all(
      animations.map((animation) => animation.then(() => undefined))
    ).then(settle, settle)

    // Backstop, in case a callback never reports back (e.g. a tab that was
    // backgrounded while the reveal was playing).
    const lastIndexAt =
      INDEX_DELAY + 60 + Math.max(0, indexItems.length - 1) * INDEX_STAGGER
    window.setTimeout(settle, lastIndexAt + INDEX_DURATION + 1200)
  } catch (error) {
    settle()
    throw error
  }
}

/* ---------------------------------------------------------------------
   Live local time — Karachi, PKT. Rendered wherever a [data-clock]
   element exists; skipped entirely if the hero has none.
   --------------------------------------------------------------------- */
function initClock(root: HTMLElement) {
  const clock = q<HTMLElement>(root, "[data-clock]")
  if (!clock) return

  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Karachi",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date())
  }
  tick()
  setInterval(tick, 1000)
}
