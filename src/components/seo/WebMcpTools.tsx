"use client";

import { useEffect } from "react";

type ToolInput = Record<string, unknown>;
type ToolExecutionOptions = { signal: AbortSignal };

type WebMcpTool = {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (
    input: ToolInput,
    options: ToolExecutionOptions
  ) => Promise<unknown> | unknown;
};

type WebMcpModelContext = {
  registerTool(
    tool: WebMcpTool,
    options?: { signal?: AbortSignal }
  ): Promise<void>;
};

declare global {
  interface Document {
    modelContext?: WebMcpModelContext;
  }
}

async function readJson(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal,
  });

  if (!response.ok) {
    throw new Error("Le service public du portfolio est temporairement indisponible.");
  }

  return response.json() as Promise<unknown>;
}

export default function WebMcpTools({ locale }: { locale: string }) {
  useEffect(() => {
    // WebMCP est une amélioration progressive : le site reste entièrement
    // utilisable dans les navigateurs qui n'exposent pas encore cette API.
    const modelContext = document.modelContext;
    if (!modelContext) return;

    const controller = new AbortController();
    const defaultLocale = locale === "en" ? "en" : "fr";

    const tools: WebMcpTool[] = [
      {
        name: "portfolio_get_profile",
        title: "Get Mathieu Souli's profile",
        description:
          "Returns public profile facts, professional areas and official profile links for Mathieu Souli.",
        inputSchema: {
          type: "object",
          properties: {},
          additionalProperties: false,
        },
        execute: () => ({
          name: "Mathieu Souli",
          role:
            defaultLocale === "fr"
              ? "Élève-ingénieur en géoinformation"
              : "Geoinformation engineering student",
          graduationExpected: 2027,
          areas: [
            "GIS",
            "Remote sensing",
            "GeoAI",
            "Spatial data analysis",
            "Application development",
          ],
          website: window.location.origin,
          profiles: {
            linkedin: "https://www.linkedin.com/in/mathieu-souli/",
            github: "https://github.com/SouliMathieu",
          },
          publicPages: [
            window.location.origin + "/fr",
            window.location.origin + "/fr/about",
            window.location.origin + "/fr/projects",
            window.location.origin + "/en",
            window.location.origin + "/en/about",
            window.location.origin + "/en/projects",
          ],
        }),
      },
      {
        name: "portfolio_search_projects",
        title: "Search public portfolio projects",
        description:
          "Searches Mathieu Souli's public project catalogue. Returns only published project information; it cannot modify projects.",
        inputSchema: {
          type: "object",
          properties: {
            query: {
              type: "string",
              description: "Optional words to match against project titles and descriptions.",
            },
            locale: {
              type: "string",
              enum: ["fr", "en"],
              description: "Language for returned project text.",
            },
          },
          additionalProperties: false,
        },
        execute: async (input, options) => {
          const selectedLocale = input.locale === "en" ? "en" : input.locale === "fr" ? "fr" : defaultLocale;
          const query = typeof input.query === "string" ? input.query.trim().slice(0, 100) : "";
          const params = new URLSearchParams({ locale: selectedLocale });
          if (query) params.set("q", query);
          return readJson("/api/agent/projects?" + params.toString(), options.signal);
        },
      },
      {
        name: "portfolio_get_project",
        title: "Get a public project",
        description:
          "Returns the public description, technologies and links for one project identified by its slug. This is read-only.",
        inputSchema: {
          type: "object",
          properties: {
            slug: {
              type: "string",
              description: "Exact project slug from the public portfolio.",
            },
            locale: {
              type: "string",
              enum: ["fr", "en"],
              description: "Language for returned project text.",
            },
          },
          required: ["slug"],
          additionalProperties: false,
        },
        execute: async (input, options) => {
          const slug = typeof input.slug === "string" ? input.slug.trim().slice(0, 100) : "";
          if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            throw new Error("Slug de projet invalide.");
          }
          const selectedLocale = input.locale === "en" ? "en" : input.locale === "fr" ? "fr" : defaultLocale;
          return readJson(
            "/api/agent/projects/" + encodeURIComponent(slug) + "?locale=" + selectedLocale,
            options.signal
          );
        },
      },
      {
        name: "portfolio_get_contact",
        title: "Get public contact details",
        description:
          "Returns the professional contact details already published on the portfolio. It does not send messages or perform actions.",
        inputSchema: {
          type: "object",
          properties: {
            locale: {
              type: "string",
              enum: ["fr", "en"],
              description: "Language for the contact page link.",
            },
          },
          additionalProperties: false,
        },
        execute: async (input, options) => {
          const selectedLocale = input.locale === "en" ? "en" : input.locale === "fr" ? "fr" : defaultLocale;
          return readJson("/api/agent/contact?locale=" + selectedLocale, options.signal);
        },
      },
    ];

    // L'AbortSignal de registration retire proprement les outils au démontage.
    void Promise.allSettled(
      tools.map((tool) =>
        modelContext.registerTool(tool, { signal: controller.signal })
      )
    );

    return () => controller.abort();
  }, [locale]);

  return null;
}
