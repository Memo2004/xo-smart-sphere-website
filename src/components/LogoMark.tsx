import { LOGO_BOX, LOGO_SRC } from "./logo-paths";

type Props = {
  className?: string;
  /** Accessible name. Leave empty when the brand name is written next to the mark. */
  title?: string;
  /** "light" = original colors; "dark" = navy lifted to blue for dark backgrounds; "white" = solid white (footer). */
  tone?: "light" | "dark" | "white";
};

const W = 240;
const H = Math.round((W * LOGO_BOX.height) / LOGO_BOX.width);

/** XO mark from the owner's artwork. */
export function LogoMark({ className, title = "", tone = "light" }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- tiny pre-optimised file
    <img
      src={tone === "white" ? LOGO_SRC.whiteSm : tone === "dark" ? LOGO_SRC.darkSm : LOGO_SRC.lightSm}
      alt={title}
      width={W}
      height={H}
      decoding="async"
      className={className}
    />
  );
}
