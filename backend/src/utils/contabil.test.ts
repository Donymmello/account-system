import { sinalMovimento, tipoParaSinal } from "./contabil";

describe("sinalMovimento", () => {
  it("conta DEVEDORA: débito aumenta o saldo", () => {
    expect(sinalMovimento("DEVEDORA", "DEBITO")).toBe(1);
  });

  it("conta DEVEDORA: crédito diminui o saldo", () => {
    expect(sinalMovimento("DEVEDORA", "CREDITO")).toBe(-1);
  });

  it("conta CREDORA: crédito aumenta o saldo", () => {
    expect(sinalMovimento("CREDORA", "CREDITO")).toBe(1);
  });

  it("conta CREDORA: débito diminui o saldo", () => {
    expect(sinalMovimento("CREDORA", "DEBITO")).toBe(-1);
  });
});

describe("tipoParaSinal", () => {
  it("conta DEVEDORA: sinal +1 (entrada) é DEBITO", () => {
    expect(tipoParaSinal("DEVEDORA", 1)).toBe("DEBITO");
  });

  it("conta DEVEDORA: sinal -1 (saída) é CREDITO", () => {
    expect(tipoParaSinal("DEVEDORA", -1)).toBe("CREDITO");
  });

  it("conta CREDORA: sinal +1 (entrada) é CREDITO", () => {
    expect(tipoParaSinal("CREDORA", 1)).toBe("CREDITO");
  });

  it("conta CREDORA: sinal -1 (saída) é DEBITO", () => {
    expect(tipoParaSinal("CREDORA", -1)).toBe("DEBITO");
  });

  it("é o inverso de sinalMovimento para os dois casos", () => {
    for (const natureza of ["DEVEDORA", "CREDORA"] as const) {
      for (const tipo of ["DEBITO", "CREDITO"] as const) {
        const sinal = sinalMovimento(natureza, tipo);
        expect(tipoParaSinal(natureza, sinal)).toBe(tipo);
      }
    }
  });
});
