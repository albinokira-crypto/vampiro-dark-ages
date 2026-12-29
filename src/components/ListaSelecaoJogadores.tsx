import React, { useMemo, useState } from 'react';
import { CheckSquare, MinusSquare, Search, Square, Users } from 'lucide-react';
import type { GrupoJogadorPersonagens } from '../utils/agruparJogadores';

interface ListaSelecaoJogadoresProps {
  grupos: GrupoJogadorPersonagens[];
  selecionadosIds: string[];
  onAlterarSelecionados: (novosIds: string[]) => void;
  deltaXPPreview?: number;
  getDeltaXPPreview?: (personagemId: string) => number;
  bloqueadosIds?: string[];
  getBadgePersonagem?: (personagemId: string) => string | null;
  mostrarSaldo?: boolean;
  titulo?: string;
}

export const ListaSelecaoJogadores: React.FC<ListaSelecaoJogadoresProps> = ({
  grupos,
  selecionadosIds,
  onAlterarSelecionados,
  deltaXPPreview = 0,
  getDeltaXPPreview,
  bloqueadosIds = [],
  getBadgePersonagem,
  mostrarSaldo = false,
  titulo = 'Jogadores da Crônica',
}) => {
  const [busca, setBusca] = useState('');
  const bloqueadosSet = useMemo(() => new Set(bloqueadosIds), [bloqueadosIds]);

  const todosPersonagensIds = useMemo(
    () => grupos.flatMap((g) => g.personagens.map((p) => p.id)),
    [grupos]
  );

  const gruposFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return grupos;
    return grupos.filter((g) => {
      if (g.nomeJogador.toLowerCase().includes(termo)) return true;
      if (g.nick && g.nick.toLowerCase().includes(termo)) return true;
      return g.personagens.some(
        (p) =>
          (p.nome || '').toLowerCase().includes(termo) ||
          (p.cla || '').toLowerCase().includes(termo)
      );
    });
  }, [grupos, busca]);

  const todosMarcados =
    todosPersonagensIds.length > 0 &&
    todosPersonagensIds.every((id) => selecionadosIds.includes(id) || bloqueadosSet.has(id));

  const toggleTodos = () => {
    const fixos = todosPersonagensIds.filter((id) => bloqueadosSet.has(id));
    if (todosMarcados) {
      onAlterarSelecionados(fixos);
    } else {
      onAlterarSelecionados(todosPersonagensIds);
    }
  };

  const toggleGrupoJogador = (grupo: GrupoJogadorPersonagens) => {
    if (grupo.personagens.length === 0) return;
    const idsGrupo = grupo.personagens.map((p) => p.id);
    const idsEditaveis = idsGrupo.filter((id) => !bloqueadosSet.has(id));
    if (idsEditaveis.length === 0) return;
    const todosEditaveisMarcados = idsEditaveis.every((id) => selecionadosIds.includes(id));

    if (todosEditaveisMarcados) {
      onAlterarSelecionados(selecionadosIds.filter((id) => !idsEditaveis.includes(id)));
    } else {
      const conjunto = new Set([...selecionadosIds, ...idsGrupo]);
      onAlterarSelecionados(Array.from(conjunto));
    }
  };

  const togglePersonagem = (personagemId: string) => {
    if (bloqueadosSet.has(personagemId)) return;
    if (selecionadosIds.includes(personagemId)) {
      onAlterarSelecionados(selecionadosIds.filter((id) => id !== personagemId));
    } else {
      onAlterarSelecionados([...selecionadosIds, personagemId]);
    }
  };

  const jogadoresComSelecao = useMemo(
    () =>
      grupos.filter((g) =>
        g.personagens.some((p) => selecionadosIds.includes(p.id) || bloqueadosSet.has(p.id))
      ).length,
    [grupos, selecionadosIds, bloqueadosSet]
  );

  const totalSelecionadosUnicos = useMemo(
    () =>
      todosPersonagensIds.filter((id) => selecionadosIds.includes(id) || bloqueadosSet.has(id))
        .length,
    [todosPersonagensIds, selecionadosIds, bloqueadosSet]
  );

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-[#ef4444]" />
          <span>
            {titulo} ({jogadoresComSelecao} jog. • {totalSelecionadosUnicos}/{todosPersonagensIds.length} fichas)
          </span>
        </span>
        {todosPersonagensIds.length > 0 && (
          <button
            type="button"
            onClick={toggleTodos}
            className="text-xs text-[#a89f91] hover:text-white cursor-pointer underline decoration-dotted"
          >
            {todosMarcados ? 'Desmarcar Todos' : 'Marcar Todos'}
          </button>
        )}
      </div>

      {grupos.length > 4 && (
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-[#706456] absolute left-2.5 top-2.5 pointer-events-none" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Filtrar por nome do jogador ou personagem..."
            className="w-full bg-[#181014] border border-[#3b181b] focus:border-[#d4af37] rounded-xs pl-8 pr-3 py-1.5 text-xs text-[#ded6cb] placeholder-[#706456] focus:outline-hidden"
          />
        </div>
      )}

      <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
        {gruposFiltrados.length === 0 ? (
          <div className="p-4 text-center text-xs text-[#8e8273] italic bg-[#170e13] rounded-xs border border-[#2d1217]">
            Nenhum jogador encontrado na crônica.
          </div>
        ) : (
          gruposFiltrados.map((grupo) => {
            const qtdChars = grupo.personagens.length;
            const marcadosNoGrupo = grupo.personagens.filter(
              (p) => selecionadosIds.includes(p.id) || bloqueadosSet.has(p.id)
            ).length;
            const todosBloqueadosNoGrupo =
              qtdChars > 0 && grupo.personagens.every((p) => bloqueadosSet.has(p.id));
            const todosMarcadosNoGrupo = qtdChars > 0 && marcadosNoGrupo === qtdChars;
            const parcialmenteMarcado = marcadosNoGrupo > 0 && marcadosNoGrupo < qtdChars;
            const algumMarcado = marcadosNoGrupo > 0;

            return (
              <div
                key={grupo.chave}
                className={`rounded-xs border transition-all ${
                  qtdChars === 0
                    ? 'bg-[#120b0e] border-[#251419] opacity-55'
                    : algumMarcado
                      ? 'bg-[#201217] border-[#8b0000] shadow-xs'
                      : 'bg-[#150d11] border-[#2d1217] opacity-80 hover:opacity-100'
                }`}
              >
                {/* Cabeçalho com o NOME DO JOGADOR em destaque */}
                <button
                  type="button"
                  disabled={qtdChars === 0 || todosBloqueadosNoGrupo}
                  onClick={() => toggleGrupoJogador(grupo)}
                  className={`w-full text-left p-2.5 flex items-center justify-between gap-3 ${
                    qtdChars > 0 && !todosBloqueadosNoGrupo ? 'cursor-pointer' : 'cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {qtdChars === 0 ? (
                      <Square className="w-4 h-4 text-[#52463d] shrink-0" />
                    ) : todosMarcadosNoGrupo ? (
                      <CheckSquare className="w-4 h-4 text-[#ef4444] shrink-0" />
                    ) : parcialmenteMarcado ? (
                      <MinusSquare className="w-4 h-4 text-[#d4af37] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[#8e8273] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <span className="text-xs sm:text-sm font-bold text-white truncate block">
                        {grupo.nomeJogador}
                      </span>
                      {qtdChars === 0 && (
                        <span className="text-[10px] text-[#706456] italic block">
                          Nenhuma ficha de personagem criada ainda
                        </span>
                      )}
                    </div>
                  </div>

                  {qtdChars > 0 && (
                    <span className="text-[10px] font-mono text-[#a89f91] shrink-0">
                      {qtdChars === 1
                        ? '1 personagem'
                        : `${marcadosNoGrupo}/${qtdChars} personagens`}
                    </span>
                  )}
                </button>

                {/* Lista dos PERSONAGENS abaixo do nome do jogador */}
                {qtdChars > 0 && (
                  <div className="px-3 pb-2.5 pt-0.5 space-y-1 border-t border-[#2d1217]/70">
                    {grupo.personagens.map((p) => {
                      const charBloqueado = bloqueadosSet.has(p.id);
                      const charMarcado = selecionadosIds.includes(p.id) || charBloqueado;
                      const deltaItem = getDeltaXPPreview ? getDeltaXPPreview(p.id) : deltaXPPreview;
                      const badgeTexto = getBadgePersonagem ? getBadgePersonagem(p.id) : null;
                      const saldoAtual = Number(p.xp?.atual) || 0;
                      const saldoPrevisto = Math.max(0, saldoAtual + deltaItem);

                      // Se o jogador tiver apenas 1 personagem, clicar no bloco também acompanha o jogador automaticamente
                      const onClickPersonagem = () => {
                        if (charBloqueado) return;
                        if (qtdChars === 1) {
                          toggleGrupoJogador(grupo);
                        } else {
                          togglePersonagem(p.id);
                        }
                      };

                      return (
                        <div
                          key={p.id}
                          onClick={onClickPersonagem}
                          className={`flex items-center justify-between gap-2 px-2 py-1.5 rounded-xs transition-colors ${
                            charBloqueado ? 'cursor-default' : 'cursor-pointer'
                          } ${
                            charMarcado
                              ? 'bg-[#2a141c] text-[#ded6cb]'
                              : 'bg-[#120b0f]/70 text-[#8e8273] hover:text-[#ded6cb]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {qtdChars > 1 ? (
                              charMarcado ? (
                                <CheckSquare
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    charBloqueado ? 'text-[#d4af37]' : 'text-[#ef4444]'
                                  }`}
                                />
                              ) : (
                                <Square className="w-3.5 h-3.5 text-[#706456] shrink-0" />
                              )
                            ) : (
                              <span
                                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                  charBloqueado
                                    ? 'bg-[#d4af37]'
                                    : charMarcado
                                      ? 'bg-[#ef4444]'
                                      : 'bg-[#52463d]'
                                }`}
                              />
                            )}
                            <span className="text-xs font-semibold truncate">
                              {p.nome || 'Sem Nome'}
                            </span>
                            {p.cla && (
                              <span className="text-[10px] text-[#8e8273] truncate hidden sm:inline">
                                • {p.cla}
                              </span>
                            )}
                            {badgeTexto && (
                              <span
                                className={`px-1.5 py-0.5 rounded-xs text-[9px] font-bold uppercase tracking-wide shrink-0 border ${
                                  charBloqueado
                                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/70'
                                    : 'bg-amber-950/80 text-amber-300 border-amber-700/70'
                                }`}
                              >
                                {badgeTexto}
                              </span>
                            )}
                          </div>

                          {mostrarSaldo && (
                            <div className="text-right shrink-0 flex items-center gap-1.5">
                              <span className="text-[10px] text-[#8e8273] font-mono">
                                {saldoAtual} XP
                              </span>
                              {charMarcado && deltaItem !== 0 && (
                                <span
                                  className={`text-[11px] font-mono font-bold ${
                                    deltaItem > 0 ? 'text-emerald-400' : 'text-rose-400'
                                  }`}
                                >
                                  → {saldoPrevisto} XP
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
