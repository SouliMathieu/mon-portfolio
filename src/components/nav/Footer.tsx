import Link from "next/link";

export default function Footer({ locale }: { locale: string }) {
  const isEn = locale === "en";

  return (
    <footer className="border-t border-white/10 bg-[#111D2A]/70 px-4 py-6 sm:px-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 text-xs text-[#F4F6F8]/55 sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Mathieu Souli</p>
        <nav aria-label={isEn ? "Footer navigation" : "Navigation de pied de page"} className="flex flex-wrap gap-x-5 gap-y-2">
          <Link className="transition-colors hover:text-[#4DFFA0]" href={"/" + locale + "/about"}>
            {isEn ? "About" : "À propos"}
          </Link>
          <Link className="transition-colors hover:text-[#4DFFA0]" href={"/" + locale + "/contact"}>
            Contact
          </Link>
          <Link className="transition-colors hover:text-[#4DFFA0]" href={"/" + locale + "/legal"}>
            {isEn ? "Legal & privacy" : "Mentions légales"}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
