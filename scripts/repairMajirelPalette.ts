// One-off repair: brings the salon's L'Oréal Majirel palette in Firestore in line with the
// chart re-transcribed from L'Oréal's official New Majirel 2025 "The Majirel colour palette"
// (LOREAL_MAJIREL_CHART in src/engine/brands/loreal.ts).
//
// Why: Majirel was migrated into Firestore (`npm run migrate:palette`) from the old
// pre-2025 chart. Those `add` overrides shadow the corrected built-in chart (see
// getFullBrandShades, src/engine/paletteOverrides.ts), so the new shades never show up and
// the dropped ones never go away. What this does:
//   - deletes every Majirel `add` override that is either on the new chart or one of the
//     shades it dropped;
//   - adds the new chart's numbered shades back as overrides, so they stay editable in the
//     Palette screen. High Lift (level 12) is NOT re-added: its lift table is a function,
//     which Firestore can't store, so a stored copy would shadow the built-in shade without
//     it. Left out, the built-in High Lift shows through with its lift table intact;
//   - keeps each dropped shade as an `add` override with a `disable` on top, instead of
//     deleting it. The range differs by country (L'Oréal's international site still shows
//     6.13 and 5.5), so an admin who still buys one can re-enable it in the Palette screen.
//     It stays in the palette as discontinued and is no longer offered in new formulas;
//   - leaves alone any other Majirel `add` override (a shade an admin added by hand, e.g.
//     from Cool Cover) and every stock record.
//
// Dry run by default: prints what would change and writes nothing. Pass --apply to write.
// Safe to re-run.
//
// Usage:
//   MIGRATION_ADMIN_EMAIL=you@salon.example MIGRATION_ADMIN_PASSWORD=... npm run migrate:repair-majirel
//   MIGRATION_ADMIN_EMAIL=you@salon.example MIGRATION_ADMIN_PASSWORD=... npm run migrate:repair-majirel -- --apply
//
// The signed-in account MUST already have `role: 'admin'` on its `users/{uid}` Firestore
// document (see firestore.rules) — palette writes are rejected otherwise.
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, deleteDoc, doc, getDocs } from "firebase/firestore";
import { auth, db } from "../src/firebase";
import { addShadeToBrand, setShadeDisabled } from "../src/palette";
import { LOREAL_MAJIREL_CHART } from "../src/engine/brands/loreal";
import type { PaletteOverride } from "../src/engine/paletteOverrides";
import type { Shade } from "../src/engine/shades";

const STANDARD = { line: "majirel", fixedMixingRatio: { colorParts: 1, developerParts: 1.5 } } as const;

