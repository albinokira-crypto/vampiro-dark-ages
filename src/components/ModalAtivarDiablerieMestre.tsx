import React, { useEffect, useMemo, useState } from 'react';
import type { DiablerieAtiva, Personagem, User } from '../types';
import { storageService } from '../services/storage';
import { CLAS_DARK_AGES_1E, DISCIPLINAS_LIVRO_1E } from '../data/darkAges1e';
import {
  criarSnapshotDiablerie,
  extrairNumeroGeracao,
  NOMES_ATRIBUTOS_1E,
  NOMES_HABILIDADES_1E,
} from '../data/diablerie';
import { Check, Droplets, Plus, Search, ShieldAlert, Skull, Trash2, X } from 'lucide-react';
import { ModalAvisoMorteEterna } from './ModalAvisoMorteEterna';

interface ModalAtivarDiablerieMestreProps {
  ficha: Personagem;
  usuarioAtual: User;
  onFechar: () => void;
  onAtivar: (diablerieAtiva: DiablerieAtiva, reduzirGeracao: boolean) => void;
}

export const ModalAtivarDiablerieMestre: React.FC<ModalAtivarDiablerieMestreProps> = ({
  ficha,
  usuarioAtual,
  onFechar,
  onAtivar,
}) => {
  const isMestre = usuarioAtual.role === 'mestre';
  const [aba, setAba] = useState<'cronica' | 'manual'>('cronica');
  const [carregandoAlvos, setCarregandoAlvos] = useState<boolean>(!isMestre);
  const [mostrarAvisoMorteEterna, setMostrarAvisoMorteEterna] = useState<boolean>(false);
  const [executandoConsumo, setExecutandoConsumo] = useState<boolean>(false);
  const [personagens, setPersonagens] = useState<Personagem[]>(() =>
    isMestre
      ? storageService.getPersonagens().filter((p) => p.id !== ficha.id && !p.morteFinalDiablerie)
      : []
  );
  const [busca, setBusca] = useState('');
  const [alvoSelecionadoId, setAlvoSelecionadoId] = useState<string>('');
  const [reduzirGeracaoPref, setReduzirGeracaoPref] = useState<boolean>(true);

  // Campos do modo manual (alvo avulso)
  const [manualNome, setManualNome] = useState('');
  const [manualCla, setManualCla] = useState(CLAS_DARK_AGES_1E[0]?.nome || 'Brujah');
  const [manualGeracao, setManualGeracao] = useState('9ª Geração');
  const [manualAtributos, setManualAtributos] = useState<Record<string, number>>({
    forca: 1,
    destreza: 1,
    vigor: 1,
    carisma: 1,
    manipulacao: 1,
    aparencia: 1,
    percepcao: 1,
    inteligencia: 1,
    raciocinio: 1,
  });
  const [manualHabilidades, setManualHabilidades] = useState<Record<string, number>>({});
  const [manualDisciplinas, setManualDisciplinas] = useState<{ nome: string; nivel: number }[]>([]);
  const [novaHabKey, setNovaHabKey] = useState<string>('prontidao');
  const [novaHabNivel, setNovaHabNivel] = useState<number>(3);
  const [novaDiscNome, setNovaDiscNome] = useState<string>(DISCIPLINAS_LIVRO_1E[0] || 'Potência');
  const [novaDiscNivel, setNovaDiscNivel] = useState<number>(2);

  useEffect(() => {
    let ativo = true;
    Promise.all([
      storageService.carregarNpcsDiablerie(usuarioAtual.id),
      storageService.sincronizarPersonagensRemotos(usuarioAtual),
    ]).then(([npcsDiab, personagensCronica]) => {
      if (!ativo) return;
      const mapa = new Map<string, Personagem>();
      if (isMestre) {
        personagensCronica.forEach((p) => {
          if (p.id !== ficha.id && !p.morteFinalDiablerie) {
            mapa.set(p.id, p);
          }
        });
        npcsDiab.forEach((npc) => {
          if (npc.id !== ficha.id && !npc.morteFinalDiablerie) {
            const existente = mapa.get(npc.id);
            mapa.set(
              npc.id,
              existente
                ? {
                    ...existente,
                    nome: npc.nome || existente.nome,
                    cla: npc.cla || existente.cla,
                    geracao: npc.geracao || existente.geracao,
                    conceito: npc.conceito || existente.conceito,
                    disponivelDiablerie: true,
                  }
                : npc
            );
          }
        });
      } else {
        npcsDiab.forEach((p) => {
          if (p.id !== ficha.id && !p.morteFinalDiablerie) {
            mapa.set(p.id, p);
          }
        });
        personagensCronica.forEach((p) => {
          if (p.id !== ficha.id && p.tipo === 'jogador' && !p.morteFinalDiablerie) {
            mapa.set(p.id, p);
          }
        });
      }
      setPersonagens(Array.from(mapa.values()));
      setCarregandoAlvos(false);
    });
    return () => {
      ativo = false;
    };
  }, [usuarioAtual, ficha.id, isMestre]);

  // Ordena NPCs de Diablerie primeiro, depois NPCs, depois personagens de jogadores
  const alvosOrdenados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const filtrados = personagens.filter((p) => {
      if (!termo) return true;
      return (
        (p.nome || '').toLowerCase().includes(termo) ||
        (p.cla || '').toLowerCase().includes(termo) ||
        (p.geracao || '').toLowerCase().includes(termo) ||
        (p.conceito || '').toLowerCase().includes(termo) ||
        (p.jogador || '').toLowerCase().includes(termo)
      );
    });

    const prioridade = (p: Personagem) => {
      const txt = `${p.jogador || ''} ${p.conceito || ''}`.toLowerCase();
      if (p.disponivelDiablerie || txt.includes('diablerie')) return 0;
      if (p.tipo === 'npc') return 1;
      return 2;
    };

    return filtrados.sort((a, b) => {
      const pa = prioridade(a);
      const pb = prioridade(b);
      if (pa !== pb) return pa - pb;
      return (a.nome || '').localeCompare(b.nome || '', 'pt-BR');
    });
  }, [personagens, busca]);

  const alvoCronicaSelecionado = useMemo(
    () => personagens.find((p) => p.id === alvoSelecionadoId) || null,
    [personagens, alvoSelecionadoId]
  );

  // Constrói o alvo efetivo (da crônica ou manual) para prévia
  const alvoMontado: Personagem | null = useMemo(() => {
    if (aba === 'cronica') {
      return alvoCronicaSelecionado;
    }
    if (!manualNome.trim()) return null;
    return {
      ...ficha,
      id: 'manual_diab_alvo',
      nome: manualNome.trim(),
      cla: manualCla,
      geracao: manualGeracao,
      atributos: manualAtributos as Personagem['atributos'],
      habilidades: manualHabilidades as Personagem['habilidades'],
      disciplinas: manualDisciplinas.map((d, i) => ({
        id: `m_disc_${i}`,
        nome: d.nome,
        nivel: d.nivel,
      })),
    };
  }, [
    aba,
    alvoCronicaSelecionado,
    manualNome,
    manualCla,
    manualGeracao,
    manualAtributos,
    manualHabilidades,
    manualDisciplinas,
    ficha,
  ]);

  const geracaoAtualNum = extrairNumeroGeracao(ficha.geracao);
  const geracaoAlvoNum = alvoMontado ? extrairNumeroGeracao(alvoMontado.geracao) : 12;
  const podeReduzirGeracao = Boolean(alvoMontado && geracaoAlvoNum < geracaoAtualNum);
  const reduzirGeracao = podeReduzirGeracao && reduzirGeracaoPref;

  // Prévia dos traços que o diablerista ganhará temporariamente na noite
  const resumoBeneficios = useMemo(() => {
    if (!alvoMontado) return { atributos: [] as string[], habilidades: [] as string[], disciplinas: [] as string[] };

    const atributos = (Object.keys(NOMES_ATRIBUTOS_1E) as (keyof Personagem['atributos'])[])
      .filter((k) => (Number(alvoMontado.atributos?.[k]) || 0) > (Number(ficha.atributos?.[k]) || 1))
      .map((k) => `${NOMES_ATRIBUTOS_1E[k]} (${ficha.atributos[k]}→${alvoMontado.atributos[k]})`);

    const habilidades = Object.keys(NOMES_HABILIDADES_1E)
      .filter(
        (k) =>
          (Number((alvoMontado.habilidades as Record<string, number>)?.[k]) || 0) >
          (Number((ficha.habilidades as Record<string, number>)?.[k]) || 0)
      )
      .map(
        (k) =>
          `${NOMES_HABILIDADES_1E[k]} (${(ficha.habilidades as Record<string, number>)[k] || 0}→${(alvoMontado.habilidades as Record<string, number>)[k]})`
      );

    const disciplinas = (alvoMontado.disciplinas || [])
      .filter((da) => {
        const perm =
          ficha.disciplinas.find((fd) => fd.nome.trim().toLowerCase() === da.nome.trim().toLowerCase())
            ?.nivel || 0;
        return da.nivel > perm;
      })
      .map((da) => {
        const perm =
          ficha.disciplinas.find((fd) => fd.nome.trim().toLowerCase() === da.nome.trim().toLowerCase())
            ?.nivel || 0;
        return `${da.nome} (${perm}→${da.nivel})`;
      });

    return { atributos, habilidades, disciplinas };
  }, [alvoMontado, ficha]);

  const handleConfirmarConsumoCronica = async () => {
    if (!alvoCronicaSelecionado || executandoConsumo) return;
    setExecutandoConsumo(true);
    const res = await storageService.executarConsumoDiablerie({
      diableristaId: ficha.id,
      diableristaNome: ficha.nome || usuarioAtual.nome,
      diableristaCla: ficha.cla || '',
      alvoId: alvoCronicaSelecionado.id,
      solicitanteId: usuarioAtual.id,
    });
    setExecutandoConsumo(false);

    if (!res.success) {
      alert(res.erro || 'Não foi possível consumir a ficha do alvo no servidor.');
      setMostrarAvisoMorteEterna(false);
      return;
    }

    const snap = criarSnapshotDiablerie(
      alvoCronicaSelecionado,
      usuarioAtual.nome,
      podeReduzirGeracao && reduzirGeracao,
      ficha.geracao
    );
    setMostrarAvisoMorteEterna(false);
    onAtivar(snap, podeReduzirGeracao && reduzirGeracao);
  };

  const handleConfirmar = () => {
    if (!alvoMontado) {
      alert(
        aba === 'cronica'
          ? 'Selecione um Cainita / NPC da crônica para ser o alvo da Diablerie.'
          : 'Informe o nome do alvo avulso da Diablerie.'
      );
      return;
    }
    if (aba === 'cronica' && alvoCronicaSelecionado) {
      setMostrarAvisoMorteEterna(true);
      return;
    }
    const snap = criarSnapshotDiablerie(
      alvoMontado,
      usuarioAtual.nome,
      podeReduzirGeracao && reduzirGeracao,
      ficha.geracao
    );
    onAtivar(snap, podeReduzirGeracao && reduzirGeracao);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-[#12090e] border border-purple-700/80 w-full max-w-2xl rounded-sm shadow-2xl p-5 space-y-4 text-[#ded6cb] max-h-[92vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-purple-900/60 pb-3">
          <div className="flex items-center gap-2.5">
            <Skull className="w-5 h-5 text-purple-400" />
            <div>
              <h3 className="text-base sm:text-lg font-gothic font-bold text-purple-200 uppercase tracking-wider">
                Ativar Noite de Diablerie
              </h3>
              <p className="text-xs text-[#a89f91]">
                Diablerista: <strong className="text-white">{ficha.nome}</strong> ({ficha.cla || 'Sem Clã'} • {ficha.geracao})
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

        {/* Alternador: Alvo da Crônica vs Alvo Avulso (Avulso exclusivo do Mestre) */}
        {isMestre && (
          <div className="grid grid-cols-2 bg-[#1a0d14] p-1 rounded-xs border border-[#3b181b]">
            <button
              type="button"
              onClick={() => setAba('cronica')}
              className={`py-1.5 text-xs font-gothic uppercase tracking-wider rounded-xs cursor-pointer transition-colors ${
                aba === 'cronica'
                  ? 'bg-purple-800 text-white font-bold shadow-xs'
                  : 'text-[#a89f91] hover:text-white'
              }`}
            >
              Selecionar da Crônica / NPCs
            </button>
            <button
              type="button"
              onClick={() => setAba('manual')}
              className={`py-1.5 text-xs font-gothic uppercase tracking-wider rounded-xs cursor-pointer transition-colors ${
                aba === 'manual'
                  ? 'bg-purple-800 text-white font-bold shadow-xs'
                  : 'text-[#a89f91] hover:text-white'
              }`}
            >
              Preencher Alvo Avulso
            </button>
          </div>
        )}

        {(!isMestre || aba === 'cronica') ? (
          <div className="space-y-3">
            {!isMestre && (
              <div className="text-[11px] text-purple-200 bg-purple-950/30 border border-purple-800/60 px-3 py-2 rounded-xs">
                Selecione abaixo um <strong>NPC disponibilizado pelo Mestre para Diablerie</strong> ou{' '}
                <strong>qualquer personagem de jogador</strong> (entre jogadores não precisa de autorização do Mestre).{' '}
                <span className="text-red-300 font-semibold">
                  Ao escolher o alvo, a ficha dele sofrerá a Morte Eterna.
                </span>
              </div>
            )}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#706456] absolute left-3 top-2.5" />
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por nome, clã, jogador, NPC Diablerie ou geração..."
                className="w-full bg-[#181014] border border-[#3b181b] focus:border-purple-500 rounded-xs pl-8 pr-3 py-2 text-xs text-white placeholder-[#706456] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {carregandoAlvos ? (
                <div className="p-4 text-center text-xs text-purple-300 italic bg-[#160c11] rounded-xs border border-[#2d1217]">
                  Carregando alvos disponíveis para Diablerie...
                </div>
              ) : alvosOrdenados.length === 0 ? (
                <div className="p-4 text-center text-xs text-[#8e8273] italic bg-[#160c11] rounded-xs border border-[#2d1217]">
                  {isMestre
                    ? 'Nenhuma ficha viva disponível na crônica. Use a aba "Preencher Alvo Avulso" ou gere um NPC Diablerie no painel.'
                    : 'Nenhum NPC de Diablerie ou outro personagem de jogador vivo disponível no momento.'}
                </div>
              ) : (
                alvosOrdenados.map((p) => {
                  const selecionado = alvoSelecionadoId === p.id;
                  const isNpcDiab = Boolean(
                    p.disponivelDiablerie ||
                      `${p.jogador || ''} ${p.conceito || ''}`.toLowerCase().includes('diablerie')
                  );

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setAlvoSelecionadoId(p.id);
                        setMostrarAvisoMorteEterna(true);
                      }}
                      className={`w-full text-left p-2.5 rounded-xs border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                        selecionado
                          ? 'bg-purple-950/60 border-purple-400 text-white shadow-sm'
                          : 'bg-[#160c11] border-[#2d1217] text-[#ded6cb] hover:border-purple-700/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-bold truncate">
                            {p.nome || 'Sem Nome'}
                          </span>
                          {isNpcDiab && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-purple-900 text-purple-200 border border-purple-500">
                              🩸 NPC Diablerie
                            </span>
                          )}
                          {p.tipo === 'npc' && !isNpcDiab && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-[#3b151c] text-amber-300 border border-[#722f37]">
                              NPC
                            </span>
                          )}
                          {p.tipo === 'jogador' && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold uppercase bg-[#2c1215] text-red-200 border border-[#722f37]">
                              ⚔️ Jogador{p.jogador ? ` • ${p.jogador}` : ''}
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-[#a89f91] block truncate">
                          {p.cla || 'Sem Clã'} • {p.geracao} • {(p.disciplinas || []).map((d) => `${d.nome} ${d.nivel}`).join(', ') || 'Sem disciplinas'}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-purple-300 shrink-0">
                        {selecionado ? 'Selecionado ✓' : 'Escolher'}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          /* MODO MANUAL PARA ALVO AVULSO */
          <div className="space-y-3 bg-[#160c11] border border-[#2d1217] p-3.5 rounded-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[10px] uppercase text-[#a89f91] mb-1">Nome do Alvo *</label>
                <input
                  type="text"
                  value={manualNome}
                  onChange={(e) => setManualNome(e.target.value)}
                  placeholder="Ex: Malakor, Ancião Brujah"
                  className="w-full bg-[#100a0d] border border-[#3b181b] px-2.5 py-1.5 text-xs text-white rounded-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#a89f91] mb-1">Clã</label>
                <select
                  value={manualCla}
                  onChange={(e) => setManualCla(e.target.value)}
                  className="w-full bg-[#100a0d] border border-[#3b181b] px-2.5 py-1.5 text-xs text-white rounded-xs"
                >
                  {CLAS_DARK_AGES_1E.map((c) => (
                    <option key={c.nome} value={c.nome}>{c.nome}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase text-[#a89f91] mb-1">Geração</label>
                <select
                  value={manualGeracao}
                  onChange={(e) => setManualGeracao(e.target.value)}
                  className="w-full bg-[#100a0d] border border-[#3b181b] px-2.5 py-1.5 text-xs text-white rounded-xs"
                >
                  {[12, 11, 10, 9, 8, 7, 6, 5, 4].map((g) => (
                    <option key={g} value={`${g}ª Geração`}>{g}ª Geração</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Atributos do alvo manual */}
            <div>
              <span className="text-[10px] font-bold uppercase text-purple-300 block mb-1.5">
                Atributos do Alvo
              </span>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {(Object.keys(NOMES_ATRIBUTOS_1E) as (keyof Personagem['atributos'])[]).map((k) => (
                  <div key={k} className="flex items-center justify-between bg-[#100a0d] border border-[#2d1217] px-2 py-1 rounded-xs">
                    <span className="text-[11px] truncate">{NOMES_ATRIBUTOS_1E[k]}</span>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={manualAtributos[k] ?? 1}
                      onChange={(e) =>
                        setManualAtributos({ ...manualAtributos, [k]: Math.max(0, Math.min(10, parseInt(e.target.value) || 0)) })
                      }
                      className="w-11 bg-[#181014] border border-[#3b181b] text-center font-mono text-purple-200 rounded-xs py-0.5"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Habilidades relevantes */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-purple-300 block">
                Habilidades Relevantes do Alvo
              </span>
              <div className="flex flex-wrap gap-2 items-center">
                <select
                  value={novaHabKey}
                  onChange={(e) => setNovaHabKey(e.target.value)}
                  className="flex-1 min-w-[160px] bg-[#100a0d] border border-[#3b181b] px-2 py-1 text-xs text-white rounded-xs"
                >
                  {Object.entries(NOMES_HABILIDADES_1E).map(([k, lbl]) => (
                    <option key={k} value={k}>{lbl}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={novaHabNivel}
                  onChange={(e) => setNovaHabNivel(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                  className="w-14 bg-[#100a0d] border border-[#3b181b] px-2 py-1 text-xs text-center text-white rounded-xs"
                />
                <button
                  type="button"
                  onClick={() => setManualHabilidades({ ...manualHabilidades, [novaHabKey]: novaHabNivel })}
                  className="px-2.5 py-1 bg-purple-800 hover:bg-purple-700 text-white text-xs rounded-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Incluir
                </button>
              </div>
              {Object.keys(manualHabilidades).length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {Object.entries(manualHabilidades).map(([k, nv]) => (
                    <span
                      key={k}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-950/60 border border-purple-700 text-[11px] rounded-xs"
                    >
                      {NOMES_HABILIDADES_1E[k] || k}: <strong>{nv}</strong>
                      <button
                        type="button"
                        onClick={() => {
                          const copia = { ...manualHabilidades };
                          delete copia[k];
                          setManualHabilidades(copia);
                        }}
                        className="text-red-400 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Disciplinas do alvo manual */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold uppercase text-purple-300 block">
                Disciplinas do Alvo
              </span>
              <div className="flex flex-wrap gap-2 items-center">
                <select
                  value={novaDiscNome}
                  onChange={(e) => setNovaDiscNome(e.target.value)}
                  className="flex-1 min-w-[160px] bg-[#100a0d] border border-[#3b181b] px-2 py-1 text-xs text-white rounded-xs"
                >
                  {DISCIPLINAS_LIVRO_1E.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={novaDiscNivel}
                  onChange={(e) => setNovaDiscNivel(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                  className="w-14 bg-[#100a0d] border border-[#3b181b] px-2 py-1 text-xs text-center text-white rounded-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    setManualDisciplinas((prev) => {
                      const sem = prev.filter((d) => d.nome !== novaDiscNome);
                      return [...sem, { nome: novaDiscNome, nivel: novaDiscNivel }];
                    })
                  }
                  className="px-2.5 py-1 bg-purple-800 hover:bg-purple-700 text-white text-xs rounded-xs flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Incluir
                </button>
              </div>
              {manualDisciplinas.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {manualDisciplinas.map((d) => (
                    <span
                      key={d.nome}
                      className="inline-flex items-center gap-1 px-2 py-0.5 bg-purple-950/60 border border-purple-700 text-[11px] rounded-xs"
                    >
                      {d.nome} <strong>{d.nivel}</strong>
                      <button
                        type="button"
                        onClick={() =>
                          setManualDisciplinas((prev) => prev.filter((x) => x.nome !== d.nome))
                        }
                        className="text-red-400 hover:text-white cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Prévia dos Bônus da Noite */}
        {alvoMontado && (
          <div className="bg-purple-950/25 border border-purple-700/70 rounded-xs p-3.5 space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-gothic font-bold uppercase text-purple-200 flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-purple-400" />
                Prévia dos Benefícios Temporários desta Noite
              </span>
              <span className="text-[11px] text-[#a89f91]">
                Vítima: <strong className="text-white">{alvoMontado.nome}</strong> ({alvoMontado.geracao})
              </span>
            </div>

            <div className="text-[11px] space-y-1 text-[#ded6cb]">
              <div>
                <strong className="text-purple-300">Atributos superiores:</strong>{' '}
                {resumoBeneficios.atributos.length > 0
                  ? resumoBeneficios.atributos.join(', ')
                  : 'Nenhum atributo do alvo é maior que os atuais.'}
              </div>
              <div>
                <strong className="text-purple-300">Habilidades superiores:</strong>{' '}
                {resumoBeneficios.habilidades.length > 0
                  ? resumoBeneficios.habilidades.join(', ')
                  : 'Nenhuma habilidade do alvo é maior que as atuais.'}
              </div>
              <div>
                <strong className="text-purple-300">Disciplinas disponíveis/superiores:</strong>{' '}
                {resumoBeneficios.disciplinas.length > 0
                  ? resumoBeneficios.disciplinas.join(', ')
                  : 'Nenhuma disciplina nova ou superior.'}
              </div>
            </div>

            {podeReduzirGeracao && (
              <label className="flex items-center gap-2 pt-2 border-t border-purple-900/50 text-xs text-amber-200 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={reduzirGeracao}
                  onChange={(e) => setReduzirGeracaoPref(e.target.checked)}
                  className="accent-purple-600 w-4 h-4 cursor-pointer"
                />
                <span>
                  Reduzir Geração em 1 passo permanentemente ({geracaoAtualNum}ª →{' '}
                  {Math.max(3, geracaoAtualNum - 1)}ª Geração, conforme regra de Diablerie sobre geração menor)
                </span>
              </label>
            )}

            <div className="text-[10px] text-[#a89f91] flex items-start gap-1.5 pt-1">
              <ShieldAlert className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
              <span>
                Os pontos emprestados aparecerão em roxo na ficha por 1 noite e valerão nos cálculos de combate. Apenas o que for comprado com XP (preço de Pontos Bônus) permanecerá após você encerrar a Noite de Diablerie.
              </span>
            </div>
          </div>
        )}

        {/* Rodapé */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#3b181b]">
          <button
            type="button"
            onClick={onFechar}
            className="px-3.5 py-1.5 bg-[#1b1216] hover:bg-[#29161d] border border-[#3b181b] text-xs font-semibold text-[#a89f91] hover:text-white rounded-xs cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirmar}
            disabled={!alvoMontado}
            className="px-4 py-1.5 bg-purple-800 hover:bg-purple-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs flex items-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(168,85,247,0.45)]"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Ativar Noite de Diablerie</span>
          </button>
        </div>
      </div>

      {mostrarAvisoMorteEterna && alvoCronicaSelecionado && (
        <ModalAvisoMorteEterna
          alvoNome={alvoCronicaSelecionado.nome || 'Cainita Sem Nome'}
          alvoCla={alvoCronicaSelecionado.cla}
          alvoGeracao={alvoCronicaSelecionado.geracao}
          diableristaNome={ficha.nome || usuarioAtual.nome}
          carregando={executandoConsumo}
          onCancelar={() => {
            if (!executandoConsumo) setMostrarAvisoMorteEterna(false);
          }}
          onConfirmar={handleConfirmarConsumoCronica}
        />
      )}
    </div>
  );
};
