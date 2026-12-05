"use client";

import { useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import Image from "next/image";
import { Upload, X, ImageOff, Star } from "lucide-react";

type ExistingImage = { id: number; url: string };
type ImageDropzoneProps = {
  existingImages: ExistingImage[];
  onRemoveExisting: (id: number) => void;
  onSetCover: (id: number) => void;
  newFiles: File[];
  onAddFiles: (files: File[]) => void;
  onRemoveNewFile: (index: number) => void;
};

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];

export default function ImageDropzone({ existingImages, onRemoveExisting, onSetCover, newFiles, onAddFiles, onRemoveNewFile }: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const handleFiles = (list: FileList | null) => {
    if (list) onAddFiles(Array.from(list).filter((file) => acceptedTypes.includes(file.type)));
  };
  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      inputRef.current?.click();
    }
  };
  const empty = existingImages.length === 0 && newFiles.length === 0;

  return (
    <div>
      <div onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop} onClick={() => inputRef.current?.click()} onKeyDown={handleKeyDown} role="button" tabIndex={0} aria-label="Ajouter des images au projet" className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4DFFA0] ${isDragging ? "border-[#4DFFA0] bg-[#4DFFA0]/5" : "border-white/15 hover:border-white/30"}`}>
        <Upload size={20} className="text-[#F4F6F8]/50" />
        <p className="text-sm text-[#F4F6F8]/60">Dépose des images ici ou clique pour parcourir (JPG, PNG, WebP ; 5 Mo maximum par image)</p>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple className="sr-only" tabIndex={-1} onChange={(event) => { handleFiles(event.target.files); event.target.value = ""; }} />
      </div>
      {!empty && <div className="grid grid-cols-4 gap-3 mt-4">
        {existingImages.map((image, index) => <div key={image.id} className="relative aspect-square rounded-lg overflow-hidden bg-white/5 group">
          <Image src={image.url} alt="" fill className="object-cover" />
          <button type="button" onClick={() => onRemoveExisting(image.id)} className="absolute top-1 right-1 p-1 rounded-md bg-black/60 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100" aria-label="Supprimer cette image"><X size={12} /></button>
          {index === 0 ? <span className="absolute bottom-1 left-1 flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#4DFFA0]/90 text-[#1B2838] text-[10px] font-semibold"><Star size={10} fill="currentColor" />Principale</span> : <button type="button" onClick={() => onSetCover(image.id)} className="absolute bottom-1 left-1 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] opacity-0 group-hover:opacity-100 focus-visible:opacity-100"><Star size={10} />Définir principale</button>}
        </div>)}
        {newFiles.map((file, index) => <div key={file.name + index} className="relative aspect-square rounded-lg overflow-hidden bg-white/5 group">
          <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
          <button type="button" onClick={() => onRemoveNewFile(index)} className="absolute top-1 right-1 p-1 rounded-md bg-black/60 text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100" aria-label="Retirer cette image"><X size={12} /></button>
          <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-[#4DFFA0]/90 text-[#1B2838] text-[10px] font-semibold">Nouvelle image</span>
        </div>)}
      </div>}
      {empty && <p className="flex items-center gap-2 mt-3 text-xs text-[#F4F6F8]/40"><ImageOff size={14} />Aucune image pour le moment</p>}
    </div>
  );
}
