"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { recommendedSkillCatalog, WATER_CREDIT_SLUG } from "@/lib/skill-catalog";
import { revalidatePath } from "next/cache";

function isUniqueConstraintError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2002"
  );
}

function revalidateSkillsPaths() {
  revalidatePath("/admin/skills");
  revalidatePath("/fr/skills");
  revalidatePath("/en/skills");
}

export async function createSkillBlock(formData: FormData) {
  const slug = (formData.get("slug") as string)?.trim();
  const titleFr = (formData.get("titleFr") as string)?.trim();
  const titleEn = (formData.get("titleEn") as string)?.trim();
  const descriptionFr = (formData.get("descriptionFr") as string) ?? "";
  const descriptionEn = (formData.get("descriptionEn") as string) ?? "";

  if (!slug || !titleFr || !titleEn) {
    throw new Error("Slug, titre FR et titre EN sont requis.");
  }

  const last = await prisma.skillBlock.findFirst({
    orderBy: { order: "desc" },
    select: { order: true },
  });
  const nextOrder = (last?.order ?? 0) + 1;

  try {
    await prisma.skillBlock.create({
      data: {
        slug,
        titleFr,
        titleEn,
        descriptionFr,
        descriptionEn,
        order: nextOrder,
      },
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      throw new Error("Un bloc avec ce slug existe déjà.");
    }
    throw err;
  }

  revalidateSkillsPaths();
}

export async function deleteSkillBlock(id: number) {
  // onDelete: Cascade sur Technology.skillBlock supprime automatiquement
  // les technologies rattachées, pas besoin de les supprimer à la main.
  await prisma.skillBlock.delete({ where: { id } });
  revalidateSkillsPaths();
}

export async function updateSkillBlock(id: number, formData: FormData) {
  const titleFr = (formData.get("titleFr") as string)?.trim();
  const titleEn = (formData.get("titleEn") as string)?.trim();
  const descriptionFr = formData.get("descriptionFr") as string;
  const descriptionEn = formData.get("descriptionEn") as string;

  await prisma.skillBlock.update({
    where: { id },
    data: { titleFr, titleEn, descriptionFr, descriptionEn },
  });

  revalidateSkillsPaths();
}

export async function createTechnology(
  skillBlockId: number,
  formData: FormData
) {
  const name = (formData.get("name") as string)?.trim();
  const level = Number(formData.get("level"));

  if (!name) {
    throw new Error("Le nom est requis.");
  }

  try {
    await prisma.technology.create({
      data: { name, level, skillBlockId },
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      throw new Error("Cette technologie existe déjà dans ce bloc.");
    }
    throw err;
  }

  revalidateSkillsPaths();
}

export async function updateTechnology(id: number, formData: FormData) {
  const name = (formData.get("name") as string)?.trim();
  const level = Number(formData.get("level"));

  if (!name) {
    throw new Error("Le nom est requis.");
  }

  try {
    await prisma.technology.update({
      where: { id },
      data: { name, level },
    });
  } catch (err) {
    if (isUniqueConstraintError(err)) {
      throw new Error("Cette technologie existe déjà dans ce bloc.");
    }
    throw err;
  }

  revalidateSkillsPaths();
}

export async function deleteTechnology(id: number) {
  await prisma.technology.delete({ where: { id } });
  revalidateSkillsPaths();
}
/**
 * Ajoute ou met à jour le catalogue proposé sans supprimer les compétences
 * déjà présentes. Les niveaux 1 sont affichés comme « Notions ».
 */
export async function applyRecommendedSkillCatalog() {
  const session = await auth();
  const email = session?.user?.email?.trim().toLowerCase();
  if (!email) throw new Error("Une session administrateur est nécessaire.");

  const admin = await prisma.admin.findUnique({
    where: { email },
    select: { id: true },
  });
  if (!admin) throw new Error("Accès administrateur refusé.");

  for (const block of recommendedSkillCatalog) {
    const savedBlock = await prisma.skillBlock.upsert({
      where: { slug: block.slug },
      update: {},
      create: {
        slug: block.slug,
        titleFr: block.titleFr,
        titleEn: block.titleEn,
        descriptionFr: block.descriptionFr,
        descriptionEn: block.descriptionEn,
        order: block.order,
      },
    });

    for (const technology of block.technologies) {
      await prisma.technology.upsert({
        where: {
          name_skillBlockId: {
            name: technology.name,
            skillBlockId: savedBlock.id,
          },
        },
        update: {},
        create: {
          name: technology.name,
          level: technology.level,
          skillBlockId: savedBlock.id,
        },
      });
    }
  }

  // Les technologies sans projet associé et les outils à confirmer restent
  // explicitement au niveau « Notions ». Les autres niveaux déjà saisis sont conservés.
  await prisma.technology.updateMany({
    where: {
      name: {
        in: ["Google Earth Engine", "Leaflet / Mapbox GL", "Kafka", "Matlab", "Java", "Linux"],
      },
    },
    data: { level: 1 },
  });

  // Water Credit AI est une application Flutter. Les associations précédentes
  // avec Sentinel-2, NDVI et Machine Learning décrivaient des pistes du pitch,
  // pas des fonctionnalités implémentées : elles sont donc remplacées.
  const waterProject = await prisma.project.findUnique({
    where: { slug: WATER_CREDIT_SLUG },
    select: { slug: true },
  });
  const mobileBlock = await prisma.skillBlock.findUnique({
    where: { slug: "mobile-development" },
    select: { id: true },
  });
  if (waterProject && mobileBlock) {
    const flutter = await prisma.technology.findUnique({
      where: {
        name_skillBlockId: {
          name: "Flutter",
          skillBlockId: mobileBlock.id,
        },
      },
      select: { id: true },
    });
    if (flutter) {
      await prisma.project.update({
        where: { slug: WATER_CREDIT_SLUG },
        data: { technologies: { set: [{ id: flutter.id }] } },
      });
    }
  }

  revalidateSkillsPaths();
  return { success: true, message: "Catalogue ajouté. Les niveaux « Notions » peuvent être ajustés dans chaque bloc." };
}
