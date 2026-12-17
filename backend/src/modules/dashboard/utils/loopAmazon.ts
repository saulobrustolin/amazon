const CICLO_DIAS = 14;
const FECHAMENTO_REFERENCIA = new Date(2026, 11, 19);

const adicionarDias = (data: Date, dias: number) =>
  new Date(data.getFullYear(), data.getMonth(), data.getDate() + dias);

export function loopAmazon(
  ref = new Date(),
  ancora = FECHAMENTO_REFERENCIA,
  dias = CICLO_DIAS,
) {
  const hoje = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  const diff = Math.round((hoje.getTime() - ancora.getTime()) / 86_400_000);
  const fechamento = adicionarDias(ancora, Math.ceil(diff / dias) * dias);

  return {
    start: adicionarDias(fechamento, 1 - dias),
    end: fechamento,
    specialEnd: adicionarDias(fechamento, 1),
  };
}