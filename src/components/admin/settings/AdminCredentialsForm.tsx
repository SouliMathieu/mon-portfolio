"use client";

import { useState, useTransition } from "react";
import { updateAdminCredentials } from "@/app/admin/(protected)/settings/actions";

type Props = {
  currentEmail: string;
};

export default function AdminCredentialsForm({ currentEmail }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const inputClass =
    "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-[#F4F6F8] outline-none focus:border-[#4DFFA0] transition-colors";
  const labelClass =
    "text-xs text-[#F4F6F8]/50 font-[var(--font-ibm-plex-mono)] mb-1 block";

  const handleSave = () => {
    setError("");
    setSuccess(false);

    if (!currentPassword) {
      setError("Entre ton mot de passe actuel pour confirmer.");
      return;
    }

    if (newPassword && newPassword !== confirmPassword) {
      setError("Les deux nouveaux mots de passe ne correspondent pas.");
      return;
    }

    if (newPassword && newPassword.length < 8) {
      setError("Le nouveau mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    if (!newEmail.trim() && !newPassword) {
      setError("Renseigne un nouvel email ou un nouveau mot de passe.");
      return;
    }

    const formData = new FormData();
    formData.set("currentPassword", currentPassword);
    if (newEmail.trim()) formData.set("newEmail", newEmail.trim());
    if (newPassword) formData.set("newPassword", newPassword);

    startTransition(async () => {
      try {
        await updateAdminCredentials(formData);
        setSuccess(true);
        setCurrentPassword("");
        setNewEmail("");
        setNewPassword("");
        setConfirmPassword("");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erreur lors de la mise à jour."
        );
      }
    });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 md:p-8 space-y-6 max-w-lg">
      <div>
        <p className={labelClass}>Email actuel</p>
        <p className="text-sm text-[#F4F6F8]/80">{currentEmail}</p>
      </div>

      <div>
        <label className={labelClass}>
          Nouvel email (laisser vide pour ne pas changer)
        </label>
        <input
          type="email"
          value={newEmail}
          onChange={(e) => setNewEmail(e.target.value)}
          className={inputClass}
          placeholder={currentEmail}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Nouveau mot de passe</label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className={inputClass}
            placeholder="Laisser vide pour ne pas changer"
          />
        </div>
        <div>
          <label className={labelClass}>Confirmer le nouveau mot de passe</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>
          Mot de passe actuel (obligatoire pour confirmer)
        </label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className={inputClass}
        />
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className="px-4 py-2 rounded-full bg-[#4DFFA0] text-[#1B2838] text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          Enregistrer
        </button>
        {error && (
          <p className="text-xs text-red-400 font-[var(--font-ibm-plex-mono)]">
            {error}
          </p>
        )}
      </div>

      {success && (
        <div className="rounded-lg border border-[#4DFFA0]/30 bg-[#4DFFA0]/5 p-4">
          <p className="text-sm text-[#4DFFA0]">
            Identifiants mis à jour. Déconnecte-toi (bouton en bas de la
            barre latérale) et reconnecte-toi avec les nouveaux pour que ce
            soit bien pris en compte partout.
          </p>
        </div>
      )}
    </div>
  );
}