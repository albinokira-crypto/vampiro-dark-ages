import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Flame,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Skull,
  Sparkles,
  Swords,
  Trash2,
  Zap,
} from 'lucide-react';
import type {
  CategoriaBestiario,
  ConfiguracaoMesa,
  CriaturaBestiarioModelo,
  InstanciaBestiarioAtiva,
  NivelVitalidade,
} from '../types';
import {
  BESTIARIO_DARK_AGES_1E,
  CATEGORIAS_BESTIARIO_INFO,
} from '../data/bestiario1E';
import { storageService } from '../services/storage';
import { VitalidadeSelector } from './VitalidadeSelector';

interface PainelBestiarioProps {
  config: ConfiguracaoMesa;
  onConfigChange: (novaConfig: ConfiguracaoMesa) => void;
  onVoltar: () => void;
}

const CORES_AMEACA: Record<CriaturaBestiarioModelo['nivelAmeaca'], string> = {
  Baixo: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/70',
  Moderado: 'bg-amber-950/70 text-amber-300 border-amber-700/70',
  Alto: 'bg-orange-950/70 text-orange-300 border-orange-700/70',
  Mortal: 'bg-red-950/80 text-red-300 border-red-700/80',
  Lendário: 'bg-purple-950/80 text-purple-200 border-purple-500/80',
};

const CORES_TIPO_DANO: Record<'Contusão' | 'Letal' | 'Agravado', string> = {
  Contusão: 'bg-amber-950/60 text-amber-300 border-amber-700/70',
  Letal: 'bg-red-950/70 text-red-300 border-red-700/70',
  Agravado: 'bg-purple-950/80 text-purple-200 border-purple-500/80',
};

function calcularResumoVitalidade(niveis: NivelVitalidade[]) {
  const danificados = niveis.filter((n) => n.dano !== 'nenhum').length;
  const pior = [...niveis].reverse().find((n) => n.dano !== 'nenhum');
  const pen = pior ? pior.penalidade : '0';
  return {
    danificados,
    total: niveis.length,
    statusTexto: pior ? `${pior.nome}${pior.nome !== pior.penalidade ? ` (${pior.penalidade})` : ''}` : 'Intacto',
    incapacitado: pen === 'Incapaz' || pen === 'Dispersado',
  };
}

function migrarInstanciasLegadas(lista: InstanciaBestiarioAtiva[]): InstanciaBestiarioAtiva[] {
  return lista.map((inst) => {
    const modelo = BESTIARIO_DARK_AGES_1E.find((m) => m.id === inst.modeloId);
    if (!modelo) return inst;
    const semDano = inst.vitalidade.every((v) => v.dano === 'nenhum');
    if (semDano && inst.vitalidade.length !== modelo.vitalidadePadrao.length) {
      return {
        ...inst,
        categoria: modelo.categoria,
        subtitulo: modelo.subtitulo,
        nivelAmeaca: modelo.nivelAmeaca,
        vitalidade: modelo.vitalidadePadrao.map((n) => ({
          id: n.id,
          nome: n.nome,
          penalidade: n.penalidade,
          dano: 'nenhum',
        })),
      };
    }
    return {
      ...inst,
      categoria: modelo.categoria,
    };
  });
}

