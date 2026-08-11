"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export async function updateAdminCredentials(formData: FormData) {
  const currentPassword = formData.get("currentPassword") as string;
  const newEmail = (formData.get("newEmail") as string)?.trim();
  const newPassword = formData.get("newPassword") as string;

  if (!currentPassword) {
    throw new Error("Le mot de passe actuel est requis.");
  }

  // Site mono-admin : une seule ligne dans la table Admin.
  const admin = await prisma.admin.findFirst();
  if (!admin) {
    throw new Error("Aucun compte admin trouvé.");
  }

  const isValid = await bcrypt.compare(currentPassword, admin.password);
  if (!isValid) {
    throw new Error("Mot de passe actuel incorrect.");
  }

  const data: { email?: string; password?: string } = {};

  if (newEmail && newEmail !== admin.email) {
    data.email = newEmail;
  }

  if (newPassword && newPassword.length > 0) {
    if (newPassword.length < 8) {
      throw new Error(
        "Le nouveau mot de passe doit contenir au moins 8 caractères."
      );
    }
    data.password = await bcrypt.hash(newPassword, 10);
  }

  if (Object.keys(data).length === 0) {
    throw new Error("Renseigne un nouvel email ou un nouveau mot de passe.");
  }

  try {
    await prisma.admin.update({ where: { id: admin.id }, data });
  } catch (err) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: string }).code === "P2002"
    ) {
      throw new Error("Cet email est déjà utilisé.");
    }
    throw err;
  }

  revalidatePath("/admin/settings");
}