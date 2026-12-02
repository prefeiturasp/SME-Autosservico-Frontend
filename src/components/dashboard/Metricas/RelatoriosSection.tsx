import MetricasSectionHeader from "./MetricasSectionHeader";
import RelatoriosGeradosCard from "./RelatoriosGeradosCard";
import RelatoriosTotaisCard from "./RelatoriosTotaisCard";

type Props = {
  readonly systemName?: string;
};

// "Exportados por formato" e "Total de downloads" ficam fora: o SIGLA não
// registra o formato nem separa a visualização do download.
export default function RelatoriosSection({ systemName }: Props) {
  return (
    <section className="mb-8">
      <MetricasSectionHeader title="Relatórios" />
      <div className="space-y-4">
        <RelatoriosGeradosCard systemName={systemName} />
        <div className="grid grid-cols-2 gap-4">
          <RelatoriosTotaisCard systemName={systemName} />
        </div>
      </div>
    </section>
  );
}
