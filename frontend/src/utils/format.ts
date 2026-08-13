const formatadorNumero = new Intl.NumberFormat('pt-PT', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const formatadorData = new Intl.DateTimeFormat('pt-PT', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})

/** Os valores do backend vêm sempre como string (DECIMAL do Sequelize) —
 * nunca converter para number antes de formatar para exibição pode
 * perder precisão; aqui é só para exibição, não para cálculo. */
export function formatarValor(valor: string): string {
  return formatadorNumero.format(Number(valor))
}

/** Datas do backend são DATEONLY ("YYYY-MM-DD"); construir Date direto a
 * partir disso interpreta a data em UTC, por isso o formatador também usa
 * timeZone: 'UTC' — evita o clássico bug de mostrar o dia anterior. */
export function formatarData(data: string): string {
  return formatadorData.format(new Date(`${data}T00:00:00.000Z`))
}
