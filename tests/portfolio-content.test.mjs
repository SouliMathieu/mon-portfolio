import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");
const flattenKeys = (value, prefix = "") => Object.entries(value).flatMap(([key, child]) => {
  const path = prefix ? `${prefix}.${key}` : key;
  return child && typeof child === "object" && !Array.isArray(child)
    ? flattenKeys(child, path)
    : [path];
});

test("les fichiers FR et EN conservent exactement la même structure i18n", async () => {
  const fr = JSON.parse(await read("../messages/fr.json"));
  const en = JSON.parse(await read("../messages/en.json"));
  assert.deepEqual(flattenKeys(fr).sort(), flattenKeys(en).sort());
});

test("le positionnement ne présente pas Mathieu comme diplômé", async () => {
  const fr = JSON.parse(await read("../messages/fr.json"));
  const en = JSON.parse(await read("../messages/en.json"));
  assert.equal(fr.hero.role, "Élève-ingénieur en Géoinformation · GeoAI & Data Spatiale");
  assert.match(en.hero.role, /Engineering Student/);
  assert.match(fr.hero.availability_detail, /février 2027/);
  assert.match(en.hero.availability_detail, /February 2027/);
  assert.doesNotMatch(fr.about.bio, /stage PFA/i);
});

test("Water Credit AI distingue l'application Flutter de la piste Sentinel-2/NDVI/ML", async () => {
  const fr = JSON.parse(await read("../messages/fr.json"));
  const en = JSON.parse(await read("../messages/en.json"));
  assert.match(fr.about.bio, /application Flutter/);
  assert.match(fr.about.bio, /n'a pas été implémentée/);
  assert.match(en.about.bio, /Flutter application/);
  assert.match(en.about.bio, /was not implemented/);
  const catalog = await read("../src/lib/skill-catalog.ts");
  assert.match(catalog, /name: "Flutter", level: 1, projectSlugs: \[WATER_CREDIT_SLUG\]/);
  assert.equal((catalog.match(/projectSlugs:/g) ?? []).length, 1, "seul Flutter doit être relié à Water Credit AI");
});

test("les catégories de projets demandées sont disponibles dans le back-office", async () => {
  const form = await read("../src/components/admin/projects/ProjectForm.tsx");
  assert.match(form, /SIG & Plugins QGIS/);
  assert.match(form, /Data & IA/);
  assert.match(form, /Télédétection/);
});

test("les cours courts sont repliés et les certificats groupés par programme", async () => {
  const component = await read("../src/components/sections/Certifications.tsx");
  assert.match(component, /geospatial intelligence and geoai/);
  assert.match(component, /explore lidar in 3d/);
  assert.match(component, /hadoop 101/);
  assert.match(component, /getProgram/);
  assert.match(component, /Preparing for Google Cloud Certification/);
});

test("le CV s'ouvre en aperçu modal, avec nouvel onglet et téléchargement facultatif", async () => {
  const banner = await read("../src/components/sections/AvailabilityBanner.tsx");
  const preview = await read("../src/components/sections/CvPreviewButton.tsx");
  const route = await read("../src/app/cv/[locale]/route.ts");
  const hero = await read("../src/components/sections/Hero.tsx");
  const about = await read("../src/app/[locale]/about/page.tsx");
  const proxy = await read("../src/proxy.ts");
  const fr = JSON.parse(await read("../messages/fr.json"));
  const en = JSON.parse(await read("../messages/en.json"));

  assert.ok(!banner.includes("cta_cv"));
  assert.ok(!banner.includes("cta_contact"));
  assert.ok(!banner.includes("/cv/"));
  assert.ok(preview.includes("<iframe"));
  assert.ok(preview.includes("createPortal"));
  assert.ok(preview.includes("cvUrl ="));
  assert.ok(preview.includes("download=1"));
  assert.ok(preview.includes('target="_blank"'));
  assert.ok(route.includes("cloudinary.api.resource"));
  assert.ok(proxy.includes('pathname.startsWith("/cv/")'));
  assert.ok(proxy.includes("return NextResponse.next()"));
  assert.ok(route.includes("Content-Disposition"));
  assert.ok(route.includes('shouldDownload ? "attachment" : "inline"'));
  assert.ok(route.includes('"public", "documents"'));
  assert.ok(hero.includes("<AvailabilityBanner />"));
  assert.ok(hero.includes("<CvPreviewButton locale={locale} />"));
  assert.ok(hero.indexOf("<AvailabilityBanner") < hero.indexOf("<CvPreviewButton"));
  assert.ok(!about.includes("AvailabilityBanner"));
  assert.equal(fr.hero.cta_cv, "Voir mon CV");
  assert.equal(en.hero.cta_cv, "View my CV");

  const cvFr = await readFile(new URL("../public/documents/cv-fr.pdf", import.meta.url));
  const cvEn = await readFile(new URL("../public/documents/cv-en.pdf", import.meta.url));
  assert.equal(cvFr.subarray(0, 5).toString(), "%PDF-");
  assert.equal(cvEn.subarray(0, 5).toString(), "%PDF-");
});

test("les notifications du formulaire de contact utilisent la nouvelle adresse", async () => {
  const route = await read("../src/app/api/contact/route.ts");
  assert.match(route, /to: "soulimathieu65@gmail\.com"/);
});

test("les compétences au niveau 1 affichent visiblement la mention Notions", async () => {
  const row = await read("../src/components/skills/TechnologyRow.tsx");
  const signal = await read("../src/components/skills/SignalLevel.tsx");
  assert.match(row, /locale === "fr" \? "Notions" : "Basic familiarity"/);
  assert.match(signal, /locale === "fr" \? "Notions" : "Basic familiarity"/);
});
