import { randomUUID } from "node:crypto";
import { cloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import { makeTicket, validTicket, MAX_IMAGES, MAX_IMAGE_SIZE, MAX_TOTAL_SIZE, type UploadTicket } from "@/lib/project-upload-ticket";

const FORMATS = ["jpg", "jpeg", "png", "webp"];

function config() {
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  if (!cloud_name || !api_key || !api_secret) throw new Error("Cloudinary non configuré.");
  return { cloud_name, api_key, api_secret };
}

export function issueUploads(email: string, slug: string, count: number) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 191 ||
      !Number.isSafeInteger(count) || count < 1 || count > MAX_IMAGES) throw new Error("Demande de téléversement invalide.");
  const { cloud_name, api_key, api_secret } = config();
  const timestamp = Math.floor(Date.now() / 1000);
  return Array.from({ length: count }, () => {
    const publicId = "portfolio/projects/" + slug + "/" + randomUUID();
    const params = { public_id: publicId, timestamp, overwrite: false, allowed_formats: FORMATS.join(",") };
    return { cloudName: cloud_name, apiKey: api_key, params, signature: cloudinary.utils.api_sign_request(params, api_secret),
      ticket: makeTicket(api_secret, email, slug, publicId, timestamp) };
  });
}

export async function resolveUploads(tickets: UploadTicket[], email: string, slug: string, startOrder: number) {
  if (!tickets.length) return [];
  if (tickets.length + startOrder > MAX_IMAGES) throw new Error("Trop d'images.");
  const { api_secret } = config();
  const now = Math.floor(Date.now() / 1000);
  if (tickets.some(ticket => !validTicket(ticket, api_secret, email, slug, now)) ||
      new Set(tickets.map(ticket => ticket.publicId)).size !== tickets.length) throw new Error("Autorisation de téléversement invalide ou expirée.");
  let total = 0;
  const images: { url: string; publicId: string; order: number }[] = [];
  for (const ticket of tickets) {
    // Les métadonnées viennent de Cloudinary, jamais du navigateur.
    const resource = await cloudinary.api.resource(ticket.publicId, { resource_type: "image", type: "upload" });
    if (resource.public_id !== ticket.publicId || resource.resource_type !== "image" ||
        resource.type !== "upload" || !FORMATS.includes(resource.format) ||
        !Number.isSafeInteger(resource.bytes) || resource.bytes <= 0 || resource.bytes > MAX_IMAGE_SIZE ||
        typeof resource.secure_url !== "string") throw new Error("Image non conforme.");
    const url = new URL(resource.secure_url);
    if (url.protocol !== "https:" || url.hostname !== "res.cloudinary.com") throw new Error("URL Cloudinary non autorisée.");
    total += resource.bytes;
    if (total > MAX_TOTAL_SIZE) throw new Error("Taille totale supérieure à 20 Mo.");
    if (await prisma.projectImage.findFirst({ where: { url: resource.secure_url }, select: { id: true } })) throw new Error("Image déjà associée à un projet.");
    images.push({ url: resource.secure_url, publicId: ticket.publicId, order: startOrder + images.length });
  }
  return images;
}
