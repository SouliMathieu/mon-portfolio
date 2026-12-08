import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("le sitemap dynamique liste les pages publiques FR/EN et les projets", async () => {
  const source = await read("../src/app/sitemap.ts");
  for (const route of ["about", "skills", "projects", "contact", "legal"]) {
    assert.ok(source.includes('path: "/' + route + '"'));
  }
  assert.match(source, /prisma\.project\.findMany/);
  assert.match(source, /alternates: \{ languages:/);
  assert.match(source, /force-dynamic/);
  assert.match(source, /absoluteUrl\("\/cv\/fr"\)/);
});

test("robots.txt déclare le sitemap, les Content Signals et protège les routes privées", async () => {
  const robots = await read("../public/robots.txt");
  assert.match(robots, /Sitemap: https:\/\/mathieusouli\.com\/sitemap\.xml/);
  assert.match(robots, /Content-Signal: search=yes, ai-input=yes, ai-train=no/);
  assert.match(robots, /Disallow: \/admin/);
  assert.match(robots, /Disallow: \/api\//);
  assert.doesNotMatch(robots, /Disallow: \/_next\//);
});

test("llms.txt respecte une structure Markdown et ne confond pas prototype et production", async () => {
  const llms = await read("../public/llms.txt");
  assert.match(llms, /^# Mathieu Souli/m);
  assert.match(llms, /^> /m);
  assert.match(llms, /^## Pages principales/m);
  assert.match(llms, /https:\/\/mathieusouli\.com\/sitemap\.xml/);
  assert.match(llms, /pas des fonctionnalités implémentées/);
  assert.match(llms, /pas été validé en production/);
});

test("les outils WebMCP exposent uniquement des opérations publiques en lecture seule", async () => {
  const tools = await read("../src/components/seo/WebMcpTools.tsx");
  assert.match(tools, /document\.modelContext/);
  assert.match(tools, /portfolio_get_profile/);
  assert.match(tools, /portfolio_search_projects/);
  assert.match(tools, /portfolio_get_project/);
  assert.match(tools, /portfolio_get_contact/);
  assert.match(tools, /registerTool\(tool, \{ signal: controller\.signal \}\)/);
  assert.doesNotMatch(tools, /portfolio_create|portfolio_update|portfolio_delete|signIn|admin/i);
});

test("la négociation Accept: text/markdown fournit le contenu public sans exposer le back-office", async () => {
  const proxy = await read("../src/proxy.ts");
  const markdown = await read("../src/app/api/agent/markdown/route.ts");
  assert.match(proxy, /text\/markdown/);
  assert.match(proxy, /NextResponse\.rewrite/);
  assert.match(markdown, /text\/markdown; charset=utf-8/);
  assert.match(markdown, /Vary/);
  assert.match(markdown, /about|skills|projects|contact|legal/);
  assert.match(markdown, /Projet introuvable/);
});

test("les métadonnées et les données structurées utilisent le domaine canonique", async () => {
  const site = await read("../src/lib/site.ts");
  const root = await read("../src/app/layout.tsx");
  const about = await read("../src/app/[locale]/about/page.tsx");
  const detail = await read("../src/app/[locale]/projects/[slug]/page.tsx");
  assert.match(site, /https:\/\/mathieusouli\.com/);
  assert.match(root, /metadataBase/);
  assert.match(about, /ProfilePage/);
  assert.match(about, /sameAs/);
  assert.match(detail, /CreativeWork/);
});

test("les pages Contact et Mentions légales sont présentes et reliées", async () => {
  const header = await read("../src/components/nav/Header.tsx");
  const footer = await read("../src/components/nav/Footer.tsx");
  const contact = await read("../src/app/[locale]/contact/page.tsx");
  const legal = await read("../src/app/[locale]/legal/page.tsx");
  assert.match(header, /contact/);
  assert.match(footer, /\/contact/);
  assert.match(footer, /\/legal/);
  assert.match(contact, /ContactPage/);
  assert.match(legal, /privacy|confidentialité/i);
});
