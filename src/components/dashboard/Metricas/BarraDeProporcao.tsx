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
      role="progressbar"
      aria-label={rotulo}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(largura)}
      className={cn(
        "h-3 w-full overflow-hidden rounded-full bg-[#E5E7EB]",
        className,
      )}
    >
      <div
        className={cn("h-full rounded-full", cor)}
        style={{ width: `${largura}%` }}
      />
    </div>
  );
}
