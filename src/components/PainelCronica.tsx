import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Compass,
  Crown,
  Droplets,
  ExternalLink,
  EyeOff,
  Flame,
  Map as MapIcon,
  MapPin,
  Pencil,
  Plus,
  Search,
  ScrollText,
  Skull,
  Sparkles,
  Swords,
  Trash2,
  UserPlus,
  Users,
  Wand2,
  X,
} from 'lucide-react';
import type {
  CategoriaEstruturaCronica,
  CenarioCronica,
  DadosCronicaMestre,
  EstruturaCronica,
  NpcCronica,
  Personagem,
  User,
} from '../types';
import {
  CATEGORIAS_ESTRUTURA_LISTA,
  MAPA_CATEGORIAS_ESTRUTURA,
  MODELOS_ESTRUTURAS_RAPIDAS,
  STATUS_ESTRUTURA_INFO,
  STATUS_NPC_CRONICA_INFO,
  TIPOS_NPC_CRONICA_INFO,
  criarNpcCronicaBase,
} from '../data/cronica1E';
import { storageService } from '../services/storage';
import {
  IconeEstruturaCronica,
  ModalCenarioCronica,
  ModalEstruturaCronica,
  ModalNpcCronica,
} from './ModaisCronica';
import { ModalGeradorNpc } from './ModalGeradorNpc';

interface PainelCronicaProps {
  usuarioAtual: User;
  personagens: Personagem[];
  onVoltar: () => void;
  onAbrirFicha: (personagemId: string) => void;
  onNpcGeradoGlobal: (npc: Personagem) => void;
  onAtualizarPersonagemGlobal: (personagem: Personagem) => void;
}

