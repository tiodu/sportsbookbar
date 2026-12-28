import { Html } from "@react-three/drei";
import { COLORS, FONT_BODY } from "../art/tokens";

// Just above a blob's head (the tallest, Bridie's bun, reaches 1.42). The bubble's
// bottom edge sits here, so it grows upwards, away from the face.
const ANCHOR_HEIGHT = 1.5;

/** A line of dialogue above an avatar. Place it in the avatar's own group. */
export function SpeechBubble({ text }: { text: string }) {
  return (
    <Html position={[0, ANCHOR_HEIGHT, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
      <div
        style={{
          transform: "translate(-50%, -100%)",
          fontFamily: FONT_BODY,
          color: COLORS.ink,
          background: COLORS.foam,
          border: `2px solid ${COLORS.ink}`,
          borderRadius: 12,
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
