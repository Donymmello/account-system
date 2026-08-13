import { validarSaldo } from "./lancamentoContabil.service";

describe("validarSaldo", () => {
  it("aceita linhas balanceadas", () => {
    expect(() =>
      validarSaldo([
        { contaContabilId: 1, tipo: "DEBITO", valor: "100.00" },
        { contaContabilId: 2, tipo: "CREDITO", valor: "100.00" },
      ])
    ).not.toThrow();
  });

  it("rejeita linhas desequilibradas", () => {
    expect(() =>
      validarSaldo([
        { contaContabilId: 1, tipo: "DEBITO", valor: "100.00" },
        { contaContabilId: 2, tipo: "CREDITO", valor: "99.99" },
      ])
    ).toThrow(/desequilibrado/);
  });

  it("soma corretamente várias linhas do mesmo lado (sem erro de ponto flutuante)", () => {
    // 0.1 + 0.2 !== 0.3 em float; com Decimal.js tem de dar exatamente 0.30.
    expect(() =>
      validarSaldo([
        { contaContabilId: 1, tipo: "DEBITO", valor: "0.10" },
        { contaContabilId: 1, tipo: "DEBITO", valor: "0.20" },
        { contaContabilId: 2, tipo: "CREDITO", valor: "0.30" },
      ])
    ).not.toThrow();
  });

  it("rejeita lançamento com valor total zero", () => {
    expect(() => validarSaldo([])).toThrow(/zero/);
  });
});
