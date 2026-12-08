"use client";

import { useState, type FormEvent } from "react";
import { useTransition } from "react";
import TechnologySelect from "./TechnologySelect";
import ImageDropzone from "./ImageDropzone";
import { slugify } from "@/lib/slugify";
import { useDirectProjectUploads } from "./useDirectProjectUploads";
import { projectFieldsSchema, getProjectFieldErrors } from "@/lib/validations/project";
import type { ProjectActionResult } from "@/lib/validations/project";

type Technology = { id: number; name: string; skillBlockTitle: string };
type ExistingImage = { id: number; url: string };
type ProjectFormInitialData = {
  id: number; slug: string; titleFr: string; titleEn: string;
  categoryFr: string; categoryEn: string; descriptionFr: string;
  descriptionEn: string; demoUrl: string | null; codeUrl: string | null;
  featured: boolean; technologyIds: number[]; images: ExistingImage[];
};
type ProjectFormProps = {
  mode: "create" | "edit"; technologies: Technology[];
  initialData?: ProjectFormInitialData;
  onSubmitAction: (payload: string) => Promise<ProjectActionResult>;
};

const CATEGORY_OPTIONS = [
  { fr: "GeoAI", en: "GeoAI" },
  { fr: "SIG", en: "GIS" },
  { fr: "SIG & Plugins QGIS", en: "GIS & QGIS Plugins" },
  { fr: "Télédétection", en: "Remote Sensing" },
  { fr: "Data & IA", en: "Data & AI" },
  { fr: "Web", en: "Web" },
  { fr: "Mobile", en: "Mobile" },
  { fr: "Desktop", en: "Desktop" },
];

