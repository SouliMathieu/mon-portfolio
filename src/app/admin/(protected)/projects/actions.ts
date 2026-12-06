"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { cloudinary } from "@/lib/cloudinary";
import { issueUploads, resolveUploads } from "@/lib/project-uploads";
import { MAX_IMAGES, type UploadTicket } from "@/lib/project-upload-ticket";
import { prisma } from "@/lib/prisma";
import { getProjectFieldErrors, projectFieldsSchema, type ProjectActionResult } from "@/lib/validations/project";



function text(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === "string" ? value : "";
}

function parseFields(data: FormData) {
  return projectFieldsSchema.safeParse({
    slug: text(data, "slug"),
    titleFr: text(data, "titleFr"),
    titleEn: text(data, "titleEn"),
    categoryFr: text(data, "categoryFr"),
    categoryEn: text(data, "categoryEn"),
    descriptionFr: text(data, "descriptionFr"),
    descriptionEn: text(data, "descriptionEn"),
    demoUrl: text(data, "demoUrl"),
    codeUrl: text(data, "codeUrl"),
    featured: ["on", "true"].includes(text(data, "featured")),
    technologyIds: data.getAll("technologyIds").map((value) => typeof value === "string" ? Number(value) : NaN),
  });
}

// Le navigateur ne transmet plus de fichiers à Hostinger.
function decodePayload(payload: string): FormData {
  if (typeof payload !== "string" || payload.length > 200000) throw new Error("Requête invalide.");
  const entries: unknown = JSON.parse(payload);
  if (!Array.isArray(entries) || entries.length > 150) throw new Error("Requête invalide.");
  const data = new FormData();
  for (const entry of entries) {
    if (!Array.isArray(entry) || entry.length !== 2 || typeof entry[0] !== "string" || typeof entry[1] !== "string" ||
        entry[0] === "images") throw new Error("Requête invalide.");
    data.append(entry[0], entry[1]);
  }
  return data;
}

function readTickets(data: FormData): UploadTicket[] {
  const entries: unknown = JSON.parse(text(data, "uploadTickets") || "[]");
  if (!Array.isArray(entries) || entries.length > MAX_IMAGES || entries.some(entry => !entry || typeof entry !== "object")) throw new Error("Références d'images invalides.");
  return entries as UploadTicket[];
}

export async function prepareProjectUploads(slug: string, count: number) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { success: false as const, error: "Session expirée. Reconnecte-toi." };
    return { success: true as const, uploads: issueUploads(session.user.email, slug, count) };
  } catch {
    return { success: false as const, error: "Impossible d'autoriser le téléversement Cloudinary. Vérifie la configuration et le slug." };
  }
}

function prismaCode(error: unknown): string | undefined {
  return error instanceof Prisma.PrismaClientKnownRequestError ? error.code : undefined;
}

function failure(error: unknown): ProjectActionResult {
  const code = prismaCode(error);
  console.error("[admin.projects]", { code, name: error instanceof Error ? error.name : "UnknownError" });
  if (code === "P2002") return { success: false, code: "DUPLICATE_SLUG", fieldErrors: { slug: "Ce slug est déjà utilisé. Choisis-en un autre." } };
  if (code === "P2003") return { success: false, fieldErrors: { technologyIds: "Une technologie sélectionnée n'existe plus. Actualise la page." } };
  if (code === "P2025") return { success: false, code: "NOT_FOUND", formError: "Le projet demandé n'existe plus. Actualise la page." };
  if (code === "P2000") return { success: false, formError: "Un lien ou un champ dépasse la longueur autorisée." };
  if (["P1001", "P1002", "P1017"].includes(code ?? "")) return { success: false, formError: "La base de données ne répond pas. Réessaie dans quelques instants." };
  return { success: false, formError: "L'enregistrement a échoué. Les détails techniques ont été consignés côté serveur." };
}

async function isAdmin(): Promise<boolean> {
  const session = await auth();
  return Boolean(session?.user?.email);
}

async function validTechnologies(ids: number[]): Promise<boolean> {
  return ids.length === 0 || (await prisma.technology.count({ where: { id: { in: ids } } })) === ids.length;
}

