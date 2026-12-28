import { Html } from "@react-three/drei";
import { COLORS, FONT_BODY } from "../art/tokens";

// Just above a blob's head (0.95 tall, 0.99 at full stretch). The bubble's
// bottom edge sits here, so it grows upwards, away from the face.
const ANCHOR_HEIGHT = 1.15;

/** A line of dialogue above an avatar. Place it in the avatar's own group. */
export function SpeechBubble({ text }: { text: string }) {
  return (
    <Html position={[0, ANCHOR_HEIGHT, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
      <div
        style={{
          transform: "translate(-50%, -100%)",
          fontFamily: FONT_BODY,
          color: COLORS.cream,
          background: COLORS.stout,
          border: `1px solid ${COLORS.brass}`,
          borderRadius: 6,
          padding: "0.3em 0.6em",
          // 13px on a laptop, down to 10px on a phone held sideways.
          fontSize: "clamp(10px, 2.4vh, 13px)",
          width: "max-content",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
    </Html>
  );
}
