import { z } from "zod";

const optionalHttpUrl = z.string().trim().max(2048, "Le lien est trop long.").refine((value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}, "Saisis une adresse HTTP ou HTTPS valide.");

export const projectFieldsSchema = z.object({
  slug: z.string().trim().min(1, "Le slug est obligatoire.").max(191).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Utilise des lettres minuscules, chiffres et tirets."),
  titleFr: z.string().trim().min(1, "Le titre français est obligatoire.").max(191),
  titleEn: z.string().trim().min(1, "Le titre anglais est obligatoire.").max(191),
  categoryFr: z.string().trim().min(1).max(191),
  categoryEn: z.string().trim().min(1).max(191),
  descriptionFr: z.string().trim().min(1, "La description française est obligatoire.").max(12000),
  descriptionEn: z.string().trim().min(1, "La description anglaise est obligatoire.").max(12000),
  demoUrl: optionalHttpUrl,
  codeUrl: optionalHttpUrl,
  featured: z.boolean(),
  technologyIds: z.array(z.number().int().positive()).max(100).refine((ids) => new Set(ids).size === ids.length, "Technologies en double."),
});

export type ProjectActionResult =
  | { success: true }
  | { success: false; code?: "UNAUTHENTICATED" | "DUPLICATE_SLUG" | "UPLOAD_ERROR" | "NOT_FOUND"; formError?: string; fieldErrors?: Record<string, string> };

export function getProjectFieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "");
    if (field && !result[field]) result[field] = issue.message;
  }
  return result;
}
