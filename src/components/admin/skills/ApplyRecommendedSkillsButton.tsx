"use client";

import { useState, useTransition } from "react";
import { applyRecommendedSkillCatalog } from "@/app/admin/(protected)/skills/actions";

export default function ApplyRecommendedSkillsButton() {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleApply = () => {
    setMessage("");
    setError("");
    startTransition(async () => {
      try {
        const result = await applyRecommendedSkillCatalog();
        setMessage(result.message);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Impossible d'appliquer le catalogue.");
      }
    });
  };

  return (
    <section className="mb-8 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className="text-sm font-medium text-[#F4F6F8]">Catalogue de compétences proposé</p>
      <p className="mt-1 text-xs leading-relaxed text-[#F4F6F8]/60">
        Ajoute les outils demandés sans supprimer les compétences existantes.
        Les nouveaux niveaux commencent à « Notions » [À CONFIRMER] et restent modifiables.
        Water Credit AI sera associé à Flutter uniquement.
      </p>
      <button
        type="button"
        onClick={handleApply}
        disabled={pending}
        className="mt-4 rounded-full bg-[#4DFFA0] px-4 py-2 text-xs font-semibold text-[#1B2838] transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {pending ? "Application…" : "Ajouter le catalogue proposé"}
      </button>
      {message && <p role="status" className="mt-3 text-xs text-[#4DFFA0]">{message}</p>}
      {error && <p role="alert" className="mt-3 text-xs text-red-400">{error}</p>}
    </section>
  );
}
