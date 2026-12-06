import { createHmac, timingSafeEqual } from "node:crypto";

export type UploadTicket = { publicId: string; timestamp: number; proof: string };
export const MAX_IMAGES = 8;
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const MAX_TOTAL_SIZE = 20 * 1024 * 1024;

function digest(secret: string, email: string, slug: string, publicId: string, timestamp: number) {
  return createHmac("sha256", secret)
    .update(JSON.stringify(["portfolio-upload-v1", email, slug, publicId, timestamp]))
    .digest("hex");
}

export function makeTicket(secret: string, email: string, slug: string, publicId: string, timestamp: number): UploadTicket {
  return { publicId, timestamp, proof: digest(secret, email, slug, publicId, timestamp) };
}

export function validTicket(ticket: UploadTicket, secret: string, email: string, slug: string, now: number): boolean {
  if (!ticket || typeof ticket.publicId !== "string" || typeof ticket.proof !== "string" ||
      !Number.isSafeInteger(ticket.timestamp) || ticket.timestamp > now + 30 ||
      now - ticket.timestamp > 1800 || !/^[a-f0-9]{64}$/.test(ticket.proof)) return false;
  const prefix = "portfolio/projects/" + slug + "/";
  if (!ticket.publicId.startsWith(prefix) || !/^[a-f0-9-]{36}$/.test(ticket.publicId.slice(prefix.length))) return false;
  return timingSafeEqual(Buffer.from(ticket.proof, "hex"), Buffer.from(digest(secret, email, slug, ticket.publicId, ticket.timestamp), "hex"));
}
