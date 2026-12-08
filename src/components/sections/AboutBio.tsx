import Image from "next/image";

type AboutBioProps = {
  title: string;
  bio: string;
  photoUrl: string | null;
};

export default function AboutBio({ title, bio, photoUrl }: AboutBioProps) {
  return (
    <section className="mx-auto flex w-full max-w-5xl min-w-0 flex-col items-center gap-6 sm:gap-8 lg:flex-row lg:items-start lg:gap-12">
      <div className="mx-auto shrink-0 lg:mx-0">
        <div className="relative h-40 w-40 overflow-hidden rounded-card glass-card sm:h-52 sm:w-52 lg:h-64 lg:w-64">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt="Mathieu Souli"
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-offwhite/30 text-xs font-mono text-center px-4">
              Photo à ajouter depuis le backoffice
            </div>
          )}
        </div>
      </div>

      <div>
        <h1 className="font-display text-4xl font-bold text-offwhite mb-6">
          {title}
        </h1>
        <p className="break-words text-sm leading-relaxed text-offwhite/80 sm:text-base whitespace-pre-line">
          {bio}
        </p>
      </div>
    </section>
  );
}