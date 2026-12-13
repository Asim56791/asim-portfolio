export const motionConfig = {
  duration: { quick: 0.22, panel: 0.32, header: 0.35, hover: 0.4, reveal: 0.65, entrance: 0.9 },
  delay: { portrait: 0.12, intro: 0.35, stagger: 0.035, projectStagger: 0.04 },
  ease: [0.22, 1, 0.36, 1] as const,
  spring: { stiffness: 120, damping: 22, mass: 0.7 },
  magnetic: { stiffness: 190, damping: 18, mass: 0.5 },
  cursor: { stiffness: 250, damping: 23 },
  timeout: { portraitMs: 1800, copiedMs: 1800 },
  revealOffset: 28,
  stagger: 0.08,
}
