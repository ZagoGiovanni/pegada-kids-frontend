"use client";

import { useState, useEffect, use, useMemo } from "react";
import { Cabecalho } from "../../../components/Cabecalho";
import { Rodape } from "../../../components/Rodape";
import { ModoChaBanner } from "../../../components/ModoChaBanner";
import { VitrineProdutoCard } from "../../../components/VitrineProdutoCard";
import Link from "next/link";
import { apiFetch } from "../../../lib/api";
import type { Produto } from "../../../lib/types";
import {
  ordenarTamanhos,
  produtoTemTamanho,
  tamanhosDisponiveisDoProduto,
} from "../../../lib/tamanhos";

export default function CategoriaPage({ params }: { params: Promise<{ id: string }> }) {
  const desempacotado = use(params);
  const categoriaId = desempacotado.id;

  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [tamanhoSelecionado, setTamanhoSelecionado] = useState("TODOS");

  useEffect(() => {
    apiFetch('/produtos')
      .then(res => res.json())
      .then((data: Produto[]) => {
        const filtrados = data.filter((p) => 
          p.categoria && p.categoria.toLowerCase() === categoriaId.toLowerCase()
        );
        setProdutos(filtrados);
        setTamanhoSelecionado("TODOS");
        setCarregando(false);
      })
      .catch(() => setCarregando(false));
  }, [categoriaId]);

  const tamanhosDisponiveis = useMemo(
    () =>
      ordenarTamanhos(
        produtos
          .flatMap(tamanhosDisponiveisDoProduto)
          .filter(
            (tamanho, indice, lista) =>
              lista.findIndex(
                (item) =>
                  item.toLocaleUpperCase("pt-BR") === tamanho.toLocaleUpperCase("pt-BR"),
              ) === indice,
          ),
      ),
    [produtos],
  );

  const produtosVisiveis = useMemo(
    () =>
      tamanhoSelecionado === "TODOS"
        ? produtos
        : produtos.filter((produto) => produtoTemTamanho(produto, tamanhoSelecionado)),
    [produtos, tamanhoSelecionado],
  );

  const quantidadePorTamanho = (tamanho: string) =>
    produtos.filter((produto) => produtoTemTamanho(produto, tamanho)).length;

  const tituloDaPagina = categoriaId.charAt(0).toUpperCase() + categoriaId.slice(1);

  return (
    <main className="min-h-screen bg-gray-50 font-sans text-gray-900">
      <Cabecalho />
      <ModoChaBanner />
      
      <div className="max-w-7xl mx-auto p-4 mt-8 min-h-[50vh]">
        <h1 className="text-3xl md:text-5xl font-black text-[#BA68C8] mb-3 text-center drop-shadow-sm">
          {tituloDaPagina === "Exclusivas" ? "Coleção Exclusiva" : `Mundo ${tituloDaPagina}`}
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-center text-sm text-gray-500 md:text-base">
          Encontre a roupinha certa escolhendo o tamanho que você procura.
        </p>

        {carregando ? (
          <div className="text-center pt-20">
            <p className="text-xl text-gray-500 font-bold animate-pulse">Buscando as melhores roupinhas...</p>
          </div>
        ) : produtos.length === 0 ? (
          <div className="text-center bg-white p-12 rounded-3xl shadow-sm border border-gray-100 max-w-2xl mx-auto">
            <span className="text-6xl block mb-6">👕</span>
            <h2 className="text-2xl font-bold text-gray-700">Poxa, ainda não temos roupinhas aqui!</h2>
            <p className="text-gray-500 mt-2 mb-8">Nossa equipe já está preparando novidades incríveis para esta seção.</p>
            <Link href="/" className="bg-[#42D3E5] text-white font-bold px-8 py-3 rounded-full hover:bg-cyan-500 transition-colors">
              Voltar para a Home
            </Link>
          </div>
        ) : (
          <>
            {tamanhosDisponiveis.length > 0 && (
              <section
                aria-label="Filtrar produtos por tamanho"
                className="mx-auto mb-10 max-w-4xl rounded-3xl border border-purple-100 bg-white p-4 shadow-sm md:p-6"
              >
                <div className="mb-4 text-center md:text-left">
                  <h2 className="text-lg font-black text-gray-800">Qual tamanho você procura?</h2>
                  <p className="text-sm text-gray-500">
                    Selecione um tamanho para ver apenas as peças disponíveis.
                  </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2 md:justify-start">
                  <button
                    type="button"
                    onClick={() => setTamanhoSelecionado("TODOS")}
                    aria-pressed={tamanhoSelecionado === "TODOS"}
                    className={`rounded-xl px-4 py-2.5 text-sm font-black transition ${
                      tamanhoSelecionado === "TODOS"
                        ? "bg-[#BA68C8] text-white shadow-md"
                        : "border border-gray-200 bg-gray-50 text-gray-600 hover:border-[#BA68C8] hover:text-[#BA68C8]"
                    }`}
                  >
                    Todos <span className="opacity-75">({produtos.length})</span>
                  </button>

                  {tamanhosDisponiveis.map((tamanho) => (
                    <button
                      key={tamanho}
                      type="button"
                      onClick={() => setTamanhoSelecionado(tamanho)}
                      aria-pressed={tamanhoSelecionado === tamanho}
                      className={`min-w-14 rounded-xl px-4 py-2.5 text-sm font-black transition ${
                        tamanhoSelecionado === tamanho
                          ? "bg-[#BA68C8] text-white shadow-md"
                          : "border border-gray-200 bg-gray-50 text-gray-600 hover:border-[#BA68C8] hover:text-[#BA68C8]"
                      }`}
                    >
                      {tamanho} <span className="opacity-75">({quantidadePorTamanho(tamanho)})</span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <div className="mb-5 flex items-center justify-between border-b border-gray-200 pb-3">
              <p className="text-sm font-bold text-gray-600">
                {tamanhoSelecionado === "TODOS"
                  ? `${produtosVisiveis.length} ${produtosVisiveis.length === 1 ? "produto" : "produtos"}`
                  : `${produtosVisiveis.length} ${produtosVisiveis.length === 1 ? "produto disponível" : "produtos disponíveis"} no tamanho ${tamanhoSelecionado}`}
              </p>
              {tamanhoSelecionado !== "TODOS" && (
                <button
                  type="button"
                  onClick={() => setTamanhoSelecionado("TODOS")}
                  className="text-sm font-black text-[#BA68C8] hover:underline"
                >
                  Limpar filtro
                </button>
              )}
            </div>

            <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,260px))] justify-center gap-6">
              {produtosVisiveis.map((produto) => (
                <VitrineProdutoCard key={produto.id} produto={produto} cor="rosa" />
              ))}
            </div>
          </>
        )}
      </div>

      <Rodape />
    </main>
  );
}
