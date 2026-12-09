import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NavbarLanding } from "@/components/customized/NavbarLanding";
import StoreRedirect from "./StoreRedirect";

export const metadata: Metadata = {
  title: "Descarga TocadApp | Tu música, en orden",
  description:
    "Descarga TocadApp para iPhone y Android y lleva tu agenda, bandas y cobros contigo.",
};

const stores = [
  {
    name: "App Store",
    label: "Descárgala en el",
    href: "https://apps.apple.com/mx/app/tocadapp/id6828718541",
    icon: "apple",
  },
  {
    name: "Google Play",
    label: "Disponible en",
    href: "https://play.google.com/store/apps/details?id=com.tocadapp.mobile",
    icon: "play",
  },
];

export default function DescargarPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#09090d] text-white">
      <StoreRedirect />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-212.5 bg-[radial-gradient(ellipse_at_75%_25%,rgba(126,34,206,0.22),transparent_42%),radial-gradient(ellipse_at_10%_10%,rgba(88,28,135,0.13),transparent_38%)]"
      />
      <NavbarLanding />
      <div className="relative mx-auto max-w-7xl px-6 sm:px-10 lg:px-12">
        <main>
          <section className="grid items-center gap-12 pt-35 pb-20">
            <div className="max-w-2xl animate-[fadeUp_0.8s_ease-out]">
              <h1 className="text-5xl leading-[1.05] font-extrabold tracking-[-0.05em] sm:text-6xl xl:text-7xl">
                Tus tocadas.
                <br />
                Tu ritmo.
                <br />
                <span className="text-purple-400">En tu bolsillo.</span>
              </h1>

              <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                {stores.map((store) => (
                  <a
                    key={store.name}
                    href={store.href}
                    className="group flex min-h-16 items-center justify-between gap-5 rounded-xl border border-white/15 bg-white/6 px-5 py-3 transition-all hover:-translate-y-0.5 hover:border-purple-400/60 hover:bg-purple-500/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400"
                  >
                    <span className="flex items-center gap-3">
                      {store.icon === "apple" ? <AppleIcon /> : <PlayIcon />}
                      <span className="flex flex-col leading-tight">
                        <span className="text-xs text-zinc-400">
                          {store.label}
                        </span>
                        <span className="mt-0.5 text-lg font-bold">
                          {store.name}
                        </span>
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-zinc-500 transition-colors group-hover:text-purple-300" />
                  </a>
                ))}
              </div>
            </div>
          </section>
        </main>
        <footer className="flex flex-col gap-4 border-t border-white/8 py-8 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} TocadApp. Hecha para vivir la música.
          </p>
          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="transition-colors hover:text-white"
            >
              Privacidad
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Términos
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

function AppleIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-7 w-7"
    >
      <path
        d="M17.05 12.54c-.03-3.13 2.56-4.65 2.68-4.72-1.47-2.14-3.75-2.43-4.55-2.45-1.91-.2-3.77 1.14-4.74 1.14-.99 0-2.49-1.12-4.1-1.09-2.08.03-4.02 1.23-5.09 3.1-2.2 3.8-.56 9.4 1.55 12.48 1.05 1.51 2.28 3.19 3.9 3.13 1.57-.06 2.16-1 4.05-1 1.87 0 2.42 1 4.07.96 1.7-.02 2.76-1.52 3.78-3.04 1.21-1.71 1.7-3.4 1.72-3.49-.04-.01-3.24-1.23-3.27-5.02ZM13.93 3.35C14.78 2.29 15.36.85 15.2-.6c-1.24.06-2.8.86-3.68 1.9-.78.91-1.48 2.42-1.3 3.82 1.4.1 2.83-.7 3.71-1.77Z"
        transform="translate(2 1) scale(.84)"
      />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-7 w-7"
      fill="currentColor"
    >
      <path
        d="M3.6 2.5a1.5 1.5 0 0 0-.3.9v17.2c0 .35.1.65.3.9L13 12 3.6 2.5Zm10.5 10.6-2.4 2.4 3.1 3.1 3.8-2.2-4.5-3.3Zm5.6-2.5-3.2-1.8-3 3.2 3 3.2 3.2-1.8c1.2-.7 1.2-2.1 0-2.8ZM14.8 5.4l-3.1 3.1 2.4 2.4 4.5-3.3-3.8-2.2ZM4.7 2l6 6 3-3-7.2-4.1C5.8.5 5.1 1 4.7 2Zm0 20c.4 1 1.1 1.5 1.8 1.1l7.2-4.1-3-3-6 6Z"
        transform="translate(1 1) scale(.9)"
      />
    </svg>
  );
}
