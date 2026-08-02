export function Footer() {
  return (
    <footer className="bg-espresso text-creme/85 mt-auto">
      <div className="container py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          {/* Wordmark */}
          <div className="md:col-span-5">
            <p className="font-display text-4xl italic font-semibold text-papel tracking-display-tight">
              Torrado
            </p>
            <p className="mt-3 eyebrow text-creme/50">Cafés de origem · desde 2019</p>
            <p className="mt-6 text-[15px] leading-relaxed max-w-sm">
              Grãos selecionados de microlotes, torrados em pequenos lotes no
              mesmo dia do envio. Sem armazém, sem estoque velho.
            </p>
          </div>

          {/* Endereço */}
          <div className="md:col-span-3">
            <p className="eyebrow text-creme/50 mb-3">Onde</p>
            <p className="text-[15px] leading-relaxed">
              Rua das Flores, 123
              <br />
              Vila Madalena
              <br />
              São Paulo · SP
            </p>
          </div>

          {/* Contato */}
          <div className="md:col-span-4">
            <p className="eyebrow text-creme/50 mb-3">Contato</p>
            <p className="text-[15px] leading-relaxed">
              (11) 9 9999-9999
              <br />
              <span className="text-creme/60">Seg a Sex · 07h–19h</span>
            </p>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-creme/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <p className="eyebrow text-creme/40">
            © {new Date().getFullYear()} Torrado Café
          </p>
          <p className="eyebrow text-creme/40">
            Torrado em São Paulo · Bebido no mundo
          </p>
        </div>
      </div>
    </footer>
  );
}