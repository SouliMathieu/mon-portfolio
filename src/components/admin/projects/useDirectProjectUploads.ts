"use client";

import { useRef } from "react";
import { prepareProjectUploads } from "@/app/admin/(protected)/projects/actions";
import type { UploadTicket } from "@/lib/project-upload-ticket";

type CachedUpload = { slug: string; ticket: UploadTicket };

export function useDirectProjectUploads() {
  const cache = useRef(new WeakMap<File, CachedUpload>());
  return async (files: File[], slug: string, retained: number, onProgress: (done: number) => void): Promise<UploadTicket[]> => {
    if (files.length + retained > 8) throw new Error("Un projet peut contenir au maximum 8 images.");
    if (files.reduce((sum, file) => sum + file.size, 0) > 20 * 1024 * 1024) throw new Error("Les nouvelles images dépassent 20 Mo.");
    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size <= 0 || file.size > 5 * 1024 * 1024)
        throw new Error("Format ou taille non autorisé : " + file.name);
    }
    const now = Math.floor(Date.now() / 1000);
    const pending = files.filter(file => {
      const cached = cache.current.get(file);
      return !cached || cached.slug !== slug || now - cached.ticket.timestamp > 1500;
    });
    if (pending.length) {
      const result = await prepareProjectUploads(slug, pending.length);
      if (!result.success) throw new Error(result.error);
      for (let i = 0; i < pending.length; i++) {
        const file = pending[i], grant = result.uploads[i];
        const body = new FormData();
        body.set("file", file);
        body.set("api_key", String(grant.apiKey));
        body.set("signature", grant.signature);
        for (const [key, value] of Object.entries(grant.params)) body.set(key, String(value));
        let response: Response;
        try {
          response = await fetch("https://api.cloudinary.com/v1_1/" + encodeURIComponent(grant.cloudName) + "/image/upload", { method: "POST", body, credentials: "omit" });
        } catch {
          throw new Error("Connexion à Cloudinary impossible pour " + file.name + ".");
        }
        if (!response.ok) throw new Error("Cloudinary a refusé " + file.name + " (HTTP " + response.status + ").");
        const uploaded = await response.json();
        if (uploaded.public_id !== grant.ticket.publicId) throw new Error("Référence Cloudinary inattendue.");
        cache.current.set(file, { slug, ticket: grant.ticket });
        onProgress(files.length - pending.length + i + 1);
      }
    }
    return files.map(file => {
      const saved = cache.current.get(file);
      if (!saved) throw new Error("Téléversement incomplet.");
      return saved.ticket;
    });
  };
}
