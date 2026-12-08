import { PrismaClient } from "@prisma/client";
import { recommendedSkillCatalog, WATER_CREDIT_SLUG } from "../src/lib/skill-catalog";

const prisma = new PrismaClient();

async function main() {
  // Les associations précédentes de Water Credit AI attribuaient au prototype
  // des outils Sentinel-2/NDVI/ML qui n'ont été évoqués que dans le pitch.
  // On vide uniquement ses associations de technologies avant de relier Flutter.
  const waterProject = await prisma.project.findUnique({
    where: { slug: WATER_CREDIT_SLUG },
    select: { slug: true },
  });
  if (waterProject) {
    await prisma.project.update({
      where: { slug: WATER_CREDIT_SLUG },
      data: { technologies: { set: [] } },
    });
  }

  await prisma.technology.updateMany({
    where: {
      name: {
        in: ["Google Earth Engine", "Leaflet / Mapbox GL", "Kafka", "Matlab", "Java", "Linux"],
      },
    },
    data: { level: 1 },
  });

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
      const savedTechnology = await prisma.technology.upsert({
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

      if (technology.projectSlugs?.length) {
        const projects = await prisma.project.findMany({
          where: { slug: { in: technology.projectSlugs } },
          select: { id: true },
        });
        if (projects.length) {
          await prisma.technology.update({
            where: { id: savedTechnology.id },
            data: { projects: { connect: projects.map((project) => ({ id: project.id })) } },
          });
        }
      }
    }

    console.log(`Bloc « ${block.titleFr} » synchronisé.`);
  }

  console.log("Catalogue de compétences appliqué sans suppression de données.");
}

main()
  .catch((error) => {
    console.error("Erreur pendant le seed des compétences :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
