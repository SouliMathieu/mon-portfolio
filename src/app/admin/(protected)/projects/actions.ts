"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { cloudinary, uploadBuffer } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { getProjectFieldErrors, projectFieldsSchema, type ProjectActionResult } from "@/lib/validations/project";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_TOTAL_SIZE = 20 * 1024 * 1024;
const MAX_IMAGES = 8;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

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

function detectImageType(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return "image/jpeg";
  if (bytes.length >= 8 && bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) return "image/png";
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "image/webp";
  return null;
}

async function getFiles(data: FormData): Promise<{ files: File[]; error?: string }> {
  const entries = data.getAll("images");
  if (entries.some((entry) => typeof entry === "string" && entry.length > 0)) return { files: [], error: "Le champ image contient une valeur invalide." };
  const files = entries.filter((entry): entry is File => typeof entry !== "string" && entry.size > 0);
  if (files.length > MAX_IMAGES) return { files: [], error: "Un projet peut contenir au maximum 8 images." };
  let total = 0;
  for (const file of files) {
    if (file.size > MAX_IMAGE_SIZE) return { files: [], error: file.name + " dépasse la limite de 5 Mo." };
    if (!ALLOWED_TYPES.includes(file.type)) return { files: [], error: "Format non autorisé : " + file.name + ". Utilise JPG, PNG ou WebP." };
    total += file.size;
    const type = detectImageType(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
    if (type !== file.type) return { files: [], error: "Le contenu de " + file.name + " ne correspond pas à son format déclaré." };
  }
  if (total > MAX_TOTAL_SIZE) return { files: [], error: "La taille totale des images dépasse 20 Mo." };
  return { files };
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

async function uploadImages(files: File[], slug: string, startOrder: number) {
  const uploaded: { url: string; publicId: string; order: number }[] = [];
  try {
    for (let index = 0; index < files.length; index++) {
      const result = await uploadBuffer(Buffer.from(await files[index].arrayBuffer()), {
        folder: "portfolio/projects/" + slug,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      });
      uploaded.push({ url: result.secure_url, publicId: result.public_id, order: startOrder + index });
    }
    return uploaded;
  } catch (error) {
    await Promise.all(uploaded.map((image) => cloudinary.uploader.destroy(image.publicId, { resource_type: "image" }).catch(() => undefined)));
    throw error;
  }
}

async function cleanupUploaded(images: { publicId: string }[]) {
  await Promise.all(images.map((image) => cloudinary.uploader.destroy(image.publicId, { resource_type: "image" }).catch((error) => {
    console.error("[admin.projects.cloudinary_cleanup]", { name: error instanceof Error ? error.name : "UnknownError" });
  })));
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

export async function createProject(data: FormData): Promise<ProjectActionResult> {
  try {
    if (!(await isAdmin())) return { success: false, code: "UNAUTHENTICATED", formError: "Ta session a expiré. Connecte-toi à nouveau." };
    const parsed = parseFields(data);
    if (!parsed.success) return { success: false, fieldErrors: getProjectFieldErrors(parsed.error), formError: "Corrige les champs signalés." };
    const fields = parsed.data;
    const { files, error: imageError } = await getFiles(data);
    if (imageError) return { success: false, fieldErrors: { images: imageError } };
    if (!(await validTechnologies(fields.technologyIds))) return { success: false, fieldErrors: { technologyIds: "Une technologie sélectionnée n'existe plus. Actualise la page." } };
    if (await prisma.project.findUnique({ where: { slug: fields.slug }, select: { id: true } })) return { success: false, code: "DUPLICATE_SLUG", fieldErrors: { slug: "Ce slug est déjà utilisé. Choisis-en un autre." } };

    let uploaded: Awaited<ReturnType<typeof uploadImages>> = [];
    try {
      uploaded = await uploadImages(files, fields.slug, 0);
    } catch (error) {
      console.error("[admin.projects.create_upload]", { name: error instanceof Error ? error.name : "UnknownError" });
      return { success: false, code: "UPLOAD_ERROR", formError: "Le téléversement d'une image a échoué. Vérifie les formats et les tailles." };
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
      await cleanupUploaded(uploaded);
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

export async function updateProject(id: number, data: FormData): Promise<ProjectActionResult> {
  let uploaded: Awaited<ReturnType<typeof uploadImages>> = [];
  try {
    if (!(await isAdmin())) return { success: false, code: "UNAUTHENTICATED", formError: "Ta session a expiré. Connecte-toi à nouveau." };
    if (!Number.isSafeInteger(id) || id <= 0) return { success: false, code: "NOT_FOUND", formError: "Identifiant de projet invalide." };
    const parsed = parseFields(data);
    if (!parsed.success) return { success: false, fieldErrors: getProjectFieldErrors(parsed.error), formError: "Corrige les champs signalés." };
    const fields = parsed.data;
    const deleteIds = parseIdList(data, "deleteImageIds");
    const orderIds = parseImageOrder(data);
    if (!deleteIds || !orderIds) return { success: false, fieldErrors: { images: "La liste des images est invalide. Actualise la page." } };
    const { files, error: imageError } = await getFiles(data);
    if (imageError) return { success: false, fieldErrors: { images: imageError } };
    const project = await prisma.project.findUnique({ where: { id }, include: { images: true } });
    if (!project) return { success: false, code: "NOT_FOUND", formError: "Le projet demandé n'existe plus." };
    const currentIds = new Set(project.images.map((image) => image.id));
    const deleted = new Set(deleteIds);
    const retainedIds = project.images.filter((image) => !deleted.has(image.id)).map((image) => image.id);
    if (!deleteIds.every((imageId) => currentIds.has(imageId)) || orderIds.length !== retainedIds.length || orderIds.some((imageId) => !currentIds.has(imageId) || deleted.has(imageId)) || retainedIds.some((imageId) => !orderIds.includes(imageId))) return { success: false, fieldErrors: { images: "La liste des images a changé. Actualise la page et réessaie." } };
    if (orderIds.length + files.length > MAX_IMAGES) return { success: false, fieldErrors: { images: "Un projet peut contenir au maximum 8 images." } };
    if (!(await validTechnologies(fields.technologyIds))) return { success: false, fieldErrors: { technologyIds: "Une technologie sélectionnée n'existe plus." } };
    const duplicate = await prisma.project.findUnique({ where: { slug: fields.slug }, select: { id: true } });
    if (duplicate && duplicate.id !== id) return { success: false, code: "DUPLICATE_SLUG", fieldErrors: { slug: "Ce slug est déjà utilisé. Choisis-en un autre." } };

    try {
      uploaded = await uploadImages(files, fields.slug, orderIds.length);
    } catch (error) {
      console.error("[admin.projects.update_upload]", { name: error instanceof Error ? error.name : "UnknownError" });
      return { success: false, code: "UPLOAD_ERROR", formError: "Le téléversement d'une image a échoué. Vérifie les formats et les tailles." };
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
    await cleanupUploaded(uploaded);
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
    try {
      await cloudinary.api.delete_resources_by_prefix("portfolio/projects/" + project.slug, { resource_type: "image" });
    } catch (error) {
      console.error("[admin.projects.delete_cloudinary]", { name: error instanceof Error ? error.name : "UnknownError" });
    }
    revalidateProjects();
  } catch (error) {
    failure(error);
    throw new Error("La suppression du projet a échoué.");
  }
}
