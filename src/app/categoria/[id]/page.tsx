"use client";

import { useState, useEffect, use, useMemo, useRef } from "react";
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

const TAMANHOS_PADRAO = ["RN", "P", "M", "G", "1", "2", "3", "4", "6", "8", "10", "12", "14"];

function rotuloDoTamanho(tamanho: string) {
  return tamanho === "RN" ? "RN (Recém-nascido)" : tamanho;
}

export default function CategoriaPage({ params }: { params: Promise<{ id: string }> }) {
  const desempacotado = use(params);
  const categoriaId = desempacotado.id;

  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [tamanhoSelecionado, setTamanhoSelecionado] = useState("TODOS");
  const [filtroTamanhoAberto, setFiltroTamanhoAberto] = useState(false);
  const filtroTamanhoRef = useRef<HTMLDivElement>(null);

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

  useEffect(() => {
    const fecharAoClicarFora = (event: MouseEvent) => {
      if (!filtroTamanhoRef.current?.contains(event.target as Node)) {
        setFiltroTamanhoAberto(false);
      }
    };

    const fecharComEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFiltroTamanhoAberto(false);
      }
    };

    document.addEventListener("mousedown", fecharAoClicarFora);
    document.addEventListener("keydown", fecharComEscape);

    return () => {
      document.removeEventListener("mousedown", fecharAoClicarFora);
      document.removeEventListener("keydown", fecharComEscape);
    };
  }, []);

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

  const tamanhosDoFiltro = useMemo(() => {
    const tamanhosPadraoNormalizados = new Set(
      TAMANHOS_PADRAO.map((tamanho) => tamanho.toLocaleUpperCase("pt-BR")),
    );
    const tamanhosExtras = tamanhosDisponiveis.filter(
      (tamanho) => !tamanhosPadraoNormalizados.has(tamanho.toLocaleUpperCase("pt-BR")),
    );

    return [...TAMANHOS_PADRAO, ...tamanhosExtras];
  }, [tamanhosDisponiveis]);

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
            <section
              aria-label="Filtros do catálogo"
              className="mb-8 flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#BA68C8]">
                  Filtrar produtos
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Refine a vitrine pelo tamanho disponível.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div ref={filtroTamanhoRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setFiltroTamanhoAberto((aberto) => !aberto)}
                    aria-expanded={filtroTamanhoAberto}
                    aria-controls="opcoes-filtro-tamanho"
                    className="flex min-w-44 items-center justify-between gap-4 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-black text-gray-700 transition hover:border-[#BA68C8] hover:text-[#BA68C8] focus:outline-none focus:ring-2 focus:ring-[#BA68C8]/30"
                  >
                    <span>Tamanho</span>
                    <span className="flex items-center gap-2">
                      {tamanhoSelecionado !== "TODOS" && (
                        <span className="rounded-full bg-[#BA68C8]/10 px-2 py-0.5 text-xs text-[#9C4EAA]">
                          {tamanhoSelecionado}
                        </span>
                      )}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 20 20"
                        fill="none"
                        className={`h-4 w-4 transition-transform ${filtroTamanhoAberto ? "rotate-180" : ""}`}
                      >
                        <path d="m5 7.5 5 5 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </button>

                  {filtroTamanhoAberto && (
                    <div
                      id="opcoes-filtro-tamanho"
                      role="radiogroup"
                      aria-label="Escolha um tamanho"
                      className="absolute right-0 z-30 mt-2 max-h-96 w-72 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={tamanhoSelecionado === "TODOS"}
                        onClick={() => {
                          setTamanhoSelecionado("TODOS");
                          setFiltroTamanhoAberto(false);
                        }}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-gray-700 transition hover:bg-purple-50"
                      >
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          tamanhoSelecionado === "TODOS" ? "border-[#BA68C8]" : "border-gray-300"
                        }`}>
                          {tamanhoSelecionado === "TODOS" && <span className="h-2.5 w-2.5 rounded-full bg-[#BA68C8]" />}
                        </span>
                        <span className="flex-1">Todos os tamanhos</span>
                        <span className="text-xs text-gray-400">{produtos.length}</span>
                      </button>

                      <div className="my-1 border-t border-gray-100" />

                      {tamanhosDoFiltro.map((tamanho) => {
                        const quantidade = quantidadePorTamanho(tamanho);
                        const selecionado = tamanhoSelecionado === tamanho;
                        const indisponivel = quantidade === 0;

                        return (
                          <button
                            key={tamanho}
                            type="button"
                            role="radio"
                            aria-checked={selecionado}
                            disabled={indisponivel}
                            onClick={() => {
                              setTamanhoSelecionado(tamanho);
                              setFiltroTamanhoAberto(false);
                            }}
                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-gray-700 transition enabled:hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                              selecionado ? "border-[#BA68C8]" : "border-gray-300"
                            }`}>
                              {selecionado && <span className="h-2.5 w-2.5 rounded-full bg-[#BA68C8]" />}
                            </span>
                            <span className="flex-1">{rotuloDoTamanho(tamanho)}</span>
                            <span className="text-xs text-gray-400">
                              {indisponivel ? "Indisponível" : quantidade}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {tamanhoSelecionado !== "TODOS" && (
                  <button
                    type="button"
                    onClick={() => setTamanhoSelecionado("TODOS")}
                    className="text-sm font-black text-[#BA68C8] hover:underline"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            </section>

            <div className="mb-5 flex items-center justify-between border-b border-gray-200 pb-3">
              <p className="text-sm font-bold text-gray-600">
                {tamanhoSelecionado === "TODOS"
                  ? `${produtosVisiveis.length} ${produtosVisiveis.length === 1 ? "produto" : "produtos"}`
                  : `${produtosVisiveis.length} ${produtosVisiveis.length === 1 ? "produto disponível" : "produtos disponíveis"} no tamanho ${tamanhoSelecionado}`}
              </p>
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
