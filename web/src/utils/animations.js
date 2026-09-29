// ─────────────────────────────────────────────────────────────
//  Framer Motion reusable animation variants
//  Import these where needed instead of defining inline.
// ─────────────────────────────────────────────────────────────

/** Standard page-level entry animation */
export const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2,  ease: 'easeIn'  } },
};

/** Staggered list — parent container */
export const listVariants = {
  animate: {
    transition: { staggerChildren: 0.06 },
  },
};

/** Staggered list — each child item */
export const listItemVariants = {
  initial: { opacity: 0, x: -12 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

/** Fade + scale — modal / card entrance */
export const scaleInVariants = {
  initial: { opacity: 0, scale: 0.93 },
  animate: { opacity: 1, scale: 1, transition: { duration: 0.25, ease: [0.23, 1, 0.32, 1] } },
  exit:    { opacity: 0, scale: 0.95, transition: { duration: 0.18 } },
};

/** Slide in from the right — chat panel, drawer */
export const slideRightVariants = {
  initial: { opacity: 0, x: 40 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  exit:    { opacity: 0, x: 40, transition: { duration: 0.2 } },
};

/** Slide in from the left — sidebar drawer */
export const slideLeftVariants = {
  initial: { opacity: 0, x: -40 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3, ease: 'easeOut' } },
  exit:    { opacity: 0, x: -40, transition: { duration: 0.2 } },
};

/** Slide up from the bottom — mobile drawer */
export const slideUpVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] } },
  exit:    { opacity: 0, y: 30, transition: { duration: 0.2 } },
};

/** Simple fade */
export const fadeVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.25 } },
  exit:    { opacity: 0, transition: { duration: 0.15 } },
};

/** Message bubble — sent by current user */
export const bubbleOutVariants = {
  initial: { opacity: 0, x: 20, scale: 0.92 },
  animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.22, ease: 'easeOut' } },
};

/** Message bubble — received from other user */
export const bubbleInVariants = {
  initial: { opacity: 0, x: -20, scale: 0.92 },
  animate: { opacity: 1, x: 0, scale: 1, transition: { duration: 0.22, ease: 'easeOut' } },
};

/** Overlay / backdrop */
export const overlayVariants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2 } },
  exit:    { opacity: 0, transition: { duration: 0.2 } },
};

/** Dropdown menu */
export const dropdownVariants = {
  initial: { opacity: 0, scale: 0.95, y: -8 },
  animate: { opacity: 1, scale: 1,    y: 0, transition: { duration: 0.18, ease: 'easeOut' } },
  exit:    { opacity: 0, scale: 0.95, y: -8, transition: { duration: 0.14 } },
};

/** Typing indicator bubble */
export const typingVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  exit:    { opacity: 0, y: 8, transition: { duration: 0.15 } },
};

/** Auth card */
export const authCardVariants = {
  initial: { opacity: 0, y: 32, scale: 0.96 },
  animate: { opacity: 1, y: 0,  scale: 1, transition: { duration: 0.45, ease: [0.23, 1, 0.32, 1] } },
};
