// The XO logo comes from the owner's artwork (design-reference/images/logo-xo-original.jpg).
// scripts/build-logo.mjs turns it into transparent light/dark images in public/images/.

/** Size of the trimmed logo image (printed by build-logo.mjs); x/y = its position in the original artwork. */
export const LOGO_BOX = { x: 70, y: 223, width: 878, height: 508 } as const;

export const LOGO_SRC = {
  light: "/images/logo-xo-light.webp",
  dark: "/images/logo-xo-dark.webp",
  lightSm: "/images/logo-xo-light-sm.webp",
  darkSm: "/images/logo-xo-dark-sm.webp",
  whiteSm: "/images/logo-xo-white-sm.webp",
} as const;

export const LOGO_VIEWBOX = `${LOGO_BOX.x} ${LOGO_BOX.y} ${LOGO_BOX.width} ${LOGO_BOX.height}`;

/**
 * Centre lines of the three ribbon strokes, in drawing order, in the original 1024×1024 artwork's coordinates.
 * The intro animates them as a wide mask that reveals the real logo image, so it looks drawn by hand.
 * At LOGO_MASK_STROKE they cover 100% of the mark.
 */
export const LOGO_MASK_STROKE = 120;
export const LOGO_PATHS = {
  /** X: long stroke, top-right down to bottom-left, curling back into a tail. */
  x2: "M572 256 C 470 330, 352 440, 252 530 C 180 596, 118 652, 112 688 C 108 712, 170 704, 220 686",
  /** X: short stroke, top-left to bottom-right. Ends early on purpose: the wide mask still covers the flick, and going further would reveal the edge of the O. */
  x1: "M172 338 C 230 392, 300 462, 372 512 C 390 524, 404 530, 414 532",
  /** O: open loop starting at the hook on top, going round anticlockwise. */
  o: "M780 410 C 752 400, 730 384, 740 366 C 752 346, 800 340, 850 356 C 900 372, 930 412, 922 470 C 910 556, 790 644, 652 680 C 548 706, 476 652, 494 560 C 512 466, 612 336, 732 298 C 762 289, 784 292, 796 306",
} as const;