// The old chart's entries for the shades the 2025 chart dropped, as they were in loreal.ts
// before this repair. Used when Firestore holds no copy of its own (Majirel never migrated).
const REMOVED_MAJIREL_SHADES: Shade[] = [
  { code: "2.10", level: 2, tone: "ash", secondaryTone: "natural", ...STANDARD },
  { code: "4.15", level: 4, tone: "ash", secondaryTone: "mahogany", ...STANDARD },
  { code: "4.45", level: 4, tone: "copper", secondaryTone: "mahogany", ...STANDARD },
  { code: "5.1", level: 5, tone: "ash", ...STANDARD },
  { code: "5.5", level: 5, tone: "mahogany", ...STANDARD },
  { code: "6.11", level: 6, tone: "ash", secondaryTone: "ash", ...STANDARD },
  { code: "6.13", level: 6, tone: "ash", secondaryTone: "gold", ...STANDARD },
  { code: "6.35", level: 6, tone: "gold", secondaryTone: "mahogany", ...STANDARD },
  { code: "6.4", level: 6, tone: "copper", ...STANDARD },
  { code: "6.5", level: 6, tone: "mahogany", ...STANDARD },
  { code: "7.03", level: 7, tone: "natural", secondaryTone: "gold", ...STANDARD },
  { code: "7.11", level: 7, tone: "ash", secondaryTone: "ash", ...STANDARD },
  { code: "8.03", level: 8, tone: "natural", secondaryTone: "gold", ...STANDARD },
  { code: "8.8", level: 8, tone: "chocolate", ...STANDARD },
  { code: "9.0", level: 9, tone: "natural", ...STANDARD },
  { code: "9.31", level: 9, tone: "gold", secondaryTone: "ash", ...STANDARD },
  // Old High Lift "Ash", replaced by ".12" Ash Violet. Stored without its lift table (see
  // above) -- harmless while it stays disabled.
  {
    code: ".1",
    level: 12,
    tone: "ash",
    name: "Ash",
    line: "majirel",
    fixedMixingRatio: { colorParts: 1, developerParts: 2 },
    minStartLevel: 5,
    fixedProcessingMinutes: 50,
    acceptsPartialLift: true,
  },
];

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
  const overrides = snapshot.docs.map(d => ({ id: d.id, data: d.data() as PaletteOverride }));
  const majirelAdds = overrides.filter(
    o => o.data.kind === "add" && o.data.brandId === "loreal" && o.data.shade.line === "majirel",
  );
  const alreadyDisabled = new Set(
    overrides
      .map(o => o.data)
      .filter(o => o.kind === "disable" && o.brandId === "loreal" && o.line === "majirel")
      .map(o => (o as Extract<PaletteOverride, { kind: "disable" }>).code),
  );

  const corrected = new Map(LOREAL_MAJIREL_CHART.map(s => [s.code, s]));
  const removed = new Map(REMOVED_MAJIREL_SHADES.map(s => [s.code, s]));
  const stored = new Map(majirelAdds.map(o => [(o.data as Extract<PaletteOverride, { kind: "add" }>).shade.code, o]));
  const storedShade = (code: string) =>
    (stored.get(code)?.data as Extract<PaletteOverride, { kind: "add" }> | undefined)?.shade;

  const toDelete = majirelAdds.filter(o => {
    const code = (o.data as Extract<PaletteOverride, { kind: "add" }>).shade.code;
    return corrected.has(code) || removed.has(code);
  });
  const untouched = [...stored.keys()].filter(code => !corrected.has(code) && !removed.has(code));
  const toAdd = LOREAL_MAJIREL_CHART.filter(s => s.level !== 12);
  const newShades = [...corrected.keys()].filter(code => !stored.has(code));
  const retoned = [...corrected.values()].filter(s => {
    const old = storedShade(s.code);
    return old !== undefined && tones(old) !== tones(s);
  });
  const keptRemoved = [...removed.values()].map(s => storedShade(s.code) ?? s);
  const toDisable = keptRemoved.filter(s => !alreadyDisabled.has(s.code));

  console.log(`Majirel in Firestore: ${stored.size} shade(s); official chart: ${corrected.size}.`);
  console.log(`\nNot yet in Firestore, will appear (${newShades.length}):\n  ${newShades.join(", ")}`);
  console.log(`\nReflects corrected (${retoned.length}):`);
  for (const s of retoned) console.log(`  ${s.code}: ${tones(storedShade(s.code)!)} -> ${tones(s)}`);
  console.log(
    `\nDropped from the chart, kept as discontinued (${keptRemoved.length}; ${toDisable.length} newly disabled):\n  ${keptRemoved.map(s => s.code).join(", ")}`,
  );
  console.log(`\nHigh Lift: shown from the built-in chart, any stored copy deleted.`);
  if (untouched.length > 0) {
    console.log(
      `\nOther Majirel shades added by hand, left untouched (${untouched.length}):\n  ${untouched.join(", ")}`,
    );
  }

  if (!apply) {
    console.log("\nDry run: nothing written. Run again with --apply to make these changes.");
    await signOut(auth);
    return;
  }

  for (const o of toDelete) {
    await deleteDoc(doc(db, "paletteOverrides", o.id));
  }
  for (const shade of toAdd) {
    await addShadeToBrand("loreal", shade);
  }
  for (const shade of keptRemoved) {
    await addShadeToBrand("loreal", shade);
    await setShadeDisabled("loreal", "majirel", shade.code, true);
  }
  console.log(
    `\nDeleted ${toDelete.length} old Majirel override(s), added ${toAdd.length} from the official chart, kept ${keptRemoved.length} as discontinued.`,
  );
  await signOut(auth);
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