function publicIdFromUrl(url: string): string | null {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match?.[1] ?? null;
}

async function deleteCloudinaryUrl(url: string) {
  const publicId = publicIdFromUrl(url);
  if (publicId) await cloudinary.uploader.destroy(publicId, { resource_type: "image" }).catch(() => undefined);
}

function revalidateProjects(id?: number) {
  revalidatePath("/admin/projects");
  revalidatePath("/fr/projects");
  revalidatePath("/en/projects");
  if (id) revalidatePath("/admin/projects/" + id + "/edit");
}

export async function createProject(payload: string): Promise<ProjectActionResult> {
  try {
    if (!(await isAdmin())) return { success: false, code: "UNAUTHENTICATED", formError: "Ta session a expiré. Connecte-toi à nouveau." };
    const data = decodePayload(payload);
    const parsed = parseFields(data);
    if (!parsed.success) return { success: false, fieldErrors: getProjectFieldErrors(parsed.error), formError: "Corrige les champs signalés." };
    const fields = parsed.data;
    const tickets = readTickets(data);
    if (!(await validTechnologies(fields.technologyIds))) return { success: false, fieldErrors: { technologyIds: "Une technologie sélectionnée n'existe plus. Actualise la page." } };
    if (await prisma.project.findUnique({ where: { slug: fields.slug }, select: { id: true } })) return { success: false, code: "DUPLICATE_SLUG", fieldErrors: { slug: "Ce slug est déjà utilisé. Choisis-en un autre." } };

    let uploaded: Awaited<ReturnType<typeof resolveUploads>> = [];
    try {
      const session = await auth();
      if (!session?.user?.email) return { success: false, code: "UNAUTHENTICATED" };
      uploaded = await resolveUploads(tickets, session.user.email, fields.slug, 0);
    } catch (error) {
      console.error("[admin.projects.create_upload]", { name: error instanceof Error ? error.name : "UnknownError" });
      return { success: false, code: "UPLOAD_ERROR", formError: "Cloudinary : impossible de vérifier une image téléversée. Vérifie les formats, les tailles et réessaie." };
    }

    try {
      await prisma.project.create({
        data: {
          slug: fields.slug, titleFr: fields.titleFr, titleEn: fields.titleEn,
          categoryFr: fields.categoryFr, categoryEn: fields.categoryEn,
          descriptionFr: fields.descriptionFr, descriptionEn: fields.descriptionEn,
          demoUrl: fields.demoUrl || null, codeUrl: fields.codeUrl || null, featured: fields.featured,
          technologies: { connect: fields.technologyIds.map((id) => ({ id })) },
          ...(uploaded.length ? { images: { createMany: { data: uploaded.map(({ url, order }) => ({ url, order })) } } } : {}),
        },
      });
    } catch (error) {
      // Conserver les fichiers vérifiés pour permettre une nouvelle tentative.
      return failure(error);
    }
    revalidateProjects();
    return { success: true };
  } catch (error) {
    return failure(error);
  }
}

function parseIdList(data: FormData, key: string): number[] | null {
  const values = data.getAll(key);
  const ids = values.map((value) => typeof value === "string" ? Number(value) : NaN);
  return ids.every((id) => Number.isSafeInteger(id) && id > 0) && new Set(ids).size === ids.length ? ids : null;
}

function parseImageOrder(data: FormData): number[] | null {
  try {
    const ids: unknown = JSON.parse(text(data, "imageOrderIds") || "[]");
    return Array.isArray(ids) && ids.every((id) => Number.isSafeInteger(id) && id > 0) && new Set(ids).size === ids.length ? ids as number[] : null;
  } catch {
    return null;
  }
}

