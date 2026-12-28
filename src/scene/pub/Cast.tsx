import { SpeechBubble } from "../SpeechBubble";
import { useBanterLine } from "../banter";
import { CAST, type CastMember } from "./regulars";
import { Character } from "./Character";

function Regular({ member, phase }: { member: CastMember; phase: number }) {
  const line = useBanterLine(member.speaker, member.lines);
  return (
    <group position={[member.x, member.y, member.z]}>
      <group rotation={[0, member.facing, 0]}>
        <Character look={member.look} scarf={member.scarf} phase={phase} />
      </group>
      {line && <SpeechBubble text={line} />}
    </group>
  );
}

/** Mossy and the three regulars. */
export function Cast() {
  return (
    <>
      {CAST.map((member, i) => (
        <Regular key={member.look} member={member} phase={i * 1.7} />
      ))}
    </>
  );
}