export const PainelBestiario: React.FC<PainelBestiarioProps> = ({
  config,
  onConfigChange,
  onVoltar,
}) => {
  const [ativos, setAtivos] = useState<InstanciaBestiarioAtiva[]>(() => {
    const iniciais = Array.isArray(config.bestiarioAtivos)
      ? config.bestiarioAtivos
      : storageService.getBestiarioAtivos();
    return migrarInstanciasLegadas(iniciais);
  });
  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<CategoriaBestiario | 'todas'>('todas');
  const [modalInstanciaId, setModalInstanciaId] = useState<string | null>(null);
  const [editandoNomeId, setEditandoNomeId] = useState<string | null>(null);
  const [nomeTemp, setNomeTemp] = useState('');

  const persistirAtivos = (novaLista: InstanciaBestiarioAtiva[]) => {
    setAtivos(novaLista);
    const configBase = storageService.getConfiguracaoMesa();
    const novaConfig: ConfiguracaoMesa = {
      ...configBase,
      ...config,
      bestiarioAtivos: novaLista,
    };
    onConfigChange(novaConfig);
    storageService.salvarBestiarioAtivos(novaLista);
  };

  const criarNovaInstancia = (modelo: CriaturaBestiarioModelo) => {
    const existentesDoModelo = ativos.filter((a) => a.modeloId === modelo.id);
    const sufixo = existentesDoModelo.length > 0 ? ` #${existentesDoModelo.length + 1}` : '';
    const agora = new Date().toISOString();

    const nova: InstanciaBestiarioAtiva = {
      id: 'best_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      modeloId: modelo.id,
      nome: `${modelo.nome}${sufixo}`,
      categoria: modelo.categoria,
      subtitulo: modelo.subtitulo,
      nivelAmeaca: modelo.nivelAmeaca,
      vitalidade: modelo.vitalidadePadrao.map((n) => ({
        id: n.id,
        nome: n.nome,
        penalidade: n.penalidade,
        dano: 'nenhum',
      })),
      forcaDeVontadeAtual: modelo.forcaDeVontadeMax,
      recursoAtual: modelo.recursoMax,
      criadoEm: agora,
      atualizadoEm: agora,
    };

    persistirAtivos([nova, ...ativos]);
    setModalInstanciaId(nova.id);
  };

  const handleSelecionarCatalogo = (modelo: CriaturaBestiarioModelo) => {
    const jaSalvo = ativos.find((a) => a.modeloId === modelo.id);
    if (jaSalvo) {
      setModalInstanciaId(jaSalvo.id);
      return;
    }
    criarNovaInstancia(modelo);
  };

  const atualizarInstancia = (
    instanciaId: string,
    updater: (prev: InstanciaBestiarioAtiva) => InstanciaBestiarioAtiva
  ) => {
    const agora = new Date().toISOString();
    const novaLista = ativos.map((item) =>
      item.id === instanciaId ? { ...updater(item), atualizadoEm: agora } : item
    );
    persistirAtivos(novaLista);
  };

  const handleDeclararMorto = (instancia: InstanciaBestiarioAtiva) => {
    if (
      !confirm(
        `Declarar "${instancia.nome}" como morto / encerrado?\n\nA ficha ativa será removida do combate.`
      )
    ) {
      return;
    }
    const novaLista = ativos.filter((a) => a.id !== instancia.id);
    persistirAtivos(novaLista);
    if (modalInstanciaId === instancia.id) {
      setModalInstanciaId(null);
    }
  };

  const instanciaAberta = useMemo(
    () => ativos.find((a) => a.id === modalInstanciaId) || null,
    [ativos, modalInstanciaId]
  );

  const modeloAberto = useMemo(() => {
    if (!instanciaAberta) return null;
    return BESTIARIO_DARK_AGES_1E.find((m) => m.id === instanciaAberta.modeloId) || null;
  }, [instanciaAberta]);

  const criaturasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return BESTIARIO_DARK_AGES_1E.filter((c) => {
      if (categoriaFiltro !== 'todas' && c.categoria !== categoriaFiltro) return false;
      if (!termo) return true;
      return (
        c.nome.toLowerCase().includes(termo) ||
        c.subtitulo.toLowerCase().includes(termo) ||
        c.disciplinasOuPoderes.some((p) => p.nome.toLowerCase().includes(termo))
      );
    });
  }, [busca, categoriaFiltro]);

  const categoriasOrdenadas = useMemo(
    () =>
      (Object.keys(CATEGORIAS_BESTIARIO_INFO) as CategoriaBestiario[]).sort(
        (a, b) => CATEGORIAS_BESTIARIO_INFO[a].ordem - CATEGORIAS_BESTIARIO_INFO[b].ordem
      ),
    []
  );

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Cabeçalho do Bestiário (Exclusivo Mestre) */}
      <div className="bg-[#120a0e] border border-[#3b181b] p-4 sm:p-5 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-[#241318] border border-[#522228] rounded-xs text-[#ef4444] shadow-inner">
            <Skull className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-gothic font-black text-[#d4af37] tracking-wider uppercase">
              Bestiário do Narrador (1ª Edição)
            </h2>
            <p className="text-xs text-[#8e8273] font-serif">
              Capítulo Nove: Antagonistas — fichas táticas resumidas com vitalidade real e salvamento contínuo.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onVoltar}
          className="px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs bg-[#1b1115] hover:bg-[#2b161d] text-[#ded6cb] hover:text-white border border-[#3b181b] flex items-center gap-1.5 cursor-pointer self-start md:self-auto transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-[#d4af37]" />
          <span>Voltar às Fichas</span>
        </button>
      </div>

      {/* Seção de Inimigos em Combate Salvos */}
      {ativos.length > 0 && (
        <div className="bg-[#15090e] border border-[#6e1a24] rounded-sm p-4 sm:p-5 space-y-3 shadow-lg">
          <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#3b181b] pb-2">
            <div className="flex items-center gap-2">
              <Swords className="w-4 h-4 text-[#ef4444]" />
              <h3 className="text-sm font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
                Inimigos Ativos em Combate ({ativos.length})
              </h3>
            </div>
            <span className="text-[11px] text-[#a89f91]">
              Clique em qualquer ficha para retomar em tela cheia exatamente de onde parou.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {ativos.map((inst) => {
              const resumoVit = calcularResumoVitalidade(inst.vitalidade);
              return (
                <div
                  key={inst.id}
                  onClick={() => setModalInstanciaId(inst.id)}
                  className="bg-[#1b0e14] hover:bg-[#231119] border border-[#4a1e25] hover:border-[#d4af37] rounded-xs p-3.5 cursor-pointer transition-all flex flex-col justify-between gap-2.5 shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-gothic font-bold text-white truncate">
                        {inst.nome}
                      </h4>
                      <p className="text-[11px] text-[#a89f91] truncate">{inst.subtitulo}</p>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded-xs text-[9px] font-bold uppercase border shrink-0 ${
                        CORES_AMEACA[inst.nivelAmeaca]
                      }`}
                    >
                      {inst.nivelAmeaca}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#2c151a] text-[11px]">
                    <span
                      className={`font-mono font-bold ${
                        resumoVit.incapacitado
                          ? 'text-red-400 animate-pulse'
                          : resumoVit.danificados > 0
                          ? 'text-amber-300'
                          : 'text-emerald-400'
                      }`}
                    >
                      {resumoVit.statusTexto} ({resumoVit.danificados}/{resumoVit.total})
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeclararMorto(inst);
                      }}
                      title="Declarar morto e encerrar ficha"
                      className="px-2 py-1 rounded-xs bg-[#12090d] hover:bg-red-950 border border-[#3b181b] hover:border-red-700 text-[10px] text-[#a89f91] hover:text-red-300 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Morreu</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filtros do Catálogo */}
      <div className="bg-[#120a0e] border border-[#2d1217] rounded-sm p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#706456] absolute left-3 top-2.5" />
            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar servidor guerreiro, sedutor, lobisomem, diabrete, fada, aparição..."
              className="w-full bg-[#181014] border border-[#3b181b] focus:border-[#d4af37] rounded-xs pl-9 pr-3 py-2 text-xs text-white placeholder-[#706456] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setCategoriaFiltro('todas')}
            className={`px-2.5 py-1 rounded-xs text-[11px] font-gothic font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
              categoriaFiltro === 'todas'
                ? 'bg-[#8b0000] text-white border-[#ef4444]'
                : 'bg-[#1a0f14] text-[#a89f91] hover:text-white border-[#3b181b]'
            }`}
          >
            Todos ({BESTIARIO_DARK_AGES_1E.length})
          </button>
          {categoriasOrdenadas.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoriaFiltro(cat)}
              className={`px-2.5 py-1 rounded-xs text-[11px] font-gothic font-bold uppercase tracking-wider border cursor-pointer transition-colors ${
                categoriaFiltro === cat
                  ? 'bg-[#8b0000] text-white border-[#ef4444]'
                  : 'bg-[#1a0f14] text-[#a89f91] hover:text-white border-[#3b181b]'
              }`}
            >
              {CATEGORIAS_BESTIARIO_INFO[cat].titulo}
            </button>
          ))}
        </div>
      </div>

      {/* Lista de Antagonistas por Categoria */}
      <div className="space-y-6">
        {categoriasOrdenadas
          .filter((cat) => categoriaFiltro === 'todas' || categoriaFiltro === cat)
          .map((cat) => {
            const lista = criaturasFiltradas.filter((c) => c.categoria === cat);
            if (lista.length === 0) return null;

            return (
              <div key={cat} className="space-y-3">
                <div className="border-b border-[#3b181b] pb-1.5">
                  <h3 className="text-sm sm:text-base font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
                    {CATEGORIAS_BESTIARIO_INFO[cat].titulo}
                  </h3>
                  <p className="text-[11px] text-[#8e8273]">
                    {CATEGORIAS_BESTIARIO_INFO[cat].descricao}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {lista.map((modelo) => {
                    const copiasAtivas = ativos.filter((a) => a.modeloId === modelo.id);
                    const temCopiaSalva = copiasAtivas.length > 0;

                    return (
                      <div
                        key={modelo.id}
                        onClick={() => handleSelecionarCatalogo(modelo)}
                        className={`group rounded-sm border p-4 cursor-pointer transition-all flex flex-col justify-between gap-3 shadow-md ${
                          temCopiaSalva
                            ? 'bg-[#1a0d13] border-[#d4af37]/80 hover:border-[#d4af37] shadow-[0_0_16px_rgba(212,175,55,0.18)]'
                            : 'bg-[#130b0e] border-[#2d1217] hover:border-[#8b0000] hover:bg-[#190e13]'
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="text-sm sm:text-base font-gothic font-bold text-[#d4af37] group-hover:text-white transition-colors">
                                {modelo.nome}
                              </h4>
                              <p className="text-[11px] text-[#a89f91]">{modelo.subtitulo}</p>
                            </div>
                            <span
                              className={`px-1.5 py-0.5 rounded-xs text-[9px] font-bold uppercase border shrink-0 ${
                                CORES_AMEACA[modelo.nivelAmeaca]
                              }`}
                            >
                              {modelo.nivelAmeaca}
                            </span>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1 text-[10px] font-mono">
                            <span className="px-1.5 py-0.5 bg-[#0c0709] border border-[#2d1217] rounded-xs text-sky-300">
                              Inic: {modelo.iniciativaDados}d
                            </span>
                            <span className="px-1.5 py-0.5 bg-[#0c0709] border border-[#2d1217] rounded-xs text-emerald-300">
                              Esq: {modelo.esquivaDados}d
                            </span>
                            <span className="px-1.5 py-0.5 bg-[#0c0709] border border-[#2d1217] rounded-xs text-amber-300">
                              Abs: {modelo.absorcaoDados}d
                            </span>
                            <span className="px-1.5 py-0.5 bg-[#0c0709] border border-[#2d1217] rounded-xs text-red-300">
                              Vit: {modelo.vitalidadePadrao.length}
                            </span>
                          </div>

                          {modelo.disciplinasOuPoderes.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {modelo.disciplinasOuPoderes.slice(0, 4).map((p) => (
                                <span
                                  key={p.nome}
                                  className="px-1.5 py-0.5 rounded-xs text-[10px] bg-[#211119] border border-[#4a2232] text-purple-200"
                                >
                                  {p.nome} {p.nivel}
                                </span>
                              ))}
                              {modelo.disciplinasOuPoderes.length > 4 && (
                                <span className="px-1.5 py-0.5 rounded-xs text-[10px] bg-[#190d12] border border-[#3b181b] text-[#a89f91]">
                                  +{modelo.disciplinasOuPoderes.length - 4}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#261318]">
                          <span className="text-[11px] font-gothic font-bold uppercase tracking-wider text-[#ef4444]">
                            {temCopiaSalva
                              ? `Salvo (${copiasAtivas.length}) • Retomar`
                              : 'Abrir Ficha'}
                          </span>

                          {temCopiaSalva && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                criarNovaInstancia(modelo);
                              }}
                              title={`Adicionar mais um "${modelo.nome}" no combate`}
                              className="px-2 py-1 rounded-xs bg-[#241318] hover:bg-[#8b0000] border border-[#522228] text-[10px] font-bold text-[#d4af37] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Outro</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
      </div>

      {/* MODAL EM TELA CHEIA: APENAS BOTÃO DISCRETO DE VOLTAR + NOME + ATALHOS DA FICHA + VITALIDADE */}
      {instanciaAberta && modeloAberto && (
        <div className="fixed inset-0 z-50 bg-[#070406] text-[#ded6cb] flex flex-col overflow-hidden animate-fadeIn">
          {/* Barra superior discreta com apenas o botão de voltar para a aba */}
          <div className="bg-[#10080c] border-b border-[#2d1217] px-4 sm:px-6 py-2.5 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditandoNomeId(null);
                setModalInstanciaId(null);
              }}
              className="px-3 py-1.5 rounded-xs bg-[#180e13] hover:bg-[#2a151e] border border-[#3b181b] text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] hover:text-white flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar para a aba</span>
            </button>
          </div>

          {/* Conteúdo enxuto em tela cheia */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            <div className="max-w-6xl mx-auto space-y-5">
              {/* Nome do Monstro + Ação Encerrar */}
              <div className="bg-[#130b0f] border border-[#3b181b] rounded-sm px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                <div className="min-w-0">
                  {editandoNomeId === instanciaAberta.id ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <input
                        type="text"
                        value={nomeTemp}
                        onChange={(e) => setNomeTemp(e.target.value)}
                        className="bg-[#0a0507] border border-[#d4af37] px-3 py-1.5 text-base font-gothic font-bold text-white rounded-xs focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const limpo = nomeTemp.trim();
                          if (limpo) {
                            atualizarInstancia(instanciaAberta.id, (prev) => ({
                              ...prev,
                              nome: limpo,
                            }));
                          }
                          setEditandoNomeId(null);
                        }}
                        className="px-3 py-1.5 bg-[#8b0000] hover:bg-[#a30d12] text-white text-xs font-bold rounded-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Salvar
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-2xl sm:text-3xl font-gothic font-black text-[#d4af37] tracking-wider uppercase">
                        {instanciaAberta.nome}
                      </h2>
                      <button
                        type="button"
                        onClick={() => {
                          setEditandoNomeId(instanciaAberta.id);
                          setNomeTemp(instanciaAberta.nome);
                        }}
                        title="Renomear na cena"
                        className="p-1 text-[#8e8273] hover:text-[#d4af37] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDeclararMorto(instanciaAberta)}
                  className="px-3.5 py-2 rounded-xs bg-[#260c11] hover:bg-red-900 border border-red-800/80 text-xs font-gothic font-bold uppercase tracking-wider text-red-200 hover:text-white flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 self-start sm:self-auto"
                >
                  <Skull className="w-4 h-4 text-red-400" />
                  <span>Declarar Morto</span>
                </button>
              </div>

              {/* Grade Principal: Atalhos da Ficha (Esquerda) + Vitalidade & Reservas (Direita) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Atalhos da Ficha */}
                <div className="lg:col-span-7 space-y-4">
                  {/* Atalhos Principais de Parada */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-3.5">
                      <span className="text-[10px] font-gothic uppercase text-sky-400 font-bold flex items-center gap-1">
                        <Zap className="w-3 h-3" /> Iniciativa
                      </span>
                      <span className="text-xl font-mono font-black text-white block mt-0.5">
                        {modeloAberto.iniciativaDados} dados
                      </span>
                      <span className="text-[11px] text-[#a89f91] block mt-0.5">
                        {modeloAberto.iniciativaDetalhe}
                      </span>
                    </div>

                    <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-3.5">
                      <span className="text-[10px] font-gothic uppercase text-emerald-400 font-bold block">
                        Esquiva
                      </span>
                      <span className="text-xl font-mono font-black text-white block mt-0.5">
                        {modeloAberto.esquivaDados} dados
                      </span>
                      <span className="text-[11px] text-[#a89f91] block mt-0.5">
                        Destreza + Esquiva
                      </span>
                    </div>

                    <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-3.5">
                      <span className="text-[10px] font-gothic uppercase text-amber-400 font-bold block">
                        Absorção
                      </span>
                      <span className="text-xl font-mono font-black text-white block mt-0.5">
                        {modeloAberto.absorcaoDados} dados
                      </span>
                      <span className="text-[11px] text-[#a89f91] block mt-0.5">
                        {modeloAberto.absorcaoDetalhe}
                      </span>
                    </div>
                  </div>

                  {/* Atalhos de Ataque */}
                  <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-4 space-y-2.5">
                    <h3 className="text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] border-b border-[#3b181b] pb-1.5 flex items-center gap-1.5">
                      <Swords className="w-3.5 h-3.5 text-[#ef4444]" />
                      Atalhos de Ataque
                    </h3>

                    <div className="space-y-2">
                      {modeloAberto.ataques.map((atk) => (
                        <div
                          key={atk.nome}
                          className="bg-[#0d080a] border border-[#2d1217] rounded-xs px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-white">{atk.nome}</span>
                            <span
                              className={`px-1.5 py-0.5 rounded-xs text-[10px] font-bold uppercase border ${
                                CORES_TIPO_DANO[atk.tipoDano]
                              }`}
                            >
                              {atk.tipoDano}
                            </span>
                            {atk.observacao && (
                              <span className="text-[11px] text-[#8e8273]">({atk.observacao})</span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 font-mono text-xs shrink-0 flex-wrap">
                            <span className="px-2 py-0.5 bg-[#1b1116] border border-[#3b181b] rounded-xs text-sky-300 font-bold">
                              {atk.paradaDados}d
                            </span>
                            <span className="px-2 py-0.5 bg-[#1b1116] border border-[#3b181b] rounded-xs text-[#d4af37]">
                              Dif {atk.dificuldade}
                            </span>
                            <span className="px-2 py-0.5 bg-[#1b1116] border border-[#3b181b] rounded-xs text-red-300 font-bold">
                              {atk.dano}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Disciplinas & Níveis */}
                  <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-4 space-y-2.5">
                    <h3 className="text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] border-b border-[#3b181b] pb-1.5 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                      Disciplinas &amp; Poderes
                    </h3>

                    <div className="flex flex-wrap gap-2">
                      {modeloAberto.disciplinasOuPoderes.map((pod) => (
                        <div
                          key={pod.nome}
                          className="bg-[#1a0d16] border border-purple-700/60 rounded-xs px-3 py-1.5 flex items-center gap-2.5"
                        >
                          <span className="text-xs font-bold text-purple-200">{pod.nome}</span>
                          <span className="font-mono text-xs font-black text-[#d4af37]">
                            {pod.nivel}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Resumo Rápido de Atributos e Habilidades da Ficha */}
                  <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-4 space-y-2 text-xs">
                    <div>
                      <span className="text-[10px] font-gothic font-bold uppercase text-[#d4af37] mr-2">
                        Atributos:
                      </span>
                      <span className="text-[#ded6cb]">{modeloAberto.atributosResumo}</span>
                    </div>
                    {modeloAberto.habilidadesResumo && (
                      <div className="pt-1 border-t border-[#261318]">
                        <span className="text-[10px] font-gothic font-bold uppercase text-[#d4af37] mr-2">
                          Habilidades:
                        </span>
                        <span className="text-[#ded6cb]">{modeloAberto.habilidadesResumo}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Coluna Direita: Vitalidade & Reservas */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-[#130b0f] border border-[#522228] rounded-sm p-5 space-y-3 shadow-xl">
                    <VitalidadeSelector
                      niveis={instanciaAberta.vitalidade}
                      onChange={(novosNiveis) =>
                        atualizarInstancia(instanciaAberta.id, (prev) => ({
                          ...prev,
                          vitalidade: novosNiveis,
                        }))
                      }
                      permiteGerenciarNiveis
                      permiteRemoverQualquerNivel
                    />

                    <div className="flex items-center justify-end pt-2 border-t border-[#2d1217]">
                      <button
                        type="button"
                        onClick={() =>
                          atualizarInstancia(instanciaAberta.id, (prev) => ({
                            ...prev,
                            vitalidade: prev.vitalidade.map((v) => ({ ...v, dano: 'nenhum' })),
                          }))
                        }
                        className="px-2.5 py-1 rounded-xs bg-[#1b1116] hover:bg-[#2a171f] border border-[#3b181b] text-[11px] text-[#d4af37] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Zerar Dano</span>
                      </button>
                    </div>
                  </div>

                  {/* Força de Vontade & Pontos de Sangue */}
                  <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-4 space-y-3.5">
                    <h3 className="text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] border-b border-[#3b181b] pb-1.5 flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-[#ef4444]" />
                      Reservas
                    </h3>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#ded6cb] font-semibold">Força de Vontade</span>
                        <span className="font-mono font-bold text-[#d4af37]">
                          {instanciaAberta.forcaDeVontadeAtual} / {modeloAberto.forcaDeVontadeMax}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() =>
                            atualizarInstancia(instanciaAberta.id, (prev) => ({
                              ...prev,
                              forcaDeVontadeAtual: Math.max(0, prev.forcaDeVontadeAtual - 1),
                            }))
                          }
                          className="w-7 h-7 rounded-xs bg-[#1c1116] hover:bg-[#2e1820] border border-[#3b181b] text-sm font-bold text-white cursor-pointer"
                        >
                          -
                        </button>
                        <div className="flex-1 flex items-center gap-1 flex-wrap px-1">
                          {Array.from({ length: modeloAberto.forcaDeVontadeMax }).map((_, idx) => {
                            const ativo = idx < instanciaAberta.forcaDeVontadeAtual;
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  atualizarInstancia(instanciaAberta.id, (prev) => ({
                                    ...prev,
                                    forcaDeVontadeAtual:
                                      prev.forcaDeVontadeAtual === idx + 1 ? idx : idx + 1,
                                  }))
                                }
                                className={`w-4 h-4 rounded-xs border cursor-pointer transition-colors ${
                                  ativo
                                    ? 'bg-[#8b0000] border-[#ef4444]'
                                    : 'bg-[#120a0d] border-[#3b181b]'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            atualizarInstancia(instanciaAberta.id, (prev) => ({
                              ...prev,
                              forcaDeVontadeAtual: Math.min(
                                modeloAberto.forcaDeVontadeMax,
                                prev.forcaDeVontadeAtual + 1
                              ),
                            }))
                          }
                          className="w-7 h-7 rounded-xs bg-[#1c1116] hover:bg-[#2e1820] border border-[#3b181b] text-sm font-bold text-white cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {modeloAberto.recursoNome && typeof modeloAberto.recursoMax === 'number' && (
                      <div className="space-y-1.5 pt-2 border-t border-[#261318]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-red-300 font-semibold">
                            {modeloAberto.recursoNome}
                          </span>
                          <span className="font-mono font-bold text-red-400">
                            {instanciaAberta.recursoAtual ?? modeloAberto.recursoMax} /{' '}
                            {modeloAberto.recursoMax}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() =>
                              atualizarInstancia(instanciaAberta.id, (prev) => ({
                                ...prev,
                                recursoAtual: Math.max(
                                  0,
                                  (prev.recursoAtual ?? modeloAberto.recursoMax ?? 0) - 1
                                ),
                              }))
                            }
                            className="w-7 h-7 rounded-xs bg-[#1c1116] hover:bg-[#2e1820] border border-[#3b181b] text-sm font-bold text-white cursor-pointer"
                          >
                            -
                          </button>
                          <div className="flex-1 flex items-center gap-1 flex-wrap px-1">
                            {Array.from({ length: modeloAberto.recursoMax }).map((_, idx) => {
                              const valAtual =
                                instanciaAberta.recursoAtual ?? modeloAberto.recursoMax ?? 0;
                              const ativo = idx < valAtual;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() =>
                                    atualizarInstancia(instanciaAberta.id, (prev) => ({
                                      ...prev,
                                      recursoAtual:
                                        (prev.recursoAtual ?? modeloAberto.recursoMax ?? 0) ===
                                        idx + 1
                                          ? idx
                                          : idx + 1,
                                    }))
                                  }
                                  className={`w-3.5 h-3.5 rounded-xs border cursor-pointer transition-colors ${
                                    ativo
                                      ? 'bg-red-700 border-red-400'
                                      : 'bg-[#120a0d] border-[#3b181b]'
                                  }`}
                                />
                              );
                            })}
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              atualizarInstancia(instanciaAberta.id, (prev) => ({
                                ...prev,
                                recursoAtual: Math.min(
                                  modeloAberto.recursoMax ?? 10,
                                  (prev.recursoAtual ?? modeloAberto.recursoMax ?? 0) + 1
                                ),
                              }))
                            }
                            className="w-7 h-7 rounded-xs bg-[#1c1116] hover:bg-[#2e1820] border border-[#3b181b] text-sm font-bold text-white cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
