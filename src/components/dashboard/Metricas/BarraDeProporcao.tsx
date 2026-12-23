import { cn } from "@/lib/utils";

type Props = {
  readonly percentual: number;
  readonly rotulo: string;
  // Classe de cor do preenchimento; o padrão é o azul das métricas.
  readonly cor?: string;
  readonly className?: string;
};

export default function BarraDeProporcao({
  percentual,
  rotulo,
  cor = "bg-[#1E3A8A]",
  className,
}: Props) {
  const largura = Math.min(Math.max(percentual, 0), 100);
  return (
    <div
      className={cn(
        "h-3 w-full overflow-hidden rounded-full bg-[#E5E7EB]",
        className,
      )}
    >
      {/* O valor vai no <progress> nativo; a barra desenhada é só visual. */}
      <progress
        className="sr-only"
        aria-label={rotulo}
        value={Math.round(largura)}
        max={100}
      />
      <div
        aria-hidden="true"
        className={cn("h-full rounded-full", cor)}
        style={{ width: `${largura}%` }}
      />
    </div>
  );
}
