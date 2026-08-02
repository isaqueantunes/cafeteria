/**
 * Selo de Torra — elemento de assinatura visual
 * Representa a intensidade da torra de 1 a 5 (clara → escura)
 * como um pequeno disco com dots. Linguagem específica de café,
 * não decoração genérica.
 */
type Nivel = 1 | 2 | 3 | 4 | 5;

const LABEL: Record<Nivel, string> = {
  1: 'Clara',
  2: 'Média-clara',
  3: 'Média',
  4: 'Média-escura',
  5: 'Escura',
};

export function SeloTorra({
  nivel = 3,
  showLabel = false,
}: {
  nivel?: Nivel;
  showLabel?: boolean;
}) {
  const dots = Array.from({ length: 5 }, (_, i) => i < nivel);
  return (
    <span className="torra-seal" aria-label={`Torra ${LABEL[nivel]}`}>
      <span className="torra-dots" aria-hidden="true">
        {dots.map((filled, i) => (
          <span key={i} className={`torra-dot ${filled ? 'filled' : ''}`} />
        ))}
      </span>
      {showLabel && <span>{LABEL[nivel]}</span>}
    </span>
  );
}