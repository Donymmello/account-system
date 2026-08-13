import { NaturezaConta } from "../models/contaContabil.model";
import { TipoLinha } from "../models/linhaLancamento.model";

/**
 * Sinal (+1/-1) de um movimento sobre o saldo de uma conta, conforme a sua
 * natureza: contas DEVEDORA aumentam com DEBITO e diminuem com CREDITO;
 * contas CREDORA fazem o inverso.
 */
export function sinalMovimento(natureza: NaturezaConta, tipo: TipoLinha): 1 | -1 {
  const tipoQueAumenta: TipoLinha = natureza === "DEVEDORA" ? "DEBITO" : "CREDITO";

  return tipo === tipoQueAumenta ? 1 : -1;
}

/**
 * Inverso de sinalMovimento: dado um efeito conhecido sobre o saldo
 * (aumentou ou diminuiu), determina que TipoLinha (DEBITO ou CREDITO) esse
 * movimento representa para uma conta de determinada natureza. Usado para
 * converter um extrato bancário (valores com sinal: positivo = entrada,
 * que aumenta o saldo; negativo = saída, que diminui) para o mesmo
 * vocabulário DEBITO/CREDITO usado nos lançamentos contabilísticos.
 */
export function tipoParaSinal(natureza: NaturezaConta, sinal: 1 | -1): TipoLinha {
  const tipoQueAumenta: TipoLinha = natureza === "DEVEDORA" ? "DEBITO" : "CREDITO";
  const tipoQueDiminui: TipoLinha = tipoQueAumenta === "DEBITO" ? "CREDITO" : "DEBITO";

  return sinal === 1 ? tipoQueAumenta : tipoQueDiminui;
}
