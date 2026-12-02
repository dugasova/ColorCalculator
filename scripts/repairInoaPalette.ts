// One-off repair: replaces the salon's L'Oréal INOA palette in Firestore with the chart
// re-transcribed from L'Oréal's official "The iNOA Colour Palette" (LOREAL_INOA_CHART in
// src/engine/brands/loreal.ts).
//
// Why: INOA was migrated into Firestore (`npm run migrate:palette`) while the chart still
// read the reflect digits the old way (.2 matt, .7 chocolate, .8 pearl) and held shades the
// official chart doesn't have (8.8, 7.7, 10.2, 8.9, ...). Those `add` overrides shadow the
// corrected built-in chart (see getFullBrandShades, src/engine/paletteOverrides.ts). This
// deletes every INOA `add` override and adds the corrected chart back as overrides, so
// INOA stays editable in the Palette screen. `disable` overrides (discontinued shades) are
// left alone.
//
// Dry run by default: prints what would change and writes nothing. Pass --apply to write.
//
// Usage:
//   MIGRATION_ADMIN_EMAIL=you@salon.example MIGRATION_ADMIN_PASSWORD=... npm run migrate:repair-inoa
//   MIGRATION_ADMIN_EMAIL=you@salon.example MIGRATION_ADMIN_PASSWORD=... npm run migrate:repair-inoa -- --apply
//
// The signed-in account MUST already have `role: 'admin'` on its `users/{uid}` Firestore
// document (see firestore.rules) — palette writes are rejected otherwise.
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, deleteDoc, doc, getDocs } from "firebase/firestore";
import { auth, db } from "../src/firebase";
import { addShadeToBrand } from "../src/palette";
import { LOREAL_INOA_CHART } from "../src/engine/brands/loreal";
import type { PaletteOverride } from "../src/engine/paletteOverrides";
import type { Shade } from "../src/engine/shades";

function tones(shade: Shade): string {
  return shade.secondaryTone !== undefined ? `${shade.tone}/${shade.secondaryTone}` : shade.tone;
}

async function main() {
  const apply = process.argv.includes("--apply");
  const email = process.env.MIGRATION_ADMIN_EMAIL;
  const password = process.env.MIGRATION_ADMIN_PASSWORD;
  if (!email || !password) {
    console.error(
      "Set MIGRATION_ADMIN_EMAIL and MIGRATION_ADMIN_PASSWORD to an account with role: 'admin' before running this script.",
    );
    process.exitCode = 1;
    return;
  }

  await signInWithEmailAndPassword(auth, email, password);

  const snapshot = await getDocs(collection(db, "paletteOverrides"));
  const staleInoaAdds = snapshot.docs.filter(d => {
    const data = d.data() as PaletteOverride;
    return data.kind === "add" && data.brandId === "loreal" && data.shade.line === "inoa";
  });
  const stale = new Map(staleInoaAdds.map(d => [(d.data() as { shade: Shade }).shade.code, d.data().shade as Shade]));
  const corrected = new Map(LOREAL_INOA_CHART.map(s => [s.code, s]));

  const removed = [...stale.keys()].filter(code => !corrected.has(code));
  const added = [...corrected.keys()].filter(code => !stale.has(code));
  const retoned = [...corrected.values()].filter(s => stale.has(s.code) && tones(stale.get(s.code)!) !== tones(s));

  console.log(`INOA in Firestore: ${stale.size} shade(s); official chart: ${corrected.size}.`);
  console.log(`\nNot in the official chart, will be removed (${removed.length}):\n  ${removed.join(", ")}`);
  console.log(`\nMissing, will be added (${added.length}):\n  ${added.join(", ")}`);
  console.log(`\nReflects corrected (${retoned.length}):`);
  for (const s of retoned) console.log(`  ${s.code}: ${tones(stale.get(s.code)!)} -> ${tones(s)}`);

  if (!apply) {
    console.log("\nDry run: nothing written. Run again with --apply to make these changes.");
    await signOut(auth);
    return;
  }

  for (const d of staleInoaAdds) {
    await deleteDoc(doc(db, "paletteOverrides", d.id));
  }
  for (const shade of LOREAL_INOA_CHART) {
    await addShadeToBrand("loreal", shade);
  }
  console.log(
    `\nDeleted ${staleInoaAdds.length} old INOA override(s), added ${LOREAL_INOA_CHART.length} from the official chart.`,
  );
  await signOut(auth);
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