export async function updateProject(id: number, payload: string): Promise<ProjectActionResult> {
  let uploaded: Awaited<ReturnType<typeof resolveUploads>> = [];
  try {
    if (!(await isAdmin())) return { success: false, code: "UNAUTHENTICATED", formError: "Ta session a expiré. Connecte-toi à nouveau." };
    if (!Number.isSafeInteger(id) || id <= 0) return { success: false, code: "NOT_FOUND", formError: "Identifiant de projet invalide." };
    const data = decodePayload(payload);
    const parsed = parseFields(data);
    if (!parsed.success) return { success: false, fieldErrors: getProjectFieldErrors(parsed.error), formError: "Corrige les champs signalés." };
    const fields = parsed.data;
    const deleteIds = parseIdList(data, "deleteImageIds");
    const orderIds = parseImageOrder(data);
    if (!deleteIds || !orderIds) return { success: false, fieldErrors: { images: "La liste des images est invalide. Actualise la page." } };
    const tickets = readTickets(data);
    const project = await prisma.project.findUnique({ where: { id }, include: { images: true } });
    if (!project) return { success: false, code: "NOT_FOUND", formError: "Le projet demandé n'existe plus." };
    const currentIds = new Set(project.images.map((image) => image.id));
    const deleted = new Set(deleteIds);
    const retainedIds = project.images.filter((image) => !deleted.has(image.id)).map((image) => image.id);
    if (!deleteIds.every((imageId) => currentIds.has(imageId)) || orderIds.length !== retainedIds.length || orderIds.some((imageId) => !currentIds.has(imageId) || deleted.has(imageId)) || retainedIds.some((imageId) => !orderIds.includes(imageId))) return { success: false, fieldErrors: { images: "La liste des images a changé. Actualise la page et réessaie." } };
    if (orderIds.length + tickets.length > MAX_IMAGES) return { success: false, fieldErrors: { images: "Un projet peut contenir au maximum 8 images." } };
    if (!(await validTechnologies(fields.technologyIds))) return { success: false, fieldErrors: { technologyIds: "Une technologie sélectionnée n'existe plus." } };
    const duplicate = await prisma.project.findUnique({ where: { slug: fields.slug }, select: { id: true } });
    if (duplicate && duplicate.id !== id) return { success: false, code: "DUPLICATE_SLUG", fieldErrors: { slug: "Ce slug est déjà utilisé. Choisis-en un autre." } };

    try {
      const session = await auth();
      if (!session?.user?.email) return { success: false, code: "UNAUTHENTICATED" };
      uploaded = await resolveUploads(tickets, session.user.email, fields.slug, orderIds.length);
    } catch (error) {
      console.error("[admin.projects.update_upload]", { name: error instanceof Error ? error.name : "UnknownError" });
      return { success: false, code: "UPLOAD_ERROR", formError: "Cloudinary : impossible de vérifier une image téléversée. Vérifie les formats, les tailles et réessaie." };
    }

    await prisma.$transaction(async (tx) => {
      await tx.project.update({
        where: { id },
        data: {
          slug: fields.slug, titleFr: fields.titleFr, titleEn: fields.titleEn,
          categoryFr: fields.categoryFr, categoryEn: fields.categoryEn,
          descriptionFr: fields.descriptionFr, descriptionEn: fields.descriptionEn,
          demoUrl: fields.demoUrl || null, codeUrl: fields.codeUrl || null, featured: fields.featured,
          technologies: { set: fields.technologyIds.map((technologyId) => ({ id: technologyId })) },
        },
      });
      for (let index = 0; index < orderIds.length; index++) {
        await tx.projectImage.updateMany({ where: { id: orderIds[index], projectId: id }, data: { order: index } });
      }
      if (deleteIds.length) await tx.projectImage.deleteMany({ where: { id: { in: deleteIds }, projectId: id } });
      if (uploaded.length) await tx.projectImage.createMany({ data: uploaded.map(({ url, order }) => ({ projectId: id, url, order })) });
    });
    await Promise.all(project.images.filter((image) => deleted.has(image.id)).map((image) => deleteCloudinaryUrl(image.url)));
    revalidateProjects(id);
    return { success: true };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteProject(id: number, _slug: string): Promise<void> {
  try {
    if (!(await isAdmin())) return;
    const project = await prisma.project.findUnique({ where: { id }, include: { images: true } });
    if (!project) return;
    await prisma.project.delete({ where: { id } });
    await Promise.all(project.images.map((image) => deleteCloudinaryUrl(image.url)));
    revalidateProjects();
  } catch (error) {
    failure(error);
    throw new Error("La suppression du projet a échoué.");
  }
}
