import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle,
  Lock,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { MetaDisciplinaAdquirida, Personagem } from '../types';
import {
  META_DISCIPLINAS,
  avaliarCompraMetaDisciplina,
  type MetaDisciplinaInfo,
} from '../data/metaDisciplinas';

interface ModalComprarMetaDisciplinaProps {
  ficha: Personagem;
  isMestre: boolean;
  modoEdicaoLivre: boolean;
  onComprar: (
    meta: MetaDisciplinaInfo,
    custoXP: number,
    isCompraGratuita: boolean
  ) => void;
  onFechar: () => void;
}

const OPCOES_DISCIPLINA_FILTRO = [
  'Animalismo',
  'Auspícios',
  'Demência',
  'Dominação',
  'Fortitude',
  'Metamorfose',
  'Mortis',
  'Necromancia',
  'Oblívio',
  'Ofuscação',
  'Potência',
  'Presença',
  'Quimerismo',
  'Quietus',
  'Rapidez',
  'Taumaturgia',
  'Tenebrosidade',
  'Vicissitude',
];

/**
 * Modal de compra de Meta-Disciplinas seguindo as regras oficiais do app:
 * - Proibido na criação inicial da ficha (somente com XP após finalizar, ou Edição Livre do Mestre)
 * - Exige níveis mínimos em todas as disciplinas listadas nos pré-requisitos
 * - Custo em XP = (Soma dos níveis dos pré-requisitos) × 3
 */