export const PainelCronica: React.FC<PainelCronicaProps> = ({
  usuarioAtual,
  personagens,
  onVoltar,
  onAbrirFicha,
  onNpcGeradoGlobal,
  onAtualizarPersonagemGlobal,
}) => {
  const [dadosCronica, setDadosCronica] = useState<DadosCronicaMestre>(() =>
    storageService.getDadosCronicaMestre()
  );
  const [busca, setBusca] = useState('');
  const [visao, setVisao] = useState<'tudo' | 'estruturas' | 'npcs'>('tudo');
  const [filtroCatEstrutura, setFiltroCatEstrutura] = useState<
    CategoriaEstruturaCronica | 'todas'
  >('todas');
  const [filtroEstruturaNpcs, setFiltroEstruturaNpcs] = useState<string>('todas');

  // Modais
  const [modalCenarioAberto, setModalCenarioAberto] = useState<{
    cenario: CenarioCronica | null;
  } | null>(null);
  const [modalEstruturaAberto, setModalEstruturaAberto] = useState<{
    estrutura: EstruturaCronica | null;
    categoriaInicial?: CategoriaEstruturaCronica;
  } | null>(null);
  const [modalNpcAberto, setModalNpcAberto] = useState<{
    npc: NpcCronica | null;
    estruturaPadraoId?: string;
  } | null>(null);
  const [modalGeradorNpcEstruturaId, setModalGeradorNpcEstruturaId] = useState<
    string | null
  >(null);
  const [imagemZoom, setImagemZoom] = useState<{ src: string; titulo: string } | null>(
    null
  );

  useEffect(() => {
    let ativo = true;
    storageService
      .carregarCronicaRemota(usuarioAtual)
      .then((remoto) => {
        if (ativo && Array.isArray(remoto?.cenarios)) {
          setDadosCronica(remoto);
        }
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [usuarioAtual]);

  const persistirCronica = async (novoEstado: DadosCronicaMestre) => {
    setDadosCronica(novoEstado);
    try {
      await storageService.salvarCronicaMestre(novoEstado, usuarioAtual);
    } catch {
      // Fallback já gravado em localStorage
    }
  };

  const cenarios = useMemo(
    () => dadosCronica.cenarios || [],
    [dadosCronica.cenarios]
  );
  const cenarioAtivo = useMemo(() => {
    if (cenarios.length === 0) return null;
    return (
      cenarios.find((c) => c.id === dadosCronica.cenarioAtivoId) || cenarios[0]
    );
  }, [cenarios, dadosCronica.cenarioAtivoId]);

  const mapaPersonagensPorId = useMemo(() => {
    const mapa = new Map<string, Personagem>();
    personagens.forEach((p) => mapa.set(p.id, p));
    return mapa;
  }, [personagens]);

  const atualizarCenarioAtivo = (
    updater: (prev: CenarioCronica) => CenarioCronica
  ) => {
    if (!cenarioAtivo) return;
    const agora = new Date().toISOString();
    persistirCronica({
      ...dadosCronica,
      cenarios: cenarios.map((c) =>
        c.id === cenarioAtivo.id ? { ...updater(c), atualizadoEm: agora } : c
      ),
    });
  };

  // ==================== HANDLERS DE CENÁRIO ====================
  const handleSelecionarCenario = (id: string) => {
    setFiltroCatEstrutura('todas');
    setFiltroEstruturaNpcs('todas');
    setBusca('');
    persistirCronica({
      ...dadosCronica,
      cenarioAtivoId: id,
    });
  };

  const handleSalvarCenario = (cenarioSalvo: CenarioCronica) => {
    const existe = cenarios.some((c) => c.id === cenarioSalvo.id);
    const novosCenarios = existe
      ? cenarios.map((c) => (c.id === cenarioSalvo.id ? cenarioSalvo : c))
      : [...cenarios, cenarioSalvo];

    persistirCronica({
      cenarioAtivoId: cenarioSalvo.id,
      cenarios: novosCenarios,
    });
    setModalCenarioAberto(null);
  };

  const handleExcluirCenario = (cenario: CenarioCronica) => {
    if (
      !confirm(
        `Deseja excluir o cenário "${cenario.nome}" com suas ${cenario.estruturas.length} estruturas e ${cenario.npcs.length} NPCs?`
      )
    ) {
      return;
    }
    const restantes = cenarios.filter((c) => c.id !== cenario.id);
    persistirCronica({
      cenarioAtivoId: restantes[0]?.id,
      cenarios: restantes,
    });
  };

  // ==================== HANDLERS DE ESTRUTURA ====================
  const handleSalvarEstrutura = (estruturaSalva: EstruturaCronica) => {
    if (!cenarioAtivo) return;
    atualizarCenarioAtivo((cen) => {
      const existe = cen.estruturas.some((e) => e.id === estruturaSalva.id);
      return {
        ...cen,
        estruturas: existe
          ? cen.estruturas.map((e) =>
              e.id === estruturaSalva.id ? estruturaSalva : e
            )
          : [...cen.estruturas, estruturaSalva],
      };
    });
    setModalEstruturaAberto(null);
  };

  const handleExcluirEstrutura = (estrutura: EstruturaCronica) => {
    if (
      !confirm(
        `Deseja remover "${estrutura.nome}" deste cenário? (Os NPCs ligados ficarão como Itinerantes no cenário.)`
      )
    ) {
      return;
    }
    atualizarCenarioAtivo((cen) => ({
      ...cen,
      estruturas: cen.estruturas.filter((e) => e.id !== estrutura.id),
      npcs: cen.npcs.map((n) =>
        n.estruturaId === estrutura.id ? { ...n, estruturaId: '' } : n
      ),
    }));
  };

  // ==================== HANDLERS DE NPC ====================
  const sincronizarNpcCronicaComFichaVinculada = async (
    npc: NpcCronica,
    liberarOverride?: boolean
  ) => {
    if (!npc.personagemId) return;
    const ficha = mapaPersonagensPorId.get(npc.personagemId);
    if (!ficha || ficha.morteFinalDiablerie) return;
    const agoraIso = npc.atualizadoEm || new Date().toISOString();
    const liberar =
      liberarOverride !== undefined ? liberarOverride : Boolean(npc.disponivelDiablerie);

    const atualizada: Personagem = {
      ...ficha,
      nome: npc.nome?.trim() || ficha.nome,
      cla: npc.claOuAfiliacao?.trim() || ficha.cla,
      geracao: npc.geracao?.trim() || ficha.geracao,
      conceito: npc.tituloOuFuncao?.trim() || ficha.conceito,
      foto: npc.foto !== undefined ? (npc.foto || undefined) : ficha.foto,
      disponivelDiablerie: liberar,
      updatedAt: agoraIso,
    };
    await storageService.salvarPersonagem(atualizada);
    onAtualizarPersonagemGlobal(atualizada);
  };

  const handleSalvarNpc = async (npcSalvo: NpcCronica) => {
    if (!cenarioAtivo) return;
    const npcComTs: NpcCronica = {
      ...npcSalvo,
      atualizadoEm: new Date().toISOString(),
    };
    atualizarCenarioAtivo((cen) => {
      const existe = cen.npcs.some((n) => n.id === npcComTs.id);
      return {
        ...cen,
        npcs: existe
          ? cen.npcs.map((n) => (n.id === npcComTs.id ? npcComTs : n))
          : [...cen.npcs, npcComTs],
      };
    });
    setModalNpcAberto(null);
    if (npcComTs.personagemId) {
      await sincronizarNpcCronicaComFichaVinculada(npcComTs);
    }
  };

  const handleAlternarDiablerieNpcCronica = async (npc: NpcCronica) => {
    if (!cenarioAtivo) return;
    const fichaVinculada = npc.personagemId
      ? mapaPersonagensPorId.get(npc.personagemId)
      : undefined;
    if (npc.morteFinalDiablerie || fichaVinculada?.morteFinalDiablerie) {
      return;
    }
    const estadoAtual = fichaVinculada
      ? Boolean(fichaVinculada.disponivelDiablerie ?? npc.disponivelDiablerie)
      : Boolean(npc.disponivelDiablerie);
    const novoEstado = !estadoAtual;
    const agora = new Date().toISOString();

    const npcAtualizado: NpcCronica = {
      ...npc,
      nome:
        fichaVinculada &&
        (Date.parse(fichaVinculada.updatedAt || '') || 0) >
          (Date.parse(npc.atualizadoEm || '') || 0)
          ? fichaVinculada.nome
          : npc.nome,
      disponivelDiablerie: novoEstado,
      geracao: npc.geracao || fichaVinculada?.geracao || (novoEstado ? '12ª Geração' : ''),
      atualizadoEm: agora,
    };

    atualizarCenarioAtivo((cen) => ({
      ...cen,
      npcs: cen.npcs.map((item) => (item.id === npc.id ? npcAtualizado : item)),
    }));

    if (npc.personagemId) {
      await sincronizarNpcCronicaComFichaVinculada(npcAtualizado, novoEstado);
    }
  };

  const handleExcluirNpc = (npc: NpcCronica) => {
    if (!confirm(`Remover "${npc.nome}" deste cenário?`)) return;
    atualizarCenarioAtivo((cen) => ({
      ...cen,
      npcs: cen.npcs.filter((n) => n.id !== npc.id),
    }));
  };

  const handleVincularNpcGerado = (npcFicha: Personagem) => {
    onNpcGeradoGlobal(npcFicha);
    if (cenarioAtivo) {
      const tracosAparencia = [
        npcFicha.aparencia?.raca,
        npcFicha.aparencia?.cabelos ? `Cabelos: ${npcFicha.aparencia.cabelos}` : '',
        npcFicha.aparencia?.olhos ? `Olhos: ${npcFicha.aparencia.olhos}` : '',
      ]
        .filter(Boolean)
        .join(' • ');
      const tracosPersonalidade = [npcFicha.natureza, npcFicha.comportamento]
        .filter(Boolean)
        .join(' / ');

      const disciplinasTexto = (npcFicha.disciplinas || [])
        .filter((d) => (d.nivel || 0) > 0)
        .map((d) => `${d.nome} ${d.nivel}`)
        .join(', ');

      const novoNpcCronica = criarNpcCronicaBase({
        nome: npcFicha.nome,
        tituloOuFuncao: npcFicha.conceito || 'Cainita da Crônica',
        tipo: 'cainita',
        claOuAfiliacao: npcFicha.cla || '',
        geracao: npcFicha.geracao || '12ª Geração',
        disciplinasCronica: disciplinasTexto,
        disponivelDiablerie: Boolean(npcFicha.disponivelDiablerie),
        morteFinalDiablerie: npcFicha.morteFinalDiablerie,
        estruturaId:
          modalGeradorNpcEstruturaId && modalGeradorNpcEstruturaId !== '__nenhuma__'
            ? modalGeradorNpcEstruturaId
            : '',
        status: npcFicha.morteFinalDiablerie ? 'morto' : 'ativo',
        aparencia: tracosAparencia,
        personalidade: tracosPersonalidade,
        objetivoOuSegredo:
          npcFicha.biografia?.objetivos ||
          npcFicha.biografia?.historia ||
          npcFicha.biografia?.preludio ||
          '',
        foto: npcFicha.foto || '',
        personagemId: npcFicha.id,
      });
      atualizarCenarioAtivo((cen) => ({
        ...cen,
        npcs: [...cen.npcs, novoNpcCronica],
      }));
    }
    setModalGeradorNpcEstruturaId(null);
  };

  // ==================== FILTROS ====================
  const estruturasFiltradas = useMemo(() => {
    if (!cenarioAtivo) return [];
    const termo = busca.trim().toLowerCase();
    return cenarioAtivo.estruturas.filter((est) => {
      if (filtroCatEstrutura !== 'todas' && est.categoria !== filtroCatEstrutura) {
        return false;
      }
      if (!termo) return true;
      return (
        est.nome.toLowerCase().includes(termo) ||
        (est.bairroOuRegiao || '').toLowerCase().includes(termo) ||
        (est.controlador || '').toLowerCase().includes(termo) ||
        (est.descricao || '').toLowerCase().includes(termo) ||
        (est.segredosMestre || '').toLowerCase().includes(termo) ||
        (est.categoriaCustom || '').toLowerCase().includes(termo)
      );
    });
  }, [cenarioAtivo, busca, filtroCatEstrutura]);

  const npcsFiltrados = useMemo(() => {
    if (!cenarioAtivo) return [];
    const termo = busca.trim().toLowerCase();
    return cenarioAtivo.npcs.filter((npc) => {
      if (filtroEstruturaNpcs === '__itinerante__' && npc.estruturaId) {
        return false;
      }
      if (
        filtroEstruturaNpcs !== 'todas' &&
        filtroEstruturaNpcs !== '__itinerante__' &&
        npc.estruturaId !== filtroEstruturaNpcs
      ) {
        return false;
      }
      if (!termo) return true;
      return (
        npc.nome.toLowerCase().includes(termo) ||
        (npc.tituloOuFuncao || '').toLowerCase().includes(termo) ||
        (npc.claOuAfiliacao || '').toLowerCase().includes(termo) ||
        (npc.aparencia || '').toLowerCase().includes(termo) ||
        (npc.personalidade || '').toLowerCase().includes(termo) ||
        (npc.objetivoOuSegredo || '').toLowerCase().includes(termo)
      );
    });
  }, [cenarioAtivo, busca, filtroEstruturaNpcs]);

  const mapaEstruturasPorId = useMemo(() => {
    const mapa = new Map<string, EstruturaCronica>();
    if (cenarioAtivo) {
      cenarioAtivo.estruturas.forEach((e) => mapa.set(e.id, e));
    }
    return mapa;
  }, [cenarioAtivo]);

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Cabeçalho Principal da Aba Crônica */}
      <div className="bg-[#120a0e] border border-[#3b181b] p-4 sm:p-5 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#241318] border border-[#522228] rounded-xs text-[#d4af37] shadow-inner">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-gothic font-black text-[#d4af37] tracking-wider uppercase">
              Crônica &amp; Cenários (Mestre)
            </h2>
            <p className="text-xs text-[#8e8273] font-serif">
              Monte cidades, feudos, edifícios medievais (casas, tavernas, hospitais, elísios...) e gerencie seus NPCs em sigilo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setModalCenarioAberto({ cenario: null })}
            className="px-3.5 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs bg-[#8b0000] hover:bg-[#a30d12] text-white border border-red-600/80 flex items-center gap-1.5 cursor-pointer shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Cenário</span>
          </button>
          <button
            type="button"
            onClick={onVoltar}
            className="px-3.5 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs bg-[#1b1115] hover:bg-[#2b161d] text-[#ded6cb] hover:text-white border border-[#3b181b] flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#d4af37]" />
            <span>Voltar às Fichas</span>
          </button>
        </div>
      </div>

      {/* Seletor de Cenários Criados */}
      {cenarios.length > 0 && (
        <div className="bg-[#120a0e] border border-[#2d1217] rounded-sm p-3 flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-gothic uppercase tracking-wider text-[#a89f91] font-bold mr-1">
            Cenários ({cenarios.length}):
          </span>
          {cenarios.map((cen) => {
            const ativo = cenarioAtivo?.id === cen.id;
            return (
              <button
                key={cen.id}
                type="button"
                onClick={() => handleSelecionarCenario(cen.id)}
                className={`px-3 py-1.5 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider border cursor-pointer transition-all flex items-center gap-2 ${
                  ativo
                    ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_12px_rgba(212,175,55,0.3)]'
                    : 'bg-[#1a0f14] text-[#ded6cb] hover:text-white border-[#3b181b] hover:border-[#8b0000]'
                }`}
              >
                <MapPin className="w-3.5 h-3.5 shrink-0" />
                <span>{cen.nome}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.2 rounded-xs ${
                    ativo
                      ? 'bg-black/20 text-black'
                      : 'bg-[#12090d] text-[#a89f91] border border-[#2d1217]'
                  }`}
                >
                  {cen.estruturas.length}L • {cen.npcs.length}N
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Estado Vazio: Nenhum cenário criado */}
      {!cenarioAtivo ? (
        <div className="bg-[#120a0e] border border-[#3b181b] rounded-sm p-8 sm:p-12 text-center space-y-4 shadow-xl">
          <div className="flex justify-center">
            <div className="p-4 rounded-full bg-[#1e1015] border border-[#522228]">
              <Compass className="w-10 h-10 text-[#d4af37]" />
            </div>
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="text-lg font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
              Nenhum Cenário Criado Ainda
            </h3>
            <p className="text-xs text-[#a89f91] font-serif leading-relaxed">
              Crie o primeiro cenário da sua crônica (uma cidade, feudo ou vila medieval) para organizar casas, tavernas, hospitais, elísios e os NPCs que habitam cada local.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalCenarioAberto({ cenario: null })}
            className="px-5 py-2.5 bg-[#8b0000] hover:bg-[#a30d12] text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs inline-flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Criar Primeiro Cenário</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Card Resumo / Mapa do Cenário Ativo */}
          <div className="bg-[#130b0f] border border-[#4a1e25] rounded-sm overflow-hidden shadow-xl">
            {cenarioAtivo.imagemMapa && (
              <div
                onClick={() =>
                  setImagemZoom({
                    src: cenarioAtivo.imagemMapa || '',
                    titulo: cenarioAtivo.nome,
                  })
                }
                className="relative h-44 sm:h-60 bg-[#0b0608] border-b border-[#3b181b] cursor-zoom-in group overflow-hidden"
                title="Clique para ampliar o mapa do cenário"
              >
                <img
                  src={cenarioAtivo.imagemMapa}
                  alt={cenarioAtivo.nome}
                  className="w-full h-full object-cover opacity-85 group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#130b0f] via-transparent to-black/30" />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-xs bg-black/75 border border-[#522228] text-[10px] font-mono text-[#d4af37] flex items-center gap-1">
                  <MapIcon className="w-3 h-3" /> Clique para ampliar mapa
                </span>
              </div>
            )}

            <div className="p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl sm:text-2xl font-gothic font-black text-[#d4af37] uppercase tracking-wider">
                      {cenarioAtivo.nome}
                    </h3>
                    <span
                      className={`px-2 py-0.5 rounded-xs text-[10px] font-bold uppercase border ${
                        STATUS_ESTRUTURA_INFO[cenarioAtivo.status || 'normal'].badgeClass
                      }`}
                    >
                      {STATUS_ESTRUTURA_INFO[cenarioAtivo.status || 'normal'].label}
                    </span>
                    {cenarioAtivo.epocaOuRegiao && (
                      <span className="px-2 py-0.5 rounded-xs bg-[#1e1116] border border-[#4a2228] text-[11px] font-mono text-[#e7dfd5]">
                        {cenarioAtivo.epocaOuRegiao}
                      </span>
                    )}
                  </div>
                  {cenarioAtivo.suseranoOuPrincipe && (
                    <p className="text-xs text-amber-300/90 flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span>
                        Domínio / Regência:{' '}
                        <strong className="text-white">
                          {cenarioAtivo.suseranoOuPrincipe}
                        </strong>
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setModalCenarioAberto({ cenario: cenarioAtivo })}
                    className="px-3 py-1.5 text-xs bg-[#1c1015] hover:bg-[#2c1720] border border-[#522228] text-[#d4af37] hover:text-white rounded-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Editar Cenário</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExcluirCenario(cenarioAtivo)}
                    className="px-2.5 py-1.5 text-xs bg-[#260c11] hover:bg-red-900 border border-red-800/80 text-red-300 hover:text-white rounded-xs flex items-center gap-1 cursor-pointer transition-colors"
                    title="Excluir cenário"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {(cenarioAtivo.resumoSituacao ||
                cenarioAtivo.boatosAtuais ||
                cenarioAtivo.notasGerais) && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#2d1217]">
                  {cenarioAtivo.resumoSituacao && (
                    <div className="bg-[#0e080b] border border-[#2d1217] rounded-xs p-3 space-y-1">
                      <span className="text-[10px] font-gothic font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-1">
                        <ScrollText className="w-3 h-3" /> Situação do Cenário
                      </span>
                      <p className="text-xs text-[#ded6cb] font-serif whitespace-pre-line leading-relaxed">
                        {cenarioAtivo.resumoSituacao}
                      </p>
                    </div>
                  )}

                  {cenarioAtivo.boatosAtuais && (
                    <div className="bg-[#0e080b] border border-[#2d1217] rounded-xs p-3 space-y-1">
                      <span className="text-[10px] font-gothic font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                        <Flame className="w-3 h-3" /> Boatos &amp; Ganchos
                      </span>
                      <p className="text-xs text-[#ded6cb] font-serif whitespace-pre-line leading-relaxed">
                        {cenarioAtivo.boatosAtuais}
                      </p>
                    </div>
                  )}

                  {cenarioAtivo.notasGerais && (
                    <div className="bg-[#160a0f] border border-red-900/50 rounded-xs p-3 space-y-1">
                      <span className="text-[10px] font-gothic font-bold uppercase tracking-wider text-red-300 flex items-center gap-1">
                        <EyeOff className="w-3 h-3" /> Segredos do Mestre
                      </span>
                      <p className="text-xs text-[#e2d4d8] font-serif whitespace-pre-line leading-relaxed">
                        {cenarioAtivo.notasGerais}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Barra de Navegação e Busca dentro do Cenário */}
          <div className="bg-[#120a0e] border border-[#2d1217] rounded-sm p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setVisao('tudo')}
                className={`px-3 py-1.5 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
                  visao === 'tudo'
                    ? 'bg-[#8b0000] text-white border-[#ef4444]'
                    : 'bg-[#1a0f14] text-[#a89f91] hover:text-white border-[#3b181b]'
                }`}
              >
                Tudo
              </button>
              <button
                type="button"
                onClick={() => setVisao('estruturas')}
                className={`px-3 py-1.5 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 ${
                  visao === 'estruturas'
                    ? 'bg-[#8b0000] text-white border-[#ef4444]'
                    : 'bg-[#1a0f14] text-[#a89f91] hover:text-white border-[#3b181b]'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Edifícios &amp; Estruturas ({cenarioAtivo.estruturas.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setVisao('npcs')}
                className={`px-3 py-1.5 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider border cursor-pointer transition-colors flex items-center gap-1.5 ${
                  visao === 'npcs'
                    ? 'bg-[#8b0000] text-white border-[#ef4444]'
                    : 'bg-[#1a0f14] text-[#a89f91] hover:text-white border-[#3b181b]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>NPCs ({cenarioAtivo.npcs.length})</span>
              </button>
            </div>

            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#706456] absolute left-3 top-2" />
              <input
                type="search"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar edifício, NPC, bairro, clã ou segredo..."
                className="w-full bg-[#181014] border border-[#3b181b] focus:border-[#d4af37] rounded-xs pl-9 pr-3 py-1.5 text-xs text-white placeholder-[#706456] focus:outline-none"
              />
            </div>
          </div>

          {/* ==================== SEÇÃO: EDIFÍCIOS E ESTRUTURAS ==================== */}
          {(visao === 'tudo' || visao === 'estruturas') && (
            <div className="space-y-4">
              <div className="bg-[#120a0e] border border-[#2d1217] rounded-sm p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2d1217] pb-2.5">
                  <div>
                    <h3 className="text-sm sm:text-base font-gothic font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#ef4444]" />
                      <span>Edifícios &amp; Estruturas de {cenarioAtivo.nome}</span>
                    </h3>
                    <p className="text-[11px] text-[#8e8273]">
                      Clique em um modelo rápido para criar ou cadastre qualquer local personalizado.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setModalEstruturaAberto({ estrutura: null, categoriaInicial: 'casa' })
                    }
                    className="px-3.5 py-1.5 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs bg-[#8b0000] hover:bg-[#a30d12] text-white border border-red-600/80 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nova Estrutura</span>
                  </button>
                </div>

                {/* Atalhos rápidos por tipo medieval */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono uppercase text-[#8e8273] mr-1">
                    Criar rápido:
                  </span>
                  {MODELOS_ESTRUTURAS_RAPIDAS.map((catId) => {
                    const info = MAPA_CATEGORIAS_ESTRUTURA[catId];
                    return (
                      <button
                        key={catId}
                        type="button"
                        onClick={() =>
                          setModalEstruturaAberto({
                            estrutura: null,
                            categoriaInicial: catId,
                          })
                        }
                        className="px-2 py-1 rounded-xs bg-[#181014] hover:bg-[#27151c] border border-[#3b181b] hover:border-[#d4af37] text-[11px] text-[#ded6cb] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <IconeEstruturaCronica
                          categoria={catId}
                          className="w-3 h-3 text-[#d4af37]"
                        />
                        <span>+ {info.label.split(' / ')[0]}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Filtro por categoria */}
                {cenarioAtivo.estruturas.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#241116]">
                    <span className="text-[10px] font-mono uppercase text-[#8e8273] mr-1">
                      Filtrar:
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiltroCatEstrutura('todas')}
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs border cursor-pointer ${
                        filtroCatEstrutura === 'todas'
                          ? 'bg-[#d4af37] text-black border-[#d4af37]'
                          : 'bg-[#181014] text-[#a89f91] border-[#3b181b]'
                      }`}
                    >
                      Todas ({cenarioAtivo.estruturas.length})
                    </button>
                    {CATEGORIAS_ESTRUTURA_LISTA.filter((cat) =>
                      cenarioAtivo.estruturas.some((e) => e.categoria === cat.id)
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFiltroCatEstrutura(cat.id)}
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs border cursor-pointer ${
                          filtroCatEstrutura === cat.id
                            ? 'bg-[#d4af37] text-black border-[#d4af37]'
                            : 'bg-[#181014] text-[#a89f91] border-[#3b181b] hover:text-white'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {estruturasFiltradas.length === 0 ? (
                <div className="bg-[#120a0e] border border-[#2d1217] rounded-sm p-6 text-center text-xs text-[#8e8273] italic">
                  {cenarioAtivo.estruturas.length === 0
                    ? 'Nenhuma estrutura cadastrada neste cenário. Use os botões acima para adicionar casas, tavernas, hospitais, elísios ou qualquer outro local.'
                    : 'Nenhuma estrutura encontrada para o filtro informado.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {estruturasFiltradas.map((est) => {
                    const infoCat =
                      MAPA_CATEGORIAS_ESTRUTURA[est.categoria] ||
                      MAPA_CATEGORIAS_ESTRUTURA.outro;
                    const labelCat =
                      est.categoria === 'outro' && est.categoriaCustom
                        ? est.categoriaCustom
                        : infoCat.label;
                    const infoStatus = STATUS_ESTRUTURA_INFO[est.status];
                    const npcsDoLocal = cenarioAtivo.npcs.filter(
                      (n) => n.estruturaId === est.id
                    );

                    return (
                      <div
                        key={est.id}
                        className="bg-[#130b0f] border border-[#3b181b] hover:border-[#63262c] rounded-sm flex flex-col justify-between overflow-hidden shadow-lg transition-colors"
                      >
                        <div>
                          {est.imagem && (
                            <div
                              onClick={() =>
                                setImagemZoom({
                                  src: est.imagem || '',
                                  titulo: est.nome,
                                })
                              }
                              className="h-32 bg-[#0a0608] border-b border-[#2d1217] cursor-zoom-in overflow-hidden"
                              title="Clique para ampliar imagem"
                            >
                              <img
                                src={est.imagem}
                                alt={est.nome}
                                className="w-full h-full object-cover opacity-90 hover:scale-[1.03] transition-transform"
                              />
                            </div>
                          )}

                          <div className="p-4 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <div
                                  className={`p-1.5 rounded-xs border shrink-0 ${infoCat.iconeBgClass}`}
                                >
                                  <IconeEstruturaCronica
                                    categoria={est.categoria}
                                    className="w-4 h-4"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <h4 className="text-sm sm:text-base font-gothic font-bold text-[#d4af37] truncate">
                                    {est.nome}
                                  </h4>
                                  <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                                    <span
                                      className={`px-1.5 py-0.2 rounded-xs text-[9px] font-bold uppercase border ${infoCat.badgeClass}`}
                                    >
                                      {labelCat}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.2 rounded-xs text-[9px] font-bold uppercase border ${infoStatus.badgeClass}`}
                                    >
                                      {infoStatus.label}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setModalEstruturaAberto({ estrutura: est })
                                  }
                                  className="p-1 rounded-xs bg-[#1c1015] hover:bg-[#2b1620] border border-[#3b181b] text-[#d4af37] hover:text-white cursor-pointer"
                                  title="Editar estrutura"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleExcluirEstrutura(est)}
                                  className="p-1 rounded-xs bg-[#260c11] hover:bg-red-900 border border-red-800/70 text-red-300 hover:text-white cursor-pointer"
                                  title="Excluir estrutura"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {(est.bairroOuRegiao || est.controlador) && (
                              <div className="text-[11px] text-[#a89f91] flex flex-wrap gap-x-3 gap-y-0.5">
                                {est.bairroOuRegiao && (
                                  <span>
                                    <strong className="text-[#cfc6ba]">Local:</strong>{' '}
                                    {est.bairroOuRegiao}
                                  </span>
                                )}
                                {est.controlador && (
                                  <span>
                                    <strong className="text-[#cfc6ba]">Domínio:</strong>{' '}
                                    {est.controlador}
                                  </span>
                                )}
                              </div>
                            )}

                            {est.descricao && (
                              <p className="text-xs text-[#ded6cb] font-serif leading-relaxed whitespace-pre-line">
                                {est.descricao}
                              </p>
                            )}

                            {est.segredosMestre && (
                              <div className="bg-[#180a0f] border border-red-900/50 rounded-xs p-2 space-y-0.5">
                                <span className="text-[9px] font-gothic font-bold uppercase tracking-wider text-red-300 flex items-center gap-1">
                                  <EyeOff className="w-3 h-3" /> Segredos do Mestre
                                </span>
                                <p className="text-[11px] text-[#e4d2d7] font-serif whitespace-pre-line">
                                  {est.segredosMestre}
                                </p>
                              </div>
                            )}

                            {/* NPCs presentes neste edifício */}
                            <div className="pt-2 border-t border-[#261217] space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-gothic uppercase tracking-wider text-[#a89f91] font-bold">
                                  NPCs neste local ({npcsDoLocal.length})
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setModalNpcAberto({
                                        npc: null,
                                        estruturaPadraoId: est.id,
                                      })
                                    }
                                    className="px-2 py-0.5 text-[10px] font-bold bg-[#1d1117] hover:bg-[#311822] border border-[#522228] text-[#d4af37] hover:text-white rounded-xs flex items-center gap-1 cursor-pointer"
                                    title="Adicionar NPC rápido neste local"
                                  >
                                    <UserPlus className="w-3 h-3" />
                                    <span>+ NPC</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setModalGeradorNpcEstruturaId(est.id)}
                                    className="px-1.5 py-0.5 text-[10px] font-bold bg-[#1e1125] hover:bg-[#311a3d] border border-purple-700/70 text-purple-200 rounded-xs flex items-center gap-1 cursor-pointer"
                                    title="Gerar ficha completa de NPC para este local"
                                  >
                                    <Wand2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {npcsDoLocal.length > 0 && (
                                <div className="flex flex-wrap gap-1.5">
                                  {npcsDoLocal.map((npc) => {
                                    const infoSt = STATUS_NPC_CRONICA_INFO[npc.status];
                                    return (
                                      <button
                                        key={npc.id}
                                        type="button"
                                        onClick={() => setModalNpcAberto({ npc })}
                                        className="px-2 py-0.5 rounded-xs bg-[#1b1015] hover:bg-[#2a151e] border border-[#3b181b] hover:border-[#d4af37] text-[11px] text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                                        title="Clique para editar ou ver detalhes do NPC"
                                      >
                                        <span className="font-semibold truncate max-w-[140px]">
                                          {npc.nome}
                                        </span>
                                        {npc.status !== 'ativo' && (
                                          <span
                                            className={`px-1 rounded-xs text-[8px] uppercase border ${infoSt.badgeClass}`}
                                          >
                                            {infoSt.label}
                                          </span>
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==================== SEÇÃO: NPCS DO CENÁRIO ==================== */}
          {(visao === 'tudo' || visao === 'npcs') && (
            <div className="space-y-4">
              <div className="bg-[#120a0e] border border-[#2d1217] rounded-sm p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2d1217] pb-2.5">
                  <div>
                    <h3 className="text-sm sm:text-base font-gothic font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#ef4444]" />
                      <span>NPCs de {cenarioAtivo.nome}</span>
                    </h3>
                    <p className="text-[11px] text-[#8e8273]">
                      Crie NPCs rápidos de cena ou gere uma ficha completa vinculada ao cenário e às estruturas.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                    <button
                      type="button"
                      onClick={() => setModalNpcAberto({ npc: null })}
                      className="px-3.5 py-1.5 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs bg-[#8b0000] hover:bg-[#a30d12] text-white border border-red-600/80 flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Novo NPC Rápido</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalGeradorNpcEstruturaId('__nenhuma__')}
                      className="px-3.5 py-1.5 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs bg-[#26122f] hover:bg-[#381a45] text-purple-200 hover:text-white border border-purple-700/80 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Gerar Ficha NPC</span>
                    </button>
                  </div>
                </div>

                {/* Filtro por Estrutura onde o NPC está */}
                {cenarioAtivo.npcs.length > 0 && cenarioAtivo.estruturas.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-mono uppercase text-[#8e8273] mr-1">
                      Filtrar por Local:
                    </span>
                    <button
                      type="button"
                      onClick={() => setFiltroEstruturaNpcs('todas')}
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs border cursor-pointer ${
                        filtroEstruturaNpcs === 'todas'
                          ? 'bg-[#d4af37] text-black border-[#d4af37]'
                          : 'bg-[#181014] text-[#a89f91] border-[#3b181b]'
                      }`}
                    >
                      Todos ({cenarioAtivo.npcs.length})
                    </button>
                    {cenarioAtivo.estruturas.map((est) => (
                      <button
                        key={est.id}
                        type="button"
                        onClick={() => setFiltroEstruturaNpcs(est.id)}
                        className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs border cursor-pointer ${
                          filtroEstruturaNpcs === est.id
                            ? 'bg-[#d4af37] text-black border-[#d4af37]'
                            : 'bg-[#181014] text-[#a89f91] border-[#3b181b] hover:text-white'
                        }`}
                      >
                        {est.nome}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setFiltroEstruturaNpcs('__itinerante__')}
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-xs border cursor-pointer ${
                        filtroEstruturaNpcs === '__itinerante__'
                          ? 'bg-[#d4af37] text-black border-[#d4af37]'
                          : 'bg-[#181014] text-[#a89f91] border-[#3b181b] hover:text-white'
                      }`}
                    >
                      Itinerantes
                    </button>
                  </div>
                )}
              </div>

              {npcsFiltrados.length === 0 ? (
                <div className="bg-[#120a0e] border border-[#2d1217] rounded-sm p-6 text-center text-xs text-[#8e8273] italic">
                  {cenarioAtivo.npcs.length === 0
                    ? 'Nenhum NPC adicionado a este cenário ainda.'
                    : 'Nenhum NPC encontrado para a busca ou filtro selecionado.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {npcsFiltrados.map((npc) => {
                    const infoTipo = TIPOS_NPC_CRONICA_INFO[npc.tipo];
                    const infoStatus = STATUS_NPC_CRONICA_INFO[npc.status];
                    const estruturaVinculada = npc.estruturaId
                      ? mapaEstruturasPorId.get(npc.estruturaId)
                      : null;
                    const fichaVinculada = npc.personagemId
                      ? mapaPersonagensPorId.get(npc.personagemId)
                      : null;
                    const fichaMaisRecente =
                      fichaVinculada &&
                      (Date.parse(fichaVinculada.updatedAt || '') || 0) >=
                        (Date.parse(npc.atualizadoEm || '') || 0);
                    const nomeExibido =
                      fichaMaisRecente && fichaVinculada?.nome
                        ? fichaVinculada.nome
                        : npc.nome;
                    const fotoExibida =
                      fichaMaisRecente && fichaVinculada?.foto
                        ? fichaVinculada.foto
                        : npc.foto || fichaVinculada?.foto;
                    const morteEternaNpc =
                      npc.morteFinalDiablerie || fichaVinculada?.morteFinalDiablerie;
                    const alvoDiablerieAtivo =
                      !morteEternaNpc &&
                      Boolean(
                        fichaVinculada
                          ? fichaVinculada.disponivelDiablerie ?? npc.disponivelDiablerie
                          : npc.disponivelDiablerie
                      );
                    const geracaoExibida =
                      (fichaMaisRecente ? fichaVinculada?.geracao : npc.geracao) ||
                      fichaVinculada?.geracao;
                    const claExibida =
                      (fichaMaisRecente ? fichaVinculada?.cla : npc.claOuAfiliacao) ||
                      npc.claOuAfiliacao;
                    const disciplinasExibidas =
                      npc.disciplinasCronica ||
                      (fichaVinculada?.disciplinas || [])
                        .filter((d) => (d.nivel || 0) > 0)
                        .map((d) => `${d.nome} ${d.nivel}`)
                        .join(', ');

                    return (
                      <div
                        key={npc.id}
                        className={`bg-[#130b0f] border rounded-sm p-4 flex flex-col justify-between gap-3 shadow-lg transition-colors ${
                          morteEternaNpc
                            ? 'border-red-900/80 opacity-85'
                            : alvoDiablerieAtivo
                              ? 'border-purple-600/80 shadow-[0_0_16px_rgba(147,51,234,0.2)]'
                              : 'border-[#3b181b] hover:border-[#63262c]'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2.5">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-12 h-12 rounded-sm bg-[#1c1015] border border-[#4a2228] overflow-hidden shrink-0 flex items-center justify-center">
                                {fotoExibida ? (
                                  <img
                                    src={fotoExibida}
                                    alt={nomeExibido}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <Users className="w-5 h-5 text-[#522228]" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <h4 className="text-sm sm:text-base font-gothic font-bold text-white truncate">
                                  {nomeExibido}
                                </h4>
                                {npc.tituloOuFuncao && (
                                  <p className="text-[11px] text-[#d4af37] font-semibold truncate">
                                    {npc.tituloOuFuncao}
                                  </p>
                                )}
                                <div className="flex items-center gap-1 flex-wrap mt-1">
                                  <span
                                    className={`px-1.5 py-0.2 rounded-xs text-[9px] font-bold uppercase border ${infoTipo.badgeClass}`}
                                  >
                                    {infoTipo.label}
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.2 rounded-xs text-[9px] font-bold uppercase border ${infoStatus.badgeClass}`}
                                  >
                                    {infoStatus.label}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setModalNpcAberto({
                                    npc: fichaMaisRecente && fichaVinculada
                                      ? {
                                          ...npc,
                                          nome: fichaVinculada.nome || npc.nome,
                                          claOuAfiliacao:
                                            fichaVinculada.cla || npc.claOuAfiliacao,
                                          geracao: fichaVinculada.geracao || npc.geracao,
                                          foto: fichaVinculada.foto || npc.foto,
                                          disponivelDiablerie:
                                            fichaVinculada.disponivelDiablerie ??
                                            npc.disponivelDiablerie,
                                        }
                                      : npc,
                                  })
                                }
                                className="p-1 rounded-xs bg-[#1c1015] hover:bg-[#2b1620] border border-[#3b181b] text-[#d4af37] hover:text-white cursor-pointer"
                                title="Editar NPC"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleExcluirNpc(npc)}
                                className="p-1 rounded-xs bg-[#260c11] hover:bg-red-900 border border-red-800/70 text-red-300 hover:text-white cursor-pointer"
                                title="Excluir NPC"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 text-[11px]">
                            {claExibida && (
                              <span className="px-2 py-0.5 rounded-xs bg-[#1a1015] border border-[#3b181b] text-[#ded6cb]">
                                {claExibida}
                              </span>
                            )}
                            {geracaoExibida && (
                              <span className="px-2 py-0.5 rounded-xs bg-purple-950/60 border border-purple-700/60 text-purple-200 font-semibold">
                                {geracaoExibida}
                              </span>
                            )}
                            {estruturaVinculada && (
                              <span className="px-2 py-0.5 rounded-xs bg-[#1f160d] border border-amber-700/60 text-amber-200 flex items-center gap-1">
                                <IconeEstruturaCronica
                                  categoria={estruturaVinculada.categoria}
                                  className="w-3 h-3"
                                />
                                <span>{estruturaVinculada.nome}</span>
                              </span>
                            )}
                          </div>

                          {disciplinasExibidas && (
                            <p className="text-[11px] font-mono text-purple-200 bg-purple-950/35 border border-purple-800/50 rounded-xs px-2 py-1">
                              <strong>Disciplinas:</strong> {disciplinasExibidas}
                            </p>
                          )}

                          {(npc.aparencia || npc.personalidade) && (
                            <div className="text-xs text-[#cfc6ba] font-serif space-y-1">
                              {npc.aparencia && (
                                <p>
                                  <strong className="text-[#a89f91]">Aparência:</strong>{' '}
                                  {npc.aparencia}
                                </p>
                              )}
                              {npc.personalidade && (
                                <p>
                                  <strong className="text-[#a89f91]">Traços:</strong>{' '}
                                  {npc.personalidade}
                                </p>
                              )}
                            </div>
                          )}

                          {npc.objetivoOuSegredo && (
                            <div className="bg-[#180a0f] border border-red-900/50 rounded-xs p-2 space-y-0.5">
                              <span className="text-[9px] font-gothic font-bold uppercase tracking-wider text-red-300 flex items-center gap-1">
                                <Sparkles className="w-3 h-3" /> Objetivo / Segredo
                              </span>
                              <p className="text-[11px] text-[#e4d2d7] font-serif whitespace-pre-line">
                                {npc.objetivoOuSegredo}
                              </p>
                            </div>
                          )}

                          {npc.anotacoesCombate && (
                            <div className="bg-[#0e0a0c] border border-[#3b181b] rounded-xs px-2.5 py-1.5 text-[11px] font-mono text-amber-200 flex items-center gap-1.5">
                              <Swords className="w-3.5 h-3.5 text-[#ef4444] shrink-0" />
                              <span className="truncate">{npc.anotacoesCombate}</span>
                            </div>
                          )}
                        </div>

                        <div className="space-y-1.5 pt-1">
                          {morteEternaNpc ? (
                            <div className="w-full py-1.5 px-2.5 rounded-xs bg-red-950/75 border border-red-700/80 text-[11px] font-gothic font-bold uppercase tracking-wider text-red-200 flex items-center justify-center gap-1.5">
                              <Skull className="w-3.5 h-3.5 text-red-400 shrink-0" />
                              <span className="truncate">
                                Morte Eterna • {morteEternaNpc.diableristaNome}
                              </span>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleAlternarDiablerieNpcCronica(npc)}
                              className={`w-full py-1.5 px-3 rounded-xs border text-[11px] font-gothic font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                                alvoDiablerieAtivo
                                  ? 'bg-purple-950/80 hover:bg-purple-900 border-purple-500 text-purple-100 shadow-[0_0_10px_rgba(147,51,234,0.3)]'
                                  : 'bg-[#190e14] hover:bg-purple-950/50 border-[#4d2027] hover:border-purple-600/70 text-[#d8b4fe]'
                              }`}
                              title={
                                alvoDiablerieAtivo
                                  ? 'Este NPC já aparece para os jogadores na Diablerie. Clique para ocultar.'
                                  : 'Liberar este NPC para aparecer como alvo na janela de Diablerie dos jogadores.'
                              }
                            >
                              <Droplets className="w-3.5 h-3.5 text-red-400 shrink-0" />
                              <span>
                                {alvoDiablerieAtivo
                                  ? 'Alvo Diablerie: Ativo'
                                  : 'Liberar p/ Diablerie'}
                              </span>
                            </button>
                          )}

                          {fichaVinculada && (
                            <button
                              type="button"
                              onClick={() => onAbrirFicha(fichaVinculada.id)}
                              className="w-full py-1.5 px-3 rounded-xs bg-[#221218] hover:bg-[#341922] border border-[#d4af37]/60 text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] hover:text-white flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Abrir Ficha Completa</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== MODAIS ==================== */}
      {modalCenarioAberto && (
        <ModalCenarioCronica
          cenarioInicial={modalCenarioAberto.cenario}
          cenariosExistentes={cenarios}
          onSalvar={handleSalvarCenario}
          onFechar={() => setModalCenarioAberto(null)}
        />
      )}

      {modalEstruturaAberto && cenarioAtivo && (
        <ModalEstruturaCronica
          cenario={cenarioAtivo}
          estruturaInicial={modalEstruturaAberto.estrutura}
          categoriaPreSelecionada={modalEstruturaAberto.categoriaInicial}
          onSalvar={handleSalvarEstrutura}
          onFechar={() => setModalEstruturaAberto(null)}
        />
      )}

      {modalNpcAberto && cenarioAtivo && (
        <ModalNpcCronica
          cenario={cenarioAtivo}
          npcInicial={modalNpcAberto.npc}
          estruturaPadraoId={modalNpcAberto.estruturaPadraoId}
          personagensDisponiveis={personagens}
          onSalvar={handleSalvarNpc}
          onFechar={() => setModalNpcAberto(null)}
        />
      )}

      {modalGeradorNpcEstruturaId !== null && (
        <ModalGeradorNpc
          usuarioAtual={usuarioAtual}
          onFechar={() => setModalGeradorNpcEstruturaId(null)}
          onNpcCriado={handleVincularNpcGerado}
        />
      )}

      {imagemZoom && (
        <div
          onClick={() => setImagemZoom(null)}
          className="fixed inset-0 z-[70] bg-black/92 backdrop-blur-xs flex flex-col items-center justify-center p-4 animate-fadeIn"
        >
          <div className="max-w-5xl w-full flex items-center justify-between mb-2">
            <h4 className="text-sm font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
              {imagemZoom.titulo}
            </h4>
            <button
              type="button"
              onClick={() => setImagemZoom(null)}
              className="p-1.5 text-[#ded6cb] hover:text-white cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <img
            src={imagemZoom.src}
            alt={imagemZoom.titulo}
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] object-contain rounded-sm border border-[#522228] shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
