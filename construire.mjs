import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync, cpSync, existsSync, mkdirSync, mkdtempDisposableSync, readdirSync, readFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const racine = import.meta.dirname;
const version = "0.1.18";
const revision = "54edf6af83e72fefa86c2977afdd762b9075101c";
const sortie = join(racine, "Talos-" + version);
assert(!existsSync(sortie), "Déplace le dossier Talos-" + version + " avant de reconstruire.");
const travail = mkdtempDisposableSync(join(tmpdir(), "talos-"));
const source = join(travail.path, "t3code");
const web = join(source, "apps/web");
const env = { ...process.env, CI: "true", T3CODE_WEB_SOURCEMAP: "0" };
for (const cle of Object.keys(env)) {
  if (cle.startsWith("VITE_") || cle === "T3CODE_BUILT_DEV" || cle === "T3CODE_BUNDLED_DEV") {
    delete env[cle];
  }
}

function lancer(dossier, commande, ...args) {
  execFileSync(commande, args, { cwd: dossier, env, stdio: "inherit" });
}

try {
  lancer(travail.path, "git", "-c", "core.autocrlf=false", "clone", "--depth=1", "--branch",
    "v" + version, "--single-branch", "https://github.com/pingdotgg/t3code.git", "t3code");
  const base = execFileSync("git", ["rev-parse", "HEAD"], { cwd: source, encoding: "utf8" }).trim();
  assert.equal(base, revision, "La révision téléchargée ne correspond pas à la version attendue.");
  const personnalisation = join(racine, "interface");
  lancer(source, "git", "apply", "--whitespace=error", join(personnalisation, "talos.patch"));
  const dossier = join(web, "src/talos");
  mkdirSync(dossier);
  for (const nom of ["FilsTalos.tsx", "SignatureTalos.tsx", "talos.css"]) {
    copyFileSync(join(personnalisation, nom), join(dossier, nom));
  }
  for (const nom of ["talos.json", "talos.svg", "talos.webp"]) {
    copyFileSync(join(racine, nom), join(dossier, nom));
  }
  copyFileSync(join(personnalisation, "embleme.ts"), join(web, "src/components/t3WordmarkPath.ts"));

  const installation = ["pnpm", "--filter", "@t3tools/monorepo", "--filter", "@t3tools/web...",
    "--filter", "./scripts", "--filter", "./oxlint-plugin-t3code",
    "install", "--frozen-lockfile", "--ignore-scripts", "--reporter=append-only"];
  if (process.platform === "win32") {
    lancer(source, "cmd.exe", "/d", "/c", "corepack", ...installation);
    lancer(web, "cmd.exe", "/d", "/c", "..\\..\\node_modules\\.bin\\vp.cmd", "build");
  } else {
    lancer(source, "corepack", ...installation);
    lancer(web, join(source, "node_modules/.bin/vp"), "build");
  }

  const dist = join(web, "dist");
  const index = readFileSync(join(dist, "index.html"), "utf8");
  assert.match(index, /<title>Talos/);
  const fichiers = readdirSync(join(dist, "assets"));
  for (const ext of ["svg", "webp"]) {
    const fichier = fichiers.find((nom) => nom.startsWith("talos-") && nom.endsWith("." + ext));
    assert(fichier, "Ressource Talos absente de la compilation");
    assert.deepEqual(readFileSync(join(dist, "assets", fichier)), readFileSync(join(racine, "talos." + ext)));
  }
  assert(!fichiers.some((nom) => nom.endsWith(".map")), "Cartes de sources inattendues");
  mkdirSync(sortie);
  for (const nom of ["index.html", "assets", "epub-preview.html", "third-party-licenses.json"]) {
    cpSync(join(dist, nom), join(sortie, nom), { recursive: true });
  }
  copyFileSync(join(source, "LICENSE"), join(sortie, "LICENSE-T3.txt"));
  copyFileSync(join(personnalisation, "LISEZ-MOI.md"), join(sortie, "LISEZ-MOI.md"));
  console.log("Dossier à sélectionner dans T3 Code", sortie);
} finally {
  travail.remove();
}
