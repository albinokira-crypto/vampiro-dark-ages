import React, { useMemo, useState } from 'react';
import type { Personagem, User } from '../types';
import { storageService } from '../services/storage';
import {
  calcularCustoProximoNivelDiablerie,
  NOMES_ATRIBUTOS_1E,
  NOMES_HABILIDADES_1E,
} from '../data/diablerie';
import { Award, CheckCircle, Search, ShoppingBag, Skull, X } from 'lucide-react';

interface ModalAbsorverDiablerieXPProps {
  ficha: Personagem;
  usuarioAtual: User;
  onFechar: () => void;
  onAtualizarFicha: (fichaAtualizada: Personagem) => void;
}

export const ModalAbsorverDiablerieXP: React.FC<ModalAbsorverDiablerieXPProps> = ({
  ficha,
  usuarioAtual,
  onFechar,
  onAtualizarFicha,
}) => {
  const [busca, setBusca] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);
  const diab = ficha.diablerieAtiva;

  const xpAtual = Number(ficha.xp?.atual) || 0;

  const atributosCompraveis = useMemo(() => {
    if (!diab) return [];
    const termo = busca.trim().toLowerCase();
    return (Object.keys(NOMES_ATRIBUTOS_1E) as (keyof Personagem['atributos'])[])
      .map((chave) => {
        const perm = Number(ficha.atributos?.[chave]) || 1;
        const alvo = Number(diab.atributos?.[chave]) || 0;
        const nome = NOMES_ATRIBUTOS_1E[chave];
        const { custoXP } = calcularCustoProximoNivelDiablerie(ficha, 'atributo', perm);
        return { chave, nome, perm, alvo, custoXP };
      })
      .filter((item) => item.alvo > item.perm)
      .filter((item) => !termo || item.nome.toLowerCase().includes(termo));
  }, [diab, ficha, busca]);

  const habilidadesCompraveis = useMemo(() => {
    if (!diab) return [];
    const termo = busca.trim().toLowerCase();
    return Object.keys(NOMES_HABILIDADES_1E)
      .map((chave) => {
        const perm = Number((ficha.habilidades as Record<string, number>)?.[chave]) || 0;
        const alvo = Number((diab.habilidades as Record<string, number>)?.[chave]) || 0;
        const nome = NOMES_HABILIDADES_1E[chave];
        const { custoXP } = calcularCustoProximoNivelDiablerie(ficha, 'habilidade', perm);
        return { chave, nome, perm, alvo, custoXP };
      })
      .filter((item) => item.alvo > item.perm)
      .filter((item) => !termo || item.nome.toLowerCase().includes(termo));
  }, [diab, ficha, busca]);

  const disciplinasCompraveis = useMemo(() => {
    if (!diab) return [];
    const termo = busca.trim().toLowerCase();
    return (diab.disciplinas || [])
      .map((da) => {
        const existente = ficha.disciplinas.find(
          (fd) => fd.nome.trim().toLowerCase() === da.nome.trim().toLowerCase()
        );
        const perm = existente ? Number(existente.nivel) || 0 : 0;
        const alvo = Number(da.nivel) || 0;
        const { custoXP, isClan } = calcularCustoProximoNivelDiablerie(
          ficha,
          'disciplina',
          perm,
          da.nome
        );
        return { nome: da.nome, perm, alvo, custoXP, isClan: Boolean(isClan) };
      })
      .filter((item) => item.alvo > item.perm)
      .filter((item) => !termo || item.nome.toLowerCase().includes(termo));
  }, [diab, ficha, busca]);

  if (!diab) return null;

  const aplicarCompra = (
    categoria: 'atributo' | 'habilidade' | 'disciplina',
    chaveOuNome: string,
    nomeExibicao: string,
    permAtual: number,
    custoXP: number
  ) => {
    if (xpAtual < custoXP) {
      alert(
        `XP insuficiente! Você tem ${xpAtual} XP disponíveis, mas absorver ${nomeExibicao} (${permAtual} → ${permAtual + 1}) custa ${custoXP} XP pela regra de Pontos Bônus.`
      );
      return;
    }

    const agora = new Date();
    const hora = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const novoNivel = permAtual + 1;
    const linhaHistorico = `- ${custoXP} XP (Diablerie • Pontos Bônus): ${nomeExibicao} ${permAtual} → ${novoNivel} [Alvo: ${diab.alvoNome}] às ${hora}`;

    let atualizada: Personagem = { ...ficha };

    if (categoria === 'atributo') {
      atualizada = {
        ...atualizada,
        atributos: {
          ...atualizada.atributos,
          [chaveOuNome]: novoNivel,
        },
      };
    } else if (categoria === 'habilidade') {
      atualizada = {
        ...atualizada,
        habilidades: {
          ...atualizada.habilidades,
          [chaveOuNome]: novoNivel,
        },
      };
    } else {
      const idx = atualizada.disciplinas.findIndex(
        (d) => d.nome.trim().toLowerCase() === chaveOuNome.trim().toLowerCase()
      );
      const novasDisc = [...atualizada.disciplinas];
      if (idx >= 0) {
        novasDisc[idx] = { ...novasDisc[idx], nivel: novoNivel };
      } else {
        novasDisc.push({
          id: 'disc_diab_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
          nome: chaveOuNome,
          nivel: novoNivel,
        });
      }
      atualizada = {
        ...atualizada,
        disciplinas: novasDisc,
      };
    }

    atualizada = {
      ...atualizada,
      xp: {
        ...atualizada.xp,
        atual: Math.max(0, xpAtual - custoXP),
        totalGasto: (Number(ficha.xp?.totalGasto) || 0) + custoXP,
        historico: linhaHistorico + (ficha.xp?.historico ? '\n' + ficha.xp.historico : ''),
      },
      updatedAt: agora.toISOString(),
    };

    onAtualizarFicha(atualizada);

    storageService.registrarLogAlteracao({
      personagemId: ficha.id,
      personagemNome: ficha.nome,
      jogadorNome: ficha.jogador || usuarioAtual.nome,
      tipo: 'xp',
      descricao: `Compra na Diablerie: ${nomeExibicao} (${permAtual} → ${novoNivel}) por -${custoXP} XP`,
      detalhes: `Alvo: ${diab.alvoNome} | XP Restante: ${xpAtual - custoXP}`,
    });

    setFeedback(`✓ ${nomeExibicao} evoluído permanentemente para ${novoNivel} (-${custoXP} XP)!`);
    setTimeout(() => setFeedback(null), 3500);
  };

  const totalCompravel =
    atributosCompraveis.length + habilidadesCompraveis.length + disciplinasCompraveis.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-[#12090e] border border-purple-700/80 w-full max-w-2xl rounded-sm shadow-2xl p-5 space-y-4 text-[#ded6cb] max-h-[92vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-purple-900/60 pb-3">
          <div className="flex items-center gap-2.5">
            <Skull className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-base sm:text-lg font-gothic font-bold text-purple-200 uppercase tracking-wider">
                Absorver da Diablerie com XP
              </h3>
              <p className="text-xs text-[#a89f91]">
                Vítima: <strong className="text-white">{diab.alvoNome}</strong>
                {diab.alvoCla ? ` (${diab.alvoCla}` : ''}
                {diab.alvoGeracao ? ` • ${diab.alvoGeracao})` : diab.alvoCla ? ')' : ''}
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

        {/* Saldo de XP + Tabela de Pontos Bônus */}
        <div className="bg-[#1a0e16] border border-purple-800/60 rounded-xs p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-[#d4af37]" />
            <span className="text-xs text-[#ded6cb]">
              XP Disponível:{' '}
              <strong className="text-base font-mono text-[#d4af37]">{xpAtual} XP</strong>
            </span>
          </div>
          <span className="text-[10px] text-purple-200 font-mono">
            Regra Bônus: Atributo 5 XP • Habilidade 2 XP • Disciplina (1ª 10 XP / Clã 5 / Outra 7)
          </span>
        </div>

        {feedback && (
          <div className="p-2.5 bg-emerald-950/70 border border-emerald-600 rounded-xs text-xs text-emerald-200 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#706456] absolute left-3 top-2.5" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Filtrar atributo, habilidade ou disciplina do alvo..."
            className="w-full bg-[#181014] border border-[#3b181b] focus:border-purple-500 rounded-xs pl-8 pr-3 py-1.5 text-xs text-white placeholder-[#706456] focus:outline-none"
          />
        </div>

        {totalCompravel === 0 ? (
          <div className="p-5 text-center text-xs text-[#8e8273] italic bg-[#160c11] rounded-xs border border-[#2d1217]">
            Você já absorveu permanentemente ou já possui níveis iguais/superiores em todos os traços disponíveis desta vítima.
          </div>
        ) : (
          <div className="space-y-4 max-h-[52vh] overflow-y-auto pr-1">
            {/* Atributos */}
            {atributosCompraveis.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-gothic font-bold uppercase tracking-wider text-purple-300 border-b border-purple-900/50 pb-1">
                  Atributos do Alvo (5 XP por bolinha)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {atributosCompraveis.map((item) => (
                    <div
                      key={item.chave}
                      className="flex items-center justify-between gap-2 bg-[#160c11] border border-[#2d1217] p-2.5 rounded-xs"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-white block">{item.nome}</span>
                        <span className="text-[10px] text-[#a89f91] font-mono">
                          Atual: {item.perm} → {item.perm + 1} (Alvo: {item.alvo})
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={xpAtual < item.custoXP}
                        onClick={() =>
                          aplicarCompra('atributo', item.chave, item.nome, item.perm, item.custoXP)
                        }
                        className="px-2.5 py-1 bg-purple-800 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-mono font-bold rounded-xs flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>-{item.custoXP} XP</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Habilidades */}
            {habilidadesCompraveis.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-gothic font-bold uppercase tracking-wider text-purple-300 border-b border-purple-900/50 pb-1">
                  Habilidades do Alvo (2 XP por bolinha)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {habilidadesCompraveis.map((item) => (
                    <div
                      key={item.chave}
                      className="flex items-center justify-between gap-2 bg-[#160c11] border border-[#2d1217] p-2.5 rounded-xs"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold text-white block">{item.nome}</span>
                        <span className="text-[10px] text-[#a89f91] font-mono">
                          Atual: {item.perm} → {item.perm + 1} (Alvo: {item.alvo})
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={xpAtual < item.custoXP}
                        onClick={() =>
                          aplicarCompra('habilidade', item.chave, item.nome, item.perm, item.custoXP)
                        }
                        className="px-2.5 py-1 bg-purple-800 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-mono font-bold rounded-xs flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>-{item.custoXP} XP</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Disciplinas */}
            {disciplinasCompraveis.length > 0 && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-gothic font-bold uppercase tracking-wider text-purple-300 border-b border-purple-900/50 pb-1">
                  Disciplinas do Alvo (Regra de Pontos Bônus)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {disciplinasCompraveis.map((item) => (
                    <div
                      key={item.nome}
                      className="flex items-center justify-between gap-2 bg-[#160c11] border border-[#2d1217] p-2.5 rounded-xs"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-white truncate">{item.nome}</span>
                          <span
                            className={`px-1 py-0.2 rounded text-[8px] font-bold uppercase ${
                              item.isClan
                                ? 'bg-amber-950 text-[#d4af37] border border-amber-700'
                                : 'bg-[#25131a] text-[#a89f91] border border-[#3b181b]'
                            }`}
                          >
                            {item.isClan ? 'Clã' : 'Fora'}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#a89f91] font-mono">
                          Atual: {item.perm} → {item.perm + 1} (Alvo: {item.alvo})
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={xpAtual < item.custoXP}
                        onClick={() =>
                          aplicarCompra('disciplina', item.nome, item.nome, item.perm, item.custoXP)
                        }
                        className="px-2.5 py-1 bg-purple-800 hover:bg-purple-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-[11px] font-mono font-bold rounded-xs flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>-{item.custoXP} XP</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-[#3b181b]">
          <button
            type="button"
            onClick={onFechar}
            className="px-4 py-1.5 bg-[#1b1216] hover:bg-[#29161d] border border-[#3b181b] text-xs font-semibold text-white rounded-xs cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
