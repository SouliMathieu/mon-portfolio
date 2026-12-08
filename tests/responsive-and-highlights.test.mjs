import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const read = (path) => readFile(new URL(path, import.meta.url), "utf8");

test("les highlights défilent toutes les cinq secondes avec commandes manuelles", async () => {
  const carousel = await read("../src/components/sections/HighlightsCarousel.tsx");
  const about = await read("../src/app/[locale]/about/page.tsx");

  assert.match(carousel, /}, 5000\);/);
  assert.match(carousel, /useReducedMotion/);
  assert.match(carousel, /onMouseEnter/);
  assert.match(carousel, /onMouseLeave/);
  assert.match(carousel, /onFocusCapture/);
  assert.match(carousel, /visibilitychange/);
  assert.match(carousel, /aria-roledescription="carousel"/);
  assert.match(carousel, /aria-pressed/);
  assert.match(about, /<HighlightsCarousel highlights=\{highlights\} locale=\{locale\} \/>/);
});

test("les pages publiques utilisent des espacements adaptatifs", async () => {
  const home = await read("../src/components/sections/Hero.tsx");
  const about = await read("../src/app/[locale]/about/page.tsx");
  const projects = await read("../src/app/[locale]/projects/page.tsx");
  const detail = await read("../src/app/[locale]/projects/[slug]/page.tsx");
  const skills = await read("../src/app/[locale]/skills/page.tsx");
  const css = await read("../src/app/globals.css");

  for (const source of [home, about, projects, detail, skills]) {
    assert.match(source, /px-4/);
    assert.match(source, /sm:px-/);
  }
  assert.match(home, /text-4xl[^"]*sm:text-5xl/);
  assert.match(projects, /text-3xl[^"]*sm:text-4xl/);
  assert.match(css, /overflow-x: clip/);
  assert.match(css, /@media \(max-width: 767px\)/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test("les formulaires et la navigation du backoffice s'adaptent aux écrans étroits", async () => {
  const projectForm = await read("../src/components/admin/projects/ProjectForm.tsx");
  const aboutForm = await read("../src/components/admin/about/AboutForm.tsx");
  const sidebar = await read("../src/components/admin/Sidebar.tsx");
  const layout = await read("../src/app/admin/(protected)/layout.tsx");
  const projectList = await read("../src/app/admin/(protected)/projects/page.tsx");

  assert.match(projectForm, /grid-cols-1 gap-4 sm:grid-cols-2/);
  assert.match(aboutForm, /grid-cols-1 gap-4 sm:grid-cols-2/);
  assert.match(sidebar, /md:hidden/);
  assert.match(sidebar, /aria-controls="admin-mobile-navigation"/);
  assert.match(layout, /flex-col bg-\[#1B2838\] md:flex-row/);
  assert.match(projectList, /overflow-x-auto/);
  assert.match(projectList, /min-w-\[720px\]/);
});
