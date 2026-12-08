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
  assert.match(source, /resolveUploads/);
  const upload = await read("../src/lib/project-uploads.ts");
  assert.match(upload, /MAX_IMAGE_SIZE/);
  assert.match(upload, /cloudinary\.api\.resource/);
  assert.match(source, /validTechnologies/);
  assert.match(source, /P2002/);
  assert.match(source, /validTechnologies/);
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

test("les tickets sont liés à l'administrateur, au projet et à une durée limitée", async () => {
  const ts = (await import("typescript")).default;
  const source = await read("../src/lib/project-upload-ticket.ts");
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
  const { makeTicket, validTicket } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
  const secret = "test-secret", email = "admin@example.test", slug = "test", timestamp = 10000;
  const publicId = "portfolio/projects/test/12345678-1234-1234-1234-123456789012";
  const ticket = makeTicket(secret, email, slug, publicId, timestamp);
  assert.equal(validTicket(ticket, secret, email, slug, timestamp + 30), true);
  assert.equal(validTicket(ticket, secret, "other@example.test", slug, timestamp), false);
  assert.equal(validTicket(ticket, secret, email, "other", timestamp), false);
  assert.equal(validTicket(ticket, secret, email, slug, timestamp + 1801), false);
  assert.equal(validTicket({ ...ticket, publicId: publicId.replace(/2$/, "3") }, secret, email, slug, timestamp), false);
});

test("les fichiers sont envoyés directement à Cloudinary et non dans la sauvegarde du projet", async () => {
  const form = await read("../src/components/admin/projects/ProjectForm.tsx");
  const client = await read("../src/components/admin/projects/useDirectProjectUploads.ts");
  assert.match(client, /https:\/\/api\.cloudinary\.com/);
  assert.match(form, /onSubmitAction\(JSON\.stringify/);
  assert.doesNotMatch(form, /data\.append\("images"/);
});

test("le slug du projet est obligatoire, unique et prérempli depuis le titre français", async () => {
  const validation = await read("../src/lib/validations/project.ts");
  const form = await read("../src/components/admin/projects/ProjectForm.tsx");
  const schema = await read("../prisma/schema.prisma");

  assert.ok(schema.includes("slug          String          @unique"));
  assert.ok(validation.includes('slug: z.string().trim().min(1, "Le slug est obligatoire."'));
  assert.ok(validation.includes('.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/'));
  assert.ok(form.includes('setSlug(slugify(event.target.value))'));
  assert.ok(form.includes('if (!slugTouched) setSlug(slugify(event.target.value))'));
  assert.ok(form.includes('aria-describedby="slug-help"'));
  assert.ok(form.includes("— obligatoire"));
  assert.ok(form.includes("l’ancien lien ne redirige pas automatiquement"));
});
