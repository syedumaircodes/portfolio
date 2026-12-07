import {
  animate,
  createTimeline,
  onScroll,
  stagger,
  type Timeline,
} from "animejs"

/**
 * Work / projects scroll reveals.
 *
 * One orchestrated AnimeJS timeline per project, plus a section-head reveal.
 * Every project enters with its media, title, and details in a measured
 * sequence. Covers carry a restrained scroll-synchronised drift inside an
 * already over-sized frame; no edge can be exposed.
 *
 * Performance + accessibility:
 *   - Transform + opacity only. No layout properties, injected elements, or
 *     scroll hijacking.
 *   - Hidden states are applied only when JavaScript + motion are available
 *     and a trigger is below the fold. Everything renders by default.
 *   - Elements already in view render immediately. Reveals are one-shot.
 *   - Completed timelines revert temporary inline styles.
 *   - `prefers-reduced-motion: reduce` renders the final composition.
 */

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)"

const ENTER = "bottom top"
const ENTER_OFFSET = 0

const MEDIA_DURATION = 1050
const LINE_DURATION = 950
const TEXT_DURATION = 800
const TEXT_STAGGER = 55

/** Total inner travel, in px; the cover has 5% bleed on both sides. */
const COVER_DRIFT = 14

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

const q = <T extends Element>(root: ParentNode, sel: string) =>
  root.querySelector<T>(sel)

const qa = <T extends Element>(root: ParentNode, sel: string) =>
  Array.from(root.querySelectorAll<T>(sel))

function orchestrate(
  trigger: HTMLElement,
  populate: (timeline: Timeline) => void
) {
  let timeline: Timeline | null = null
  let settled = false

  const settle = () => {
    if (settled) return
    settled = true

    try {
      timeline?.revert()
    } catch {
      /* already gone */
    }
    trigger.classList.add("is-visible")
  }

  try {
    const scroll = onScroll({
      target: trigger,
      enter: ENTER,
      repeat: false,
    })
    timeline = createTimeline({
      autoplay: scroll,
      defaults: { ease: EASE },
      onComplete: settle,
    })
    populate(timeline)
    scroll.target = trigger
    scroll.refresh()
  } catch (error) {
    console.error("[work] scroll reveal failed", error)
    settle()
  }
}

function revealWhenVisible(
  trigger: HTMLElement,
  populate: (timeline: Timeline) => void
) {
  const rect = trigger.getBoundingClientRect()
  const inView =
    rect.bottom > 0 && rect.top < window.innerHeight * (1 - ENTER_OFFSET)

  if (inView) {
    trigger.classList.add("is-visible")
    return
  }

  trigger.setAttribute("data-work-armed", "")
  orchestrate(trigger, populate)
}

function revealSectionHead(section: HTMLElement) {
  const trigger = q<HTMLElement>(section, "[data-work-section-head]")
  if (!trigger) return

  revealWhenVisible(trigger, (timeline) => {
    const line = q<HTMLElement>(trigger, '[data-work-reveal="line"]')
    if (!line) return

    timeline.add(
      line,
      {
        translateY: ["105%", "0%"],
        duration: LINE_DURATION,
        ease: EASE,
      },
      0
    )
  })
}

function revealProject(article: HTMLElement) {
  revealWhenVisible(article, (timeline) => {
    const media = q<HTMLElement>(article, '[data-work-reveal="media"]')
    const lines = qa<HTMLElement>(article, '[data-work-reveal="line"]')
    const details = qa<HTMLElement>(article, '[data-work-reveal="text"]')

    /* Media: a soft lift + settle + slight scale, leading the sequence. */
    if (media) {
      timeline.add(
        media,
        {
          opacity: [0, 1],
          translateY: [28, 0],
          scale: [1.045, 1],
          duration: MEDIA_DURATION,
        },
        0
      )
    }

    /* Display type: lines rise out of their existing clipped wrappers. */
    lines.forEach((line, index) => {
      timeline.add(
        line,
        {
          translateY: ["105%", "0%"],
          duration: LINE_DURATION,
          ease: EASE,
        },
        index === 0 ? 120 : 180
      )
    })

    /* Metadata, copy, taxonomy, actions: one precise staggered sweep. */
    if (details.length > 0) {
      timeline.add(
        details,
        {
          opacity: [0, 1],
          translateY: [26, 0],
          scale: [0.985, 1],
          duration: TEXT_DURATION,
          delay: stagger(TEXT_STAGGER),
        },
        240
      )
    }
  })
}

function revealProjectCover(article: HTMLElement) {
  const frame = q<HTMLElement>(article, '[data-work-reveal="media"]')
  const inner = q<HTMLElement>(article, "[data-work-parallax]")
  if (!frame || !inner) return

  animate(inner, {
    translateY: [-COVER_DRIFT, COVER_DRIFT],
    ease: EASE,
    autoplay: onScroll({
      target: frame,
      enter: "bottom top",
      leave: "top bottom",
      sync: true,
    }),
  })
}

export function initWorkReveals() {
  const root = q<HTMLElement>(document, "[data-work]")
  if (!root) return
  if (reduced()) return

  try {
    revealSectionHead(root)
    qa<HTMLElement>(root, "[data-work-project]").forEach((article) => {
      revealProject(article)
      revealProjectCover(article)
    })
  } catch (error) {
    // Reveal everything rather than leaving the section half-armed.
    root
      .querySelectorAll<HTMLElement>("[data-work-armed]:not(.is-visible)")
      .forEach((trigger) => trigger.classList.add("is-visible"))
    console.error("[work] scroll reveals failed", error)
  }
}
