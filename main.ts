// STAIRWORD hand-in program.
// Assembles the submission folder: copies game/ and screenshots/ into the
// output directory, then asks the vendored dossier builder to describe the
// result and stores that description as dossier.json next to them.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(target, { recursive: true });
cpSync(join(root, "game"), join(target, "game"), { recursive: true });

const shotsDir = join(root, "screenshots");
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(target, "screenshots"), { recursive: true });
}

const limits = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

let dossier;
try {
  dossier = buildDossier(target, limits);
} catch (err) {
  if (err instanceof DossierError) {
    console.error("STAIRWORD: dossier refused — " + err.message);
    process.exit(1);
  }
  throw err;
}
writeFileSync(join(target, "dossier.json"), dossier);
console.log("STAIRWORD: dossier written, " + dossier.length + " bytes");
