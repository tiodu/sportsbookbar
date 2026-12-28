import { Html } from "@react-three/drei";
import { COLORS, FONT_BODY } from "../art/tokens";

interface SpeechBubbleProps {
  text: string;
  /** Just above the speaker's head. The bubble grows upwards from here. */
  height: number;
}

/** A line of dialogue above someone. Place it in their own group. */
export function SpeechBubble({ text, height }: SpeechBubbleProps) {
  return (
    <Html position={[0, height, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
      <div
        style={{
          transform: "translate(-50%, -100%)",
          fontFamily: FONT_BODY,
          color: COLORS.ink,
          background: COLORS.foam,
          border: `2px solid ${COLORS.ink}`,
          fontWeight: 700,
          padding: "0.3em 0.6em",
          // Scales with the room: 10px on a phone held sideways, 24px at 1080p.
          fontSize: "clamp(10px, 2.2vh, 26px)",
          width: "max-content",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </Html>
  );
}
