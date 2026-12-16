import type { Produto } from "./types";

const ordemPadrao = [
  "RN",
  "PP",
  "P",
  "M",
  "G",
  "GG",
  "XG",
  "1",
  "2",
  "3",
  "4",
  "6",
  "8",
  "10",
  "12",
  "14",
  "16",
  "ÚNICO",
];

const normalizar = (tamanho: string) => tamanho.trim().toLocaleUpperCase("pt-BR");

export function ordenarTamanhos(tamanhos: string[]) {
  return [...tamanhos].sort((primeiro, segundo) => {
    const primeiroNormalizado = normalizar(primeiro);
    const segundoNormalizado = normalizar(segundo);
    const indicePrimeiro = ordemPadrao.indexOf(primeiroNormalizado);
    const indiceSegundo = ordemPadrao.indexOf(segundoNormalizado);

    if (indicePrimeiro !== -1 || indiceSegundo !== -1) {
      if (indicePrimeiro === -1) return 1;
      if (indiceSegundo === -1) return -1;
      return indicePrimeiro - indiceSegundo;
    }

    return primeiro.localeCompare(segundo, "pt-BR", { numeric: true });
  });
}

export function tamanhosDisponiveisDoProduto(produto: Produto) {
  const estoquesCadastrados = produto.estoquesPorTamanho
    ?.filter((estoque) => estoque.quantidade > 0)
    .sort((primeiro, segundo) => (primeiro.ordem ?? 0) - (segundo.ordem ?? 0))
    .map((estoque) => estoque.tamanho.trim())
    .filter(Boolean);

  const tamanhos = estoquesCadastrados?.length
    ? estoquesCadastrados
    : produto.quantidadeEstoque > 0
      ? String(produto.tamanhos || "Único")
          .split(",")
          .map((tamanho) => tamanho.trim())
          .filter(Boolean)
      : [];

  return ordenarTamanhos(
    tamanhos.filter(
      (tamanho, indice) =>
        tamanhos.findIndex((item) => normalizar(item) === normalizar(tamanho)) === indice,
    ),
  );
}

export function produtoTemTamanho(produto: Produto, tamanho: string) {
  const tamanhoNormalizado = normalizar(tamanho);
  return tamanhosDisponiveisDoProduto(produto).some(
    (item) => normalizar(item) === tamanhoNormalizado,
  );
}
