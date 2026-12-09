// gsap@3.15 ships ScrollTrigger's types at types/scroll-trigger.d.ts, but its
// package `exports` map points `gsap/ScrollTrigger` at the wrong case
// (types/ScrollTrigger.d.ts). alias it so `astro check` resolves the module.
declare module "gsap/ScrollTrigger" {
  export { ScrollTrigger } from "gsap/types/scroll-trigger"
}
