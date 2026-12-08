import {
  v2 as cloudinary,
  type UploadApiOptions,
  type UploadApiResponse,
} from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export { cloudinary };

// Public IDs fixes : chaque nouvel upload remplace le même asset Cloudinary.
// Le route handler du CV récupère l'URL versionnée réelle via l'API Cloudinary,
// puis sert le PDF en inline ou en téléchargement selon le choix du visiteur.
export const PHOTO_PUBLIC_ID = "portfolio/about/photo";
export const CV_FR_PUBLIC_ID = "cv-fr";
export const CV_EN_PUBLIC_ID = "cv-en";

export function uploadBuffer(
  buffer: Buffer,
  options: UploadApiOptions
): Promise<UploadApiResponse> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error || !result) {
        reject(error ?? new Error("Échec de l'upload Cloudinary."));
        return;
      }
      resolve(result);
    });
    stream.end(buffer);
  });
}

/** Vérifie côté serveur si un CV existe sur Cloudinary. */
export async function cvExists(publicId: string): Promise<boolean> {
  try {
    await cloudinary.api.resource(publicId, { resource_type: "image", type: "upload" });
    return true;
  } catch {
    return false;
  }
}
