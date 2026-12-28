import { outlineMaterial, toonMaterial, type Baked } from "./kit";

/** Renders a baked kit: one lit mesh and, if it has one, its outline. */
export function Toon({ baked, castShadow = true }: { baked: Baked; castShadow?: boolean }) {
  return (
    <>
      <mesh geometry={baked.body} material={toonMaterial} castShadow={castShadow} receiveShadow />
      {baked.outline && <mesh geometry={baked.outline} material={outlineMaterial} />}
    </>
  );
}
