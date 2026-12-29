import React, { useMemo } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { OverrideTestePoderDisciplina } from '../types';
import {
  TESTES_DISCIPLINAS_1E,
  aplicarOverridesDisciplinas,
  type DisciplinaTestesInfo,
} from '../data/testesDisciplinas1E';
import { OUTRAS_DISCIPLINAS_TESTES } from '../data/outrasDisciplinas';

interface ModalPoderesDisciplinaFichaProps {
  nomeDisciplina: string;
  nivelEfetivo: number;
  nivelPermanente: number;
  overrides?: Record<string, OverrideTestePoderDisciplina>;
  onFechar: () => void;
}

const normalizarTexto = (txt: string) =>
  (txt || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

export const ModalPoderesDisciplinaFicha: React.FC<ModalPoderesDisciplinaFichaProps> = ({
  nomeDisciplina,
  nivelEfetivo,
  nivelPermanente,
  overrides,
  onFechar,
}) => {
  const disciplinaInfo: DisciplinaTestesInfo | null = useMemo(() => {
    const todas = aplicarOverridesDisciplinas(
      [...TESTES_DISCIPLINAS_1E, ...OUTRAS_DISCIPLINAS_TESTES],
      overrides
    );
    const alvo = normalizarTexto(nomeDisciplina);
    const alvoSemParen = alvo.replace(/\(.*?\)/g, '').trim();

    return (
      todas.find((d) => {
        const nomeNorm = normalizarTexto(d.nome);
        const nomeBase = nomeNorm.replace(/\(.*?\)/g, '').trim();
        const idNorm = normalizarTexto(d.id);
        return nomeNorm === alvo || nomeBase === alvoSemParen || idNorm === alvoSemParen;
      }) ||
      todas.find((d) => {
        const nomeNorm = normalizarTexto(d.nome);
        return alvoSemParen.length >= 3 && (nomeNorm.includes(alvoSemParen) || alvo.includes(nomeNorm));
      }) ||
      null
    );
  }, [nomeDisciplina, overrides]);

  const poderesPossudos = useMemo(() => {
    if (!disciplinaInfo) return [];
    return disciplinaInfo.poderes
      .filter((p) => p.nivel >= 1 && p.nivel <= nivelEfetivo)
      .sort((a, b) => a.nivel - b.nivel);
  }, [disciplinaInfo, nivelEfetivo]);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 animate-fadeIn"
    >
      <div className="w-full max-w-lg max-h-[88vh] bg-[#120a0e] border border-[#d4af37]/70 rounded-sm shadow-2xl flex flex-col overflow-hidden text-[#ded6cb]">
        {/* Cabeçalho */}
        <div className="bg-[#180e13] px-4 py-3 border-b border-[#3b181b] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Sparkles className="w-4 h-4 text-[#d4af37] shrink-0" />
              <h3 className="text-base font-gothic font-bold uppercase tracking-wider text-[#d4af37] truncate">
                {nomeDisciplina}
              </h3>
              <span className="px-2 py-0.5 rounded-xs bg-purple-950 border border-purple-600 text-purple-200 font-mono text-[11px] font-bold">
                Nv. {nivelEfetivo}
              </span>
            </div>
            <p className="text-[11px] text-[#a89f91] mt-0.5">
              {nivelEfetivo > nivelPermanente
                ? `Níveis ativos: 1 até ${nivelEfetivo} (permanente: ${nivelPermanente}, bônus Diablerie ativo)`
                : `Exibindo apenas os níveis que o personagem possui (1 até ${nivelEfetivo})`}
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="text-[#8e8273] hover:text-white p-1 cursor-pointer shrink-0"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de Poderes */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {!disciplinaInfo ? (
            <div className="bg-[#180f14] border border-[#3b181b] rounded-xs p-4 text-xs text-[#a89f91] italic text-center">
              Esta disciplina personalizada ainda não possui poderes cadastrados no catálogo de testes.
            </div>
          ) : poderesPossudos.length === 0 ? (
            <div className="bg-[#180f14] border border-[#3b181b] rounded-xs p-4 text-xs text-[#a89f91] italic text-center">
              O personagem possui nível {nivelEfetivo}, mas nenhum poder de nível 1 a {nivelEfetivo} foi encontrado.
            </div>
          ) : (
            poderesPossudos.map((p, idx) => (
              <div
                key={`${p.nivel}_${p.nomePoder}_${idx}`}
                className="bg-[#180f14] border border-[#3b181b] rounded-xs p-3 space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs sm:text-sm font-gothic font-bold text-white leading-snug">
                    Nível {p.nivel} — {p.nomePoder}
                  </span>
                  {p.dificuldade && (
                    <span className="px-1.5 py-0.5 rounded-xs bg-purple-950/80 border border-purple-700/70 text-purple-200 font-mono text-[10px] font-bold shrink-0">
                      Dif: {p.dificuldade}
                    </span>
                  )}
                </div>

                {p.paradaDados && (
                  <div className="text-[11px] font-mono text-amber-300 bg-[#110a0d] border border-[#2d1217] rounded-xs px-2 py-1">
                    <strong>Teste:</strong> {p.paradaDados}
                  </div>
                )}

                {(p.custo || p.duracao) && (
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-mono text-[#c7bdb1]">
                    {p.custo && (
                      <span className="px-1.5 py-0.5 rounded-xs bg-[#1e1217] border border-[#3b181b]">
                        Custo: {p.custo}
                      </span>
                    )}
                    {p.duracao && (
                      <span className="px-1.5 py-0.5 rounded-xs bg-[#1e1217] border border-[#3b181b]">
                        Duração: {p.duracao}
                      </span>
                    )}
                  </div>
                )}

                {p.efeito && (
                  <p className="text-xs text-[#ded6cb] font-serif leading-relaxed">
                    {p.efeito}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        {/* Rodapé */}
        <div className="bg-[#180e13] px-4 py-2.5 border-t border-[#3b181b] flex justify-end">
          <button
            type="button"
            onClick={onFechar}
            className="px-4 py-1.5 text-xs font-gothic font-bold uppercase tracking-wider bg-[#241318] hover:bg-[#381b23] border border-[#522228] text-[#d4af37] hover:text-white rounded-xs cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
