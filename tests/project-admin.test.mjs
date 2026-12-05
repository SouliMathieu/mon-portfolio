import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("la validation des projets impose les champs requis et les URL HTTP(S)", async () => {
  const source = await read("../src/lib/validations/project.ts");
  assert.match(source, /titleFr: z\.string\(\)\.trim\(\)\.min\(1/);
  assert.match(source, /titleEn: z\.string\(\)\.trim\(\)\.min\(1/);
  assert.match(source, /descriptionFr: z\.string\(\)\.trim\(\)\.min\(1/);
  assert.match(source, /descriptionEn: z\.string\(\)\.trim\(\)\.min\(1/);
  assert.match(source, /url\.protocol === "http:" \|\| url\.protocol === "https:"/);
  assert.match(source, /DUPLICATE_SLUG/);
});

test("les actions de projet vérifient la session, les fichiers et les technologies", async () => {
  const source = await read("../src/app/admin/(protected)/projects/actions.ts");
  assert.match(source, /await isAdmin\(\)/);
  assert.match(source, /detectImageType/);
  assert.match(source, /MAX_IMAGE_SIZE/);
  assert.match(source, /validTechnologies/);
  assert.match(source, /P2002/);
  assert.match(source, /cleanupUploaded/);
  assert.match(source, /\$transaction/);
});

test("le schéma Prisma stocke les URL de projet et d'image en TEXT", async () => {
  const source = await read("../prisma/schema.prisma");
  assert.match(source, /demoUrl\s+String\?\s+@db\.Text/);
  assert.match(source, /codeUrl\s+String\?\s+@db\.Text/);
  assert.match(source, /url\s+String\s+@db\.Text/);
});

test("la migration étend les colonnes sans supprimer les données", async () => {
  const source = await read("../prisma/migrations/20261205200000_expand_project_urls/migration.sql");
  assert.match(source, /MODIFY `demoUrl` TEXT NULL/);
  assert.match(source, /MODIFY `codeUrl` TEXT NULL/);
  assert.match(source, /MODIFY `url` TEXT NOT NULL/);
  assert.doesNotMatch(source, /DROP COLUMN|DELETE FROM|TRUNCATE/i);
});