export default function ProjectForm({ mode, technologies, initialData, onSubmitAction }: ProjectFormProps) {
  const [isPending, startTransition] = useTransition();
  const uploadDirectly = useDirectProjectUploads();
  const [progress, setProgress] = useState("");
  const [titleFr, setTitleFr] = useState(initialData?.titleFr ?? "");
  const [titleEn, setTitleEn] = useState(initialData?.titleEn ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [categoryFr, setCategoryFr] = useState(initialData?.categoryFr ?? CATEGORY_OPTIONS[0].fr);
  const [descriptionFr, setDescriptionFr] = useState(initialData?.descriptionFr ?? "");
  const [descriptionEn, setDescriptionEn] = useState(initialData?.descriptionEn ?? "");
  const [demoUrl, setDemoUrl] = useState(initialData?.demoUrl ?? "");
  const [codeUrl, setCodeUrl] = useState(initialData?.codeUrl ?? "");
  const [featured, setFeatured] = useState(initialData?.featured ?? false);
  const [technologyIds, setTechnologyIds] = useState<number[]>(initialData?.technologyIds ?? []);
  const [existingImages, setExistingImages] = useState<ExistingImage[]>(initialData?.images ?? []);
  const [deletedImageIds, setDeletedImageIds] = useState<number[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const inputClass = "w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-[#F4F6F8] outline-none focus:border-[#4DFFA0] transition-colors";
  const labelClass = "block text-sm text-[#F4F6F8]/80 mb-1.5";

  const fieldError = (field: string) => fieldErrors[field] ? <p className="mt-1 text-xs text-red-400" role="alert">{fieldErrors[field]}</p> : null;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    const categoryEn = CATEGORY_OPTIONS.find((item) => item.fr === categoryFr)?.en ?? categoryFr;
    const data = new FormData();
    data.set("slug", slug.trim());
    data.set("titleFr", titleFr.trim());
    data.set("titleEn", titleEn.trim());
    data.set("categoryFr", categoryFr);
    data.set("categoryEn", categoryEn);
    data.set("descriptionFr", descriptionFr);
    data.set("descriptionEn", descriptionEn);
    data.set("demoUrl", demoUrl.trim());
    data.set("codeUrl", codeUrl.trim());
    data.set("featured", featured ? "on" : "off");
    data.set("imageOrderIds", JSON.stringify(existingImages.map((image) => image.id)));
    technologyIds.forEach((id) => data.append("technologyIds", String(id)));
    deletedImageIds.forEach((id) => data.append("deleteImageIds", String(id)));
    const validated = projectFieldsSchema.safeParse({ slug: slug.trim(), titleFr, titleEn, categoryFr, categoryEn, descriptionFr, descriptionEn, demoUrl, codeUrl, featured, technologyIds });
    if (!validated.success) { setFieldErrors(getProjectFieldErrors(validated.error)); setError("Corrige les champs signalés."); return; }
    setProgress("");

    startTransition(async () => {
      try {
        let tickets;
        try {
          if (newFiles.length) setProgress("Téléversement direct vers Cloudinary…");
          tickets = await uploadDirectly(newFiles, slug.trim(), existingImages.length, (done) => setProgress("Images : " + done + "/" + newFiles.length));
        } catch (uploadError) {
          setFieldErrors({ images: uploadError instanceof Error ? uploadError.message : "Échec du téléversement." });
          setProgress("");
          return;
        }
        data.set("uploadTickets", JSON.stringify(tickets));
        setProgress("Enregistrement du projet…");
        const result = await onSubmitAction(JSON.stringify(Array.from(data.entries())));
        if (result.success) {
          window.location.assign("/admin/projects");
          return;
        }
        setError(result.formError ?? "Vérifie les champs signalés.");
        setFieldErrors(result.fieldErrors ?? {});
        if (result.code === "UNAUTHENTICATED") window.location.assign("/admin/login");
      } catch {
        setError("La requête d’enregistrement a été refusée ou interrompue. Vérifie la connexion et réessaie.");
      } finally { setProgress(""); }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-3xl min-w-0 space-y-8" noValidate>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="titleFr" className={labelClass}>Titre (FR)</label>
          <input id="titleFr" value={titleFr} onChange={(event) => { setTitleFr(event.target.value); if (!slugTouched) setSlug(slugify(event.target.value)); }} aria-invalid={Boolean(fieldErrors.titleFr)} className={inputClass} />
          {fieldError("titleFr")}
        </div>
        <div>
          <label htmlFor="titleEn" className={labelClass}>Titre (EN)</label>
          <input id="titleEn" value={titleEn} onChange={(event) => setTitleEn(event.target.value)} aria-invalid={Boolean(fieldErrors.titleEn)} className={inputClass} />
          {fieldError("titleEn")}
        </div>
      </div>
      <div>
        <label htmlFor="slug" className={labelClass}>
          Adresse du projet (slug) <span className="text-xs text-[#4DFFA0]">— obligatoire</span>
          <span className="ml-2 text-xs text-[#F4F6F8]/40">/fr/projects/{slug || "..."}</span>
        </label>
        <input
          id="slug"
          value={slug}
          onChange={(event) => { setSlug(slugify(event.target.value)); setSlugTouched(true); }}
          aria-invalid={Boolean(fieldErrors.slug)}
          aria-describedby="slug-help"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          required
          className={inputClass}
        />
        <p id="slug-help" className="mt-1.5 text-xs leading-relaxed text-[#F4F6F8]/45">
          À la création, il est généré automatiquement depuis le titre français et reste modifiable. Il doit être unique et sert pour les versions française et anglaise. Modifier le slug d’un projet publié change son adresse : l’ancien lien ne redirige pas automatiquement.
        </p>
        {fieldError("slug")}
      </div>
      <div>
        <label htmlFor="categoryFr" className={labelClass}>Catégorie</label>
        <select id="categoryFr" value={categoryFr} onChange={(event) => setCategoryFr(event.target.value)} className={inputClass}>
          {CATEGORY_OPTIONS.map((item) => <option key={item.fr} value={item.fr}>{item.fr}</option>)}
        </select>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="descriptionFr" className={labelClass}>Description (FR)</label>
          <textarea id="descriptionFr" value={descriptionFr} onChange={(event) => setDescriptionFr(event.target.value)} rows={5} aria-invalid={Boolean(fieldErrors.descriptionFr)} className={inputClass} />
          {fieldError("descriptionFr")}
        </div>
        <div>
          <label htmlFor="descriptionEn" className={labelClass}>Description (EN)</label>
          <textarea id="descriptionEn" value={descriptionEn} onChange={(event) => setDescriptionEn(event.target.value)} rows={5} aria-invalid={Boolean(fieldErrors.descriptionEn)} className={inputClass} />
          {fieldError("descriptionEn")}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="demoUrl" className={labelClass}>Lien de démonstration (facultatif)</label>
          <input id="demoUrl" type="url" value={demoUrl} onChange={(event) => setDemoUrl(event.target.value)} placeholder="https://" aria-invalid={Boolean(fieldErrors.demoUrl)} className={inputClass} />
          {fieldError("demoUrl")}
        </div>
        <div>
          <label htmlFor="codeUrl" className={labelClass}>Lien du code source (facultatif)</label>
          <input id="codeUrl" type="url" value={codeUrl} onChange={(event) => setCodeUrl(event.target.value)} placeholder="https://github.com/..." aria-invalid={Boolean(fieldErrors.codeUrl)} className={inputClass} />
          {fieldError("codeUrl")}
        </div>
      </div>
      <label className="flex items-center gap-3 cursor-pointer w-fit">
        <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} className="w-4 h-4 rounded accent-[#4DFFA0]" />
        <span className="text-sm text-[#F4F6F8]">Mettre en avant sur la page des projets</span>
      </label>
      <div>
        <label className={labelClass}>Technologies utilisées</label>
        <TechnologySelect technologies={technologies} selectedIds={technologyIds} onChange={setTechnologyIds} />
        {fieldError("technologyIds")}
      </div>
      <div>
        <span className={labelClass}>Images du projet</span>
        <ImageDropzone existingImages={existingImages} onRemoveExisting={(id) => { setExistingImages((previous) => previous.filter((image) => image.id !== id)); setDeletedImageIds((previous) => [...previous, id]); }} onSetCover={(id) => setExistingImages((previous) => { const target = previous.find((image) => image.id === id); return target ? [target, ...previous.filter((image) => image.id !== id)] : previous; })} newFiles={newFiles} onAddFiles={(files) => setNewFiles((previous) => [...previous, ...files])} onRemoveNewFile={(index) => setNewFiles((previous) => previous.filter((_, current) => current !== index))} />
        {fieldError("images")}
      </div>
      {progress && <p role="status" className="text-sm text-[#4DFFA0]">{progress}</p>}
      {error && <p className="text-sm text-red-400" role="alert" aria-live="assertive">{error}</p>}
      <div className="flex items-center gap-3 pt-2">
        <button type="submit" disabled={isPending} className="px-6 py-2.5 rounded-full bg-[#4DFFA0] text-[#1B2838] text-sm font-semibold hover:opacity-90 transition-opacity disabled:opacity-50">
          {isPending ? "Enregistrement..." : mode === "create" ? "Créer le projet" : "Enregistrer les modifications"}
        </button>
      </div>
    </form>
  );
}