export const ModalComprarMetaDisciplina: React.FC<ModalComprarMetaDisciplinaProps> = ({
  ficha,
  isMestre,
  modoEdicaoLivre,
  onComprar,
  onFechar,
}) => {
  const [aba, setAba] = useState<'elegiveis' | 'todas'>('elegiveis');
  const [busca, setBusca] = useState('');
  const [filtroDisc, setFiltroDisc] = useState('todas');

  const isEmCriacao = ficha.tipo !== 'npc' && ficha.criacao?.status === 'em_criacao';
  const compraGratuita = (isMestre && modoEdicaoLivre) || ficha.tipo === 'npc';
  const bloqueadoPorCriacao = isEmCriacao && !isMestre;
  const xpAtual = ficha.xp?.atual || 0;

  const idsAdquiridas = useMemo(
    () =>
      new Set(
        (ficha.metaDisciplinas || []).map((m: MetaDisciplinaAdquirida) => m.id)
      ),
    [ficha.metaDisciplinas]
  );

  const avaliadas = useMemo(() => {
    return META_DISCIPLINAS.map((meta) => ({
      meta,
      avaliacao: avaliarCompraMetaDisciplina(meta, ficha.disciplinas || []),
      jaAdquirida: idsAdquiridas.has(meta.id),
    }));
  }, [ficha.disciplinas, idsAdquiridas]);

  const countElegiveis = useMemo(
    () => avaliadas.filter((item) => item.avaliacao.elegivel && !item.jaAdquirida).length,
    [avaliadas]
  );

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return avaliadas
      .filter((item) => {
        if (aba === 'elegiveis' && !item.avaliacao.elegivel && !item.jaAdquirida) {
          return false;
        }
        if (
          filtroDisc !== 'todas' &&
          !item.meta.prerequisitos.some((pr) =>
            pr.disciplina.toLowerCase().includes(filtroDisc.toLowerCase())
          )
        ) {
          return false;
        }
        if (!q) return true;
        return (
          item.meta.nome.toLowerCase().includes(q) ||
          item.meta.nomeIngles.toLowerCase().includes(q) ||
          item.meta.categoriaTag.toLowerCase().includes(q) ||
          item.meta.efeito.toLowerCase().includes(q) ||
          item.meta.prerequisitos.some((pr) =>
            pr.disciplina.toLowerCase().includes(q)
          )
        );
      })
      .sort((a, b) => {
        if (a.jaAdquirida !== b.jaAdquirida) return a.jaAdquirida ? 1 : -1;
        if (a.avaliacao.elegivel !== b.avaliacao.elegivel) {
          return a.avaliacao.elegivel ? -1 : 1;
        }
        return a.avaliacao.custoXP - b.avaliacao.custoXP;
      });
  }, [avaliadas, aba, filtroDisc, busca]);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
    >
      <div className="w-full max-w-4xl max-h-[92vh] bg-[#120b0f] border border-[#d4af37]/70 rounded-sm shadow-2xl flex flex-col overflow-hidden text-[#ded6cb]">
        {/* Cabeçalho */}
        <div className="bg-[#180e13] px-5 py-3.5 border-b border-[#3b181b] flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-amber-300" />
            <div>
              <h3 className="text-base sm:text-lg font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
                Adquirir Meta-Disciplinas
              </h3>
              <p className="text-[11px] text-[#a89f91]">
                Personagem: <strong className="text-white">{ficha.nome}</strong> • XP Disponível:{' '}
                <strong className="text-amber-300 font-mono">{xpAtual} XP</strong>
                {compraGratuita && (
                  <span className="ml-2 px-1.5 py-0.2 rounded-xs bg-amber-950/70 border border-amber-700 text-[10px] text-amber-200 font-bold">
                    Edição Livre / NPC
                  </span>
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onFechar}
            className="text-[#8e8273] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Regra Canônica de Compra */}
        <div className="bg-[#1a1014] border-b border-[#2d1217] px-5 py-3 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-[11px] font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
              Regra Oficial de Aquisição
            </span>
            <span className="text-[11px] font-mono font-bold text-amber-200 bg-amber-950/80 border border-amber-600/80 px-2 py-0.5 rounded-xs">
              Custo: (Soma dos níveis) × 3 XP
            </span>
          </div>
          <p className="text-[11px] text-[#cfc6ba] font-serif leading-snug">
            Meta-Disciplinas nunca podem ser compradas na criação inicial da ficha. É obrigatório possuir os níveis mínimos em todas as disciplinas listadas nos pré-requisitos antes de comprá-las com XP (ex.: Auspícios 2 + Fortitude 2 = 4 × 3 = 12 XP).
          </p>

          {bloqueadoPorCriacao && (
            <div className="bg-red-950/80 border border-red-700/80 text-red-200 px-3 py-2 rounded-xs text-xs flex items-center gap-2">
              <Lock className="w-4 h-4 text-red-400 shrink-0" />
              <span>
                Esta ficha ainda está <strong>Em Criação</strong>. Finalize e trave a criação inicial com o Mestre antes de comprar Meta-Disciplinas com XP.
              </span>
            </div>
          )}
        </div>

        {/* Abas e Busca */}
        <div className="p-4 bg-[#140c10] border-b border-[#2d1217] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAba('elegiveis')}
                className={`px-3 py-1.5 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs border cursor-pointer transition-colors ${
                  aba === 'elegiveis'
                    ? 'bg-[#8b0000] text-white border-[#ef4444]'
                    : 'bg-[#1a1014] text-[#a89f91] border-[#3b181b] hover:text-white'
                }`}
              >
                Disponíveis p/ Mim ({countElegiveis})
              </button>
              <button
                type="button"
                onClick={() => setAba('todas')}
                className={`px-3 py-1.5 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs border cursor-pointer transition-colors ${
                  aba === 'todas'
                    ? 'bg-[#8b0000] text-white border-[#ef4444]'
                    : 'bg-[#1a1014] text-[#a89f91] border-[#3b181b] hover:text-white'
                }`}
              >
                Catálogo Completo ({META_DISCIPLINAS.length})
              </button>
            </div>

            <div className="relative flex-1 min-w-[210px] max-w-sm">
              <Search className="w-4 h-4 text-[#706456] absolute left-3 top-2" />
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar meta-disciplina, efeito ou disciplina..."
                className="w-full bg-[#1a1115] border border-[#3b181b] focus:border-[#d4af37] rounded-xs pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setFiltroDisc('todas')}
              className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs border cursor-pointer ${
                filtroDisc === 'todas'
                  ? 'bg-[#d4af37] text-black border-[#d4af37]'
                  : 'bg-[#1a1115] text-[#a89f91] border-[#3b181b] hover:text-white'
              }`}
            >
              Todas Disciplinas
            </button>
            {OPCOES_DISCIPLINA_FILTRO.map((disc) => (
              <button
                key={disc}
                type="button"
                onClick={() => setFiltroDisc(disc)}
                className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs border cursor-pointer ${
                  filtroDisc === disc
                    ? 'bg-[#d4af37] text-black border-[#d4af37]'
                    : 'bg-[#1a1115] text-[#a89f91] border-[#3b181b] hover:text-white'
                }`}
              >
                {disc}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de Meta-Disciplinas */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filtradas.length === 0 ? (
            <div className="bg-[#160d11] border border-[#2d1217] rounded-xs p-6 text-center text-xs text-[#8e8273] italic">
              {aba === 'elegiveis'
                ? 'Seu personagem ainda não cumpre os pré-requisitos mínimos de nenhuma nova Meta-Disciplina. Clique em "Catálogo Completo" para ver o que falta evoluir.'
                : 'Nenhuma Meta-Disciplina encontrada para os filtros aplicados.'}
            </div>
          ) : (
            filtradas.map(({ meta, avaliacao, jaAdquirida }) => {
              const temXP = compraGratuita || xpAtual >= avaliacao.custoXP;
              const podeComprar =
                !jaAdquirida &&
                !bloqueadoPorCriacao &&
                avaliacao.elegivel &&
                temXP;

              return (
                <div
                  key={meta.id}
                  className={`rounded-sm border p-3.5 space-y-2.5 transition-colors ${
                    jaAdquirida
                      ? 'bg-[#101c15] border-emerald-700/70'
                      : avaliacao.elegivel
                      ? 'bg-[#160e14] border-amber-700/60 hover:border-[#d4af37]'
                      : 'bg-[#120b0e] border-[#2d1217] opacity-85'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-gothic font-bold text-sm sm:text-base text-[#d4af37]">
                          {meta.nome}
                        </h4>
                        <span className="text-[11px] font-serif italic text-[#8e8273]">
                          ({meta.nomeIngles})
                        </span>
                        <span className="px-1.5 py-0.2 rounded-xs bg-[#241318] border border-[#522228] text-[10px] font-mono text-rose-200">
                          {meta.categoriaTag}
                        </span>
                      </div>

                      {/* Pré-requisitos com indicador individual */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="text-[10px] font-mono uppercase text-[#8e8273]">
                          Pré-requisitos:
                        </span>
                        {avaliacao.detalhesRequisitos.map((det, idx) => (
                          <span
                            key={`${det.requisito.disciplina}_${idx}`}
                            className={`px-2 py-0.5 rounded-xs text-[10px] font-mono border inline-flex items-center gap-1 ${
                              det.atendido
                                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70'
                                : 'bg-red-950/60 text-red-300 border-red-800/70'
                            }`}
                          >
                            {det.atendido && <Check className="w-2.5 h-2.5" />}
                            <span>
                              {det.requisito.disciplina} {det.requisito.nivel}
                            </span>
                            {!det.atendido && (
                              <span className="opacity-75">
                                (tem {det.nivelAtual})
                              </span>
                            )}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-start">
                      <span className="px-2.5 py-1 rounded-xs bg-amber-950/70 border border-amber-700/70 text-xs font-mono font-bold text-amber-200">
                        {avaliacao.custoXP} XP
                      </span>

                      {jaAdquirida ? (
                        <span className="px-3 py-1.5 rounded-xs bg-emerald-900/70 border border-emerald-600 text-xs font-gothic font-bold uppercase text-emerald-200 flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Adquirida
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={!podeComprar}
                          onClick={() =>
                            onComprar(meta, avaliacao.custoXP, compraGratuita)
                          }
                          className={`px-3 py-1.5 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                            podeComprar
                              ? 'bg-[#8b0000] hover:bg-[#a30d12] border border-[#ef4444] text-white cursor-pointer shadow-md'
                              : 'bg-[#1a1114] border border-[#3b181b] text-[#706456] cursor-not-allowed'
                          }`}
                        >
                          {bloqueadoPorCriacao ? (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Em Criação</span>
                            </>
                          ) : !avaliacao.elegivel ? (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Falta Pré-req.</span>
                            </>
                          ) : !temXP ? (
                            <span>Falta XP</span>
                          ) : compraGratuita ? (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Conceder Livre</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Comprar (-{avaliacao.custoXP} XP)</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-sky-300 bg-[#0d080a] border border-[#2d1217] rounded-xs px-2.5 py-1">
                    Ativação / Teste: <strong className="text-white">{meta.paradaOuAtivacao}</strong>
                  </div>

                  <p className="text-xs text-[#ded6cb] font-serif leading-relaxed border-l-2 border-[#522228] pl-2.5">
                    {meta.efeito}
                  </p>
                </div>
              );
            })
          )}
        </div>

        {/* Rodapé */}
        <div className="bg-[#180e13] px-5 py-3 border-t border-[#3b181b] flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#8e8273]">
            Regra: Soma dos níveis dos pré-requisitos × 3 XP
          </span>
          <button
            type="button"
            onClick={onFechar}
            className="px-4 py-1.5 bg-[#1e1317] hover:bg-[#2d1a20] border border-[#522228] text-xs font-semibold text-white rounded-xs cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
