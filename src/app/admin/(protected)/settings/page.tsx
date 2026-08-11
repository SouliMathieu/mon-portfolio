import { prisma } from "@/lib/prisma";
import AdminCredentialsForm from "@/components/admin/settings/AdminCredentialsForm";

export default async function AdminSettingsPage() {
  const admin = await prisma.admin.findFirst();

  return (
    <div>
      <h1 className="font-[var(--font-space-grotesk)] text-2xl text-[#F4F6F8] mb-1">
        Paramètres
      </h1>
      <p className="font-[var(--font-ibm-plex-mono)] text-xs text-[#4DFFA0] mb-8">
        Identifiants de connexion
      </p>

      <AdminCredentialsForm currentEmail={admin?.email ?? ""} />
    </div>
  );
}