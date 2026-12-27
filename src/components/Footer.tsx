import { MapPin, Clock, Package } from "@phosphor-icons/react/dist/ssr";

export function Footer() {
  return (
    <footer className="bg-[var(--ink-primary)] text-[var(--bg-panel)]">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center border border-white/25 bg-[var(--accent)] font-mono text-xs font-bold text-[#FAF8F5]">
              A29
            </span>
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-[var(--bg-surface)]">
                ARANGUREN 2940
              </p>
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#B5AFA4]">
                Galpón Textil Mayorista · Flores
              </p>
            </div>
          </div>
          <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-[#C6C1B8]">
            Confección propia y reposición de indumentaria streetwear pesada para locales
            multimarca, showrooms y emprendedores de Argentina.
          </p>
        </div>

        <div className="space-y-2.5 text-sm md:col-span-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--bg-surface)]">
            Depósito y Retiro
          </p>
          <p className="flex items-start gap-2 text-[#C6C1B8]">
            <MapPin size={17} weight="bold" className="mt-0.5 shrink-0 text-[var(--accent)]" />
            <span>Dr. Juan Felipe Aranguren 2940, Flores, CABA (a 2 cuadras de Av. Avellaneda)</span>
          </p>
          <p className="flex items-start gap-2 text-[#C6C1B8]">
            <Clock size={17} weight="bold" className="mt-0.5 shrink-0 text-[var(--accent)]" />
            <span>Lunes a Viernes 07:30–16:30 hs · Sábados 08:00–13:00 hs</span>
          </p>
        </div>

        <div className="space-y-2 text-sm md:col-span-3">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--bg-surface)]">
            Accesos Directos
          </p>
          <ul className="space-y-1.5 text-[#C6C1B8]">
            <li>
              <a href="#catalogo" className="hover:text-[var(--bg-surface)]">
                Catálogo por Curva
              </a>
            </li>
            <li>
              <a href="#combos" className="hover:text-[var(--bg-surface)]">
                Combos Emprendedores
              </a>
            </li>
            <li>
              <a href="#calculadora" className="hover:text-[var(--bg-surface)]">
                Calculadora de Margen
              </a>
            </li>
            <li>
              <a href="#despacho" className="hover:text-[var(--bg-surface)]">
                Expresos y Despacho 24h
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-2 px-4 py-4 font-mono text-[11px] text-[#A8A298] sm:flex-row sm:items-center sm:px-6">
          <span className="inline-flex items-center gap-1.5">
            <Package size={14} weight="bold" />
            ARANGUREN 2940 MAYORISTA · DEMO COMERCIAL B2B
          </span>
          <span>Precios expresados en ARS · Stock y condiciones de demostración</span>
        </div>
      </div>
    </footer>
  );
}
