import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Skull,
  Sparkles,
  Swords,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AtaqueBestiarioItem,
  CatalogoArmaItem,
  CategoriaBestiario,
  ConfiguracaoMesa,
  CriaturaBestiarioModelo,
  InstanciaBestiarioAtiva,
  NivelVitalidade,
  OverrideTestePoderDisciplina,
  PoderBestiarioItem,
} from '../types';
import {
  BESTIARIO_DARK_AGES_1E,
  buscarDetalhesPoderBestiario,
  CATEGORIAS_BESTIARIO_INFO,
  listarNomesDisciplinasBestiario,
} from '../data/bestiario1E';
import { gerarChaveOverridePoder } from '../data/testesDisciplinas1E';
import { ARMAS_CATALOGO_1E, calcularDanoArma } from '../data/combate1E';
import { storageService } from '../services/storage';
import { VitalidadeSelector } from './VitalidadeSelector';
import { CaveiraOssosX } from './CaveiraOssosX';
import {
  ModalEditarTestePoder,
  type AlvoEdicaoPoderDisciplina,
} from './ModalEditarTestePoder';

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

function normalizarNomeSimples(txt: string): string {
  return (txt || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

function obterNivelDisciplina(lista: PoderBestiarioItem[], alvo: string): number {
  const alvoNorm = normalizarNomeSimples(alvo);
  const encontrado = lista.find((d) => normalizarNomeSimples(d.nome) === alvoNorm);
  return encontrado ? Number(encontrado.nivel) || 0 : 0;
}

function ataqueRecebePotencia(atk: AtaqueBestiarioItem): boolean {
  const n = normalizarNomeSimples(atk.nome);
  if (
    n.includes('arco') ||
    n.includes('besta') ||
    n.includes('simbolo') ||
    n.includes('artefato arcano')
  ) {
    return false;
  }
  return true;
}

function limparNomeAtaque(nome: string): string {
  return (nome || '').replace(/\s*\(\+\s*Pot[êe]ncia\s*\d+\)/gi, '').trim();
}

function extrairForcaModelo(atributosResumo: string): number | null {
  const match = (atributosResumo || '').match(/\bFor\s+(\d+)/i);
  return match ? parseInt(match[1], 10) : null;
}

function ehAtaqueComArma(atk: AtaqueBestiarioItem): boolean {
  const n = normalizarNomeSimples(limparNomeAtaque(atk.nome));
  return (
    n.includes('ataque com armas') ||
    n.includes('armas brancas') ||
    n.includes('arma /') ||
    n.includes('ataque / arma') ||
    n.includes('armas espectrais') ||
    n.includes('espada')
  );
}

function obterArmaPadraoParaAtaque(
  atk: AtaqueBestiarioItem,
  catalogo: CatalogoArmaItem[]
): CatalogoArmaItem | null {
  const n = normalizarNomeSimples(limparNomeAtaque(atk.nome));
  if (n.includes('artefato arcano') || n.includes('duplicado') || n.includes('klaive')) {
    return null;
  }
  const buscar = (alvo: string) =>
    catalogo.find((a) => normalizarNomeSimples(a.nome) === normalizarNomeSimples(alvo)) || null;

  if (n.includes('bastarda') || n.includes('mao-e-meia')) {
    return buscar('Espada de Mão-e-meia') || catalogo[0] || null;
  }
  if (n.includes('espada longa')) {
    return buscar('Espada Longa') || catalogo[0] || null;
  }
  if (n.includes('ocultas') || n.includes('adaga')) {
    return buscar('Adaga') || catalogo[0] || null;
  }
  return buscar('Espada de Lâmina Larga') || catalogo[0] || null;
}

function extrairDanoBaseExibicao(
  atk: AtaqueBestiarioItem,
  forcaCriatura: number | null
): string {
  const semPot = (atk.dano || '').replace(/\s*\+\s*Pot[êe]ncia\s*(?:\(\d+\))?/gi, '').trim();
  const matchDados = semPot.match(/(\d+)\s*dados?/i);
  if (matchDados) {
    return `${matchDados[1]} D10`;
  }
  if (forcaCriatura !== null && /for/i.test(semPot)) {
    const matchBonus = semPot.match(/([+-])\s*(\d+)/);
    const bonus = matchBonus ? parseInt(matchBonus[1] + matchBonus[2], 10) : 0;
    return `${Math.max(1, forcaCriatura + bonus)} D10`;
  }
  return semPot
    .replace(/\s+a\s+/i, '-')
    .replace(/Conforme magia\s*\/\s*arma/i, 'Magia/Arma')
    .replace(/Conforme alvo duplicado/i, 'Idem alvo');
}

function calcularResumoVitalidade(niveis: NivelVitalidade[]) {
  const danificados = niveis.filter((n) => n.dano !== 'nenhum').length;
  const pior = [...niveis].reverse().find((n) => n.dano !== 'nenhum');
  const pen = pior ? pior.penalidade : '0';
  return {
    danificados,
    total: niveis.length,
    statusTexto: pior
      ? `${pior.nome}${pior.nome !== pior.penalidade ? ` (${pior.penalidade})` : ''}`
      : 'Intacto',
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
  const [poderSelecionadoNome, setPoderSelecionadoNome] = useState<string | null>(null);
  const [instanciaParaConfirmarMorte, setInstanciaParaConfirmarMorte] =
    useState<InstanciaBestiarioAtiva | null>(null);
  const [poderEditando, setPoderEditando] = useState<AlvoEdicaoPoderDisciplina | null>(null);

  const opcoesDisciplinas = useMemo(() => listarNomesDisciplinasBestiario(), []);
  const catalogoArmas = useMemo<CatalogoArmaItem[]>(() => {
    const base =
      Array.isArray(config.catalogoArmas) && config.catalogoArmas.length > 0
        ? config.catalogoArmas
        : ARMAS_CATALOGO_1E;
    const somenteArmas = base.filter(
      (a) => a.categoria === 'branca' || a.categoria === 'distancia'
    );
    const temMontante = somenteArmas.some(
      (a) => normalizarNomeSimples(a.nome) === 'montante'
    );
    if (!temMontante) {
      const modeloMontante = ARMAS_CATALOGO_1E.find((a) => a.nome === 'Montante');
      if (modeloMontante) {
        const idxEspLonga = somenteArmas.findIndex(
          (a) => normalizarNomeSimples(a.nome) === 'espada longa'
        );
        if (idxEspLonga >= 0) {
          somenteArmas.splice(idxEspLonga + 1, 0, modeloMontante);
        } else {
          somenteArmas.unshift(modeloMontante);
        }
      }
    }
    return somenteArmas;
  }, [config.catalogoArmas]);
  const armasAgrupadas = useMemo(() => {
    return {
      brancas: catalogoArmas.filter((a) => a.categoria === 'branca'),
      distancia: catalogoArmas.filter((a) => a.categoria === 'distancia'),
    };
  }, [catalogoArmas]);
  const [formAddDisciplinaAberto, setFormAddDisciplinaAberto] = useState(false);
  const [novaDisciplinaNome, setNovaDisciplinaNome] = useState<string>(() =>
    opcoesDisciplinas[0] || 'Potência'
  );
  const [novaDisciplinaCustom, setNovaDisciplinaCustom] = useState('');
  const [novaDisciplinaNivel, setNovaDisciplinaNivel] = useState<number>(1);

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
      disciplinas: modelo.disciplinasOuPoderes.map((d) => ({ ...d })),
      forcaDeVontadeAtual: modelo.forcaDeVontadeMax,
      recursoAtual: modelo.recursoMax,
      criadoEm: agora,
      atualizadoEm: agora,
    };

    persistirAtivos([nova, ...ativos]);
    setPoderSelecionadoNome(null);
    setFormAddDisciplinaAberto(false);
    setModalInstanciaId(nova.id);
  };

  const handleSelecionarCatalogo = (modelo: CriaturaBestiarioModelo) => {
    const jaSalvo = ativos.find((a) => a.modeloId === modelo.id);
    if (jaSalvo) {
      setPoderSelecionadoNome(null);
      setFormAddDisciplinaAberto(false);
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

  const executarDeclaracaoMorte = (instancia: InstanciaBestiarioAtiva) => {
    const novaLista = ativos.filter((a) => a.id !== instancia.id);
    persistirAtivos(novaLista);
    setInstanciaParaConfirmarMorte(null);
    setPoderSelecionadoNome(null);
    setFormAddDisciplinaAberto(false);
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

  const disciplinasAtuais = useMemo<PoderBestiarioItem[]>(() => {
    if (!instanciaAberta || !modeloAberto) return [];
    if (Array.isArray(instanciaAberta.disciplinas)) {
      return instanciaAberta.disciplinas;
    }
    return modeloAberto.disciplinasOuPoderes;
  }, [instanciaAberta, modeloAberto]);

  const forcaCriaturaAberta = useMemo(
    () => (modeloAberto ? extrairForcaModelo(modeloAberto.atributosResumo) : null),
    [modeloAberto]
  );

  const indiceAtaqueArmaAberto = useMemo(
    () => (modeloAberto ? modeloAberto.ataques.findIndex((atk) => ehAtaqueComArma(atk)) : -1),
    [modeloAberto]
  );

  // Recálculo automático dos atalhos quando Potência, Fortitude ou Rapidez mudam na ficha em uso
  const atalhosCalculados = useMemo(() => {
    if (!modeloAberto) {
      return {
        iniciativa: 1,
        esquiva: 1,
        absorcao: 0,
        potenciaAtual: 0,
      };
    }

    const rapOrig = obterNivelDisciplina(modeloAberto.disciplinasOuPoderes, 'Rapidez');
    const fortOrig = obterNivelDisciplina(modeloAberto.disciplinasOuPoderes, 'Fortitude');

    const rapAtual = obterNivelDisciplina(disciplinasAtuais, 'Rapidez');
    const fortAtual = obterNivelDisciplina(disciplinasAtuais, 'Fortitude');
    const potAtual = obterNivelDisciplina(disciplinasAtuais, 'Potência');

    return {
      iniciativa: Math.max(1, modeloAberto.iniciativaDados + (rapAtual - rapOrig)),
      esquiva: modeloAberto.esquivaDados,
      absorcao: Math.max(0, modeloAberto.absorcaoDados + (fortAtual - fortOrig)),
      potenciaAtual: potAtual,
    };
  }, [modeloAberto, disciplinasAtuais]);

  const poderSelecionado = useMemo(() => {
    if (!poderSelecionadoNome) return null;
    return (
      disciplinasAtuais.find(
        (d) => normalizarNomeSimples(d.nome) === normalizarNomeSimples(poderSelecionadoNome)
      ) || null
    );
  }, [disciplinasAtuais, poderSelecionadoNome]);

  const detalhePoderModal = useMemo(() => {
    if (!poderSelecionado) return null;
    return buscarDetalhesPoderBestiario(
      poderSelecionado.nome,
      config.overridesTestesDisciplinas
    );
  }, [poderSelecionado, config.overridesTestesDisciplinas]);

  const handleSalvarOverridePoderBestiario = async (
    dados: OverrideTestePoderDisciplina
  ) => {
    const atuais = config.overridesTestesDisciplinas || {};
    const chave = gerarChaveOverridePoder(
      dados.disciplinaId,
      dados.nivel,
      dados.nomePoderOriginal
    );
    const novos = { ...atuais, [chave]: dados };
    onConfigChange({ ...config, overridesTestesDisciplinas: novos });
    await storageService.salvarOverridesTestesDisciplinas(novos);
    setPoderEditando(null);
  };

  const handleRestaurarOverridePoderBestiario = async () => {
    if (!poderEditando) return;
    const baseNome = poderEditando.poder.nomePoderBase || poderEditando.poder.nomePoder;
    const chave = gerarChaveOverridePoder(
      poderEditando.disciplinaId,
      poderEditando.poder.nivel,
      baseNome
    );
    const novos = { ...(config.overridesTestesDisciplinas || {}) };
    delete novos[chave];
    onConfigChange({ ...config, overridesTestesDisciplinas: novos });
    await storageService.salvarOverridesTestesDisciplinas(novos);
    setPoderEditando(null);
  };

  const handleAlterarNivelDisciplina = (nomeAlvo: string, delta: number) => {
    if (!instanciaAberta || !modeloAberto) return;
    atualizarInstancia(instanciaAberta.id, (prev) => {
      const listaBase = Array.isArray(prev.disciplinas)
        ? prev.disciplinas
        : modeloAberto.disciplinasOuPoderes.map((d) => ({ ...d }));
      const novaLista = listaBase.map((d) => {
        if (normalizarNomeSimples(d.nome) === normalizarNomeSimples(nomeAlvo)) {
          return { ...d, nivel: Math.max(1, Math.min(10, d.nivel + delta)) };
        }
        return d;
      });
      return { ...prev, disciplinas: novaLista };
    });
  };

  const handleExcluirDisciplina = (nomeAlvo: string) => {
    if (!instanciaAberta || !modeloAberto) return;
    atualizarInstancia(instanciaAberta.id, (prev) => {
      const listaBase = Array.isArray(prev.disciplinas)
        ? prev.disciplinas
        : modeloAberto.disciplinasOuPoderes.map((d) => ({ ...d }));
      return {
        ...prev,
        disciplinas: listaBase.filter(
          (d) => normalizarNomeSimples(d.nome) !== normalizarNomeSimples(nomeAlvo)
        ),
      };
    });
    if (
      poderSelecionadoNome &&
      normalizarNomeSimples(poderSelecionadoNome) === normalizarNomeSimples(nomeAlvo)
    ) {
      setPoderSelecionadoNome(null);
    }
  };

  const handleAdicionarDisciplina = () => {
    if (!instanciaAberta || !modeloAberto) return;
    const nomeFinal =
      novaDisciplinaNome === '__custom__'
        ? novaDisciplinaCustom.trim()
        : novaDisciplinaNome.trim();
    if (!nomeFinal) return;

    const nivelLimpo = Math.max(1, Math.min(10, Number(novaDisciplinaNivel) || 1));

    atualizarInstancia(instanciaAberta.id, (prev) => {
      const listaBase = Array.isArray(prev.disciplinas)
        ? prev.disciplinas
        : modeloAberto.disciplinasOuPoderes.map((d) => ({ ...d }));
      const idxExistente = listaBase.findIndex(
        (d) => normalizarNomeSimples(d.nome) === normalizarNomeSimples(nomeFinal)
      );
      if (idxExistente >= 0) {
        const atualizada = [...listaBase];
        atualizada[idxExistente] = {
          ...atualizada[idxExistente],
          nivel: Math.max(atualizada[idxExistente].nivel, nivelLimpo),
        };
        return { ...prev, disciplinas: atualizada };
      }
      return {
        ...prev,
        disciplinas: [
          ...listaBase,
          { nome: nomeFinal, nivel: nivelLimpo, tipo: 'disciplina' },
        ],
      };
    });

    setNovaDisciplinaCustom('');
    setNovaDisciplinaNivel(1);
    setFormAddDisciplinaAberto(false);
  };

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
                  onClick={() => {
                    setPoderSelecionadoNome(null);
                    setFormAddDisciplinaAberto(false);
                    setModalInstanciaId(inst.id);
                  }}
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
                        setInstanciaParaConfirmarMorte(inst);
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
                              Inic: {modelo.iniciativaDados} D10
                            </span>
                            <span className="px-1.5 py-0.5 bg-[#0c0709] border border-[#2d1217] rounded-xs text-emerald-300">
                              Esq: {modelo.esquivaDados} D10
                            </span>
                            <span className="px-1.5 py-0.5 bg-[#0c0709] border border-[#2d1217] rounded-xs text-amber-300">
                              Abs: {modelo.absorcaoDados} D10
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

      {/* MODAL EM TELA CHEIA: LAYOUT ENXUTO E DINÂMICO */}
      {instanciaAberta && modeloAberto && (
        <div className="fixed inset-0 z-50 bg-[#070406] text-[#ded6cb] flex flex-col overflow-hidden animate-fadeIn">
          {/* Topo discreto com botão de voltar e Força de Vontade */}
          <div className="bg-[#10080c] border-b border-[#2d1217] px-3 sm:px-6 py-2.5 shrink-0">
            <div className="max-w-4xl mx-auto flex items-center justify-between gap-2 flex-nowrap">
              <button
                type="button"
                onClick={() => {
                  setPoderSelecionadoNome(null);
                  setFormAddDisciplinaAberto(false);
                  setModalInstanciaId(null);
                }}
                className="px-2.5 sm:px-3 py-1.5 rounded-xs bg-[#180e13] hover:bg-[#2a151e] border border-[#3b181b] text-[11px] sm:text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] hover:text-white flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Voltar para a aba</span>
              </button>

              <div className="flex items-center gap-1.5 sm:gap-2 bg-[#160b10] border border-[#2d1217] rounded-xs px-2.5 py-1 shrink-0 whitespace-nowrap">
                <span className="text-[10px] sm:text-xs font-gothic uppercase text-red-400 font-bold">
                  <span className="sm:hidden">F. Vontade</span>
                  <span className="hidden sm:inline">Força de Vontade</span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      atualizarInstancia(instanciaAberta.id, (prev) => ({
                        ...prev,
                        forcaDeVontadeAtual: Math.max(0, prev.forcaDeVontadeAtual - 1),
                      }))
                    }
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-xs bg-[#1c1116] hover:bg-[#2e1820] border border-[#3b181b] text-xs font-bold text-white cursor-pointer flex items-center justify-center"
                    title="Gastar 1 ponto de Força de Vontade"
                  >
                    -
                  </button>
                  <span className="text-sm sm:text-base font-mono font-black text-white tabular-nums min-w-[1.5ch] text-center">
                    {instanciaAberta.forcaDeVontadeAtual}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      atualizarInstancia(instanciaAberta.id, (prev) => ({
                        ...prev,
                        forcaDeVontadeAtual: Math.min(
                          Math.max(10, modeloAberto.forcaDeVontadeMax),
                          prev.forcaDeVontadeAtual + 1
                        ),
                      }))
                    }
                    className="w-5 h-5 sm:w-6 sm:h-6 rounded-xs bg-[#1c1116] hover:bg-[#2e1820] border border-[#3b181b] text-xs font-bold text-white cursor-pointer flex items-center justify-center"
                    title="Recuperar 1 ponto de Força de Vontade"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 sm:p-6">
            <div className="max-w-4xl mx-auto space-y-3.5">
              {/* 1ª LINHA: Nome + Caveira com ossos em X na mesma linha sem quebrar */}
              <div className="bg-[#130b0f] border border-[#3b181b] rounded-sm px-4 sm:px-5 py-3 flex items-center justify-between gap-3 flex-nowrap shadow-lg">
                <h2 className="text-lg sm:text-2xl font-gothic font-black text-[#d4af37] tracking-wider uppercase truncate min-w-0">
                  {instanciaAberta.nome}
                </h2>

                <button
                  type="button"
                  onClick={() => setInstanciaParaConfirmarMorte(instanciaAberta)}
                  title="Declarar morto"
                  aria-label="Declarar morto"
                  className="p-2 rounded-xs bg-[#260c11] hover:bg-red-900 border border-red-800/80 text-red-400 hover:text-white cursor-pointer transition-colors shrink-0 flex items-center justify-center"
                >
                  <CaveiraOssosX className="w-6 h-6" />
                </button>
              </div>

              {/* 2ª LINHA: Iniciativa, Ataque, Esquiva e Absorção lado a lado */}
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-2.5 sm:p-3.5 text-center min-w-0 flex flex-col justify-center">
                  <span className="text-[9px] sm:text-xs font-gothic uppercase text-sky-400 font-bold block truncate">
                    Iniciativa
                  </span>
                  <span className="text-base sm:text-2xl font-mono font-black text-white block mt-1 whitespace-nowrap">
                    {atalhosCalculados.iniciativa} D10
                  </span>
                </div>

                <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-2.5 sm:p-3.5 text-center min-w-0 flex flex-col justify-center">
                  <span className="text-[9px] sm:text-xs font-gothic uppercase text-red-400 font-bold block truncate">
                    Ataque
                  </span>
                  <span className="text-base sm:text-2xl font-mono font-black text-white block mt-1 whitespace-nowrap">
                    {modeloAberto.ataques[0]?.paradaDados ?? 0} D10
                  </span>
                </div>

                <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-2.5 sm:p-3.5 text-center min-w-0 flex flex-col justify-center">
                  <span className="text-[9px] sm:text-xs font-gothic uppercase text-emerald-400 font-bold block truncate">
                    Esquiva
                  </span>
                  <span className="text-base sm:text-2xl font-mono font-black text-white block mt-1 whitespace-nowrap">
                    {atalhosCalculados.esquiva} D10
                  </span>
                </div>

                <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-2.5 sm:p-3.5 text-center min-w-0 flex flex-col justify-center">
                  <span className="text-[9px] sm:text-xs font-gothic uppercase text-amber-400 font-bold block truncate">
                    Absorção
                  </span>
                  <span className="text-base sm:text-2xl font-mono font-black text-white block mt-1 whitespace-nowrap">
                    {atalhosCalculados.absorcao} D10
                  </span>
                </div>
              </div>

              {/* 3ª LINHA: Card de Dano dos Ataques (Garra=For+2, Mordida=For+1, Arma=For+arma escolhida + Potência) */}
              <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 border-b border-[#3b181b] pb-1.5">
                  <h3 className="text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-1.5">
                    <Swords className="w-3.5 h-3.5 text-[#ef4444]" />
                    <span>Dano dos Ataques</span>
                  </h3>
                  {forcaCriaturaAberta !== null && (
                    <span className="text-[11px] font-mono text-[#a89f91]">
                      Força {forcaCriaturaAberta}
                    </span>
                  )}
                </div>

                <div className="flex flex-col space-y-2">
                  {modeloAberto.ataques.map((atk, idx) => {
                    const ehLinhaArma = idx === indiceAtaqueArmaAberto;
                    const armaPadrao = ehLinhaArma
                      ? obterArmaPadraoParaAtaque(atk, catalogoArmas)
                      : null;

                    let armaSelecionada: CatalogoArmaItem | null = null;
                    if (ehLinhaArma) {
                      if (instanciaAberta.armaSelecionadaNome === '__padrao__') {
                        armaSelecionada = null;
                      } else if (instanciaAberta.armaSelecionadaNome) {
                        armaSelecionada =
                          catalogoArmas.find(
                            (a) =>
                              normalizarNomeSimples(a.nome) ===
                              normalizarNomeSimples(instanciaAberta.armaSelecionadaNome || '')
                          ) || armaPadrao;
                      } else {
                        armaSelecionada = armaPadrao;
                      }
                    }

                    const nomeLimpo = limparNomeAtaque(atk.nome);
                    let danoExibicao = extrairDanoBaseExibicao(atk, forcaCriaturaAberta);
                    let difTexto = `Dif ${atk.dificuldade}`;
                    let usaPotencia =
                      ataqueRecebePotencia(atk) && atalhosCalculados.potenciaAtual > 0;
                    let isAgravado = atk.tipoDano === 'Agravado';

                    if (ehLinhaArma && armaSelecionada) {
                      isAgravado = Boolean(armaSelecionada.danoAgravado);
                      if (forcaCriaturaAberta !== null) {
                        const calc = calcularDanoArma(
                          armaSelecionada.dano,
                          forcaCriaturaAberta,
                          atalhosCalculados.potenciaAtual
                        );
                        danoExibicao = armaSelecionada.dano.includes('ou + 3')
                          ? `${calc.dadosTotais}/${calc.dadosTotais + 2} D10`
                          : `${calc.dadosTotais} D10`;
                        const difBase = parseInt(armaSelecionada.dificuldade, 10);
                        if (!isNaN(difBase)) {
                          const penForca = Math.max(
                            0,
                            (armaSelecionada.forcaMinima || 1) - forcaCriaturaAberta
                          );
                          difTexto = `Dif ${Math.min(10, difBase + penForca)}`;
                        } else {
                          difTexto = 'Dif Var';
                        }
                        usaPotencia = calc.isBaseadoEmForca && atalhosCalculados.potenciaAtual > 0;
                      } else {
                        danoExibicao = armaSelecionada.dano
                          .replace(/Força/gi, 'For')
                          .trim();
                        difTexto = /^\d+$/.test(armaSelecionada.dificuldade.trim())
                          ? `Dif ${armaSelecionada.dificuldade.trim()}`
                          : 'Dif Var';
                        usaPotencia =
                          armaSelecionada.dano.toLowerCase().includes('for') &&
                          atalhosCalculados.potenciaAtual > 0;
                      }
                    }

                    const valorSelectArma =
                      instanciaAberta.armaSelecionadaNome === '__padrao__'
                        ? '__padrao__'
                        : armaSelecionada
                        ? armaSelecionada.nome
                        : '__padrao__';

                    return (
                      <div
                        key={atk.nome}
                        className="bg-[#0d080a] border border-[#2d1217] rounded-xs px-3 py-2 flex items-center justify-between gap-2 min-w-0"
                      >
                        {ehLinhaArma ? (
                          <select
                            aria-label="Escolher arma do inimigo"
                            value={valorSelectArma}
                            onChange={(e) => {
                              const novaArma = e.target.value;
                              atualizarInstancia(instanciaAberta.id, (prev) => ({
                                ...prev,
                                armaSelecionadaNome: novaArma,
                              }));
                            }}
                            className="flex-1 min-w-0 max-w-[240px] bg-[#180e13] hover:bg-[#23121a] border border-[#4a2228] focus:border-[#d4af37] rounded-xs px-2 py-1 text-xs sm:text-sm font-bold text-white cursor-pointer focus:outline-none truncate"
                          >
                            {armaPadrao === null && (
                              <option value="__padrao__">{nomeLimpo} (Padrão)</option>
                            )}
                            <optgroup label="Armas Brancas (1ª Ed.)">
                              {armasAgrupadas.brancas.map((a) => (
                                <option key={a.nome} value={a.nome}>
                                  {a.nome} ({a.dano.replace(/Força\s*/i, 'For')} • Dif {a.dificuldade})
                                </option>
                              ))}
                            </optgroup>
                            {armasAgrupadas.distancia.length > 0 && (
                              <optgroup label="Longa Distância">
                                {armasAgrupadas.distancia.map((a) => (
                                  <option key={a.nome} value={a.nome}>
                                    {a.nome} ({a.dano.replace(/Força\s*/i, 'For')} • Dif {a.dificuldade})
                                  </option>
                                ))}
                              </optgroup>
                            )}
                          </select>
                        ) : (
                          <span className="text-xs sm:text-sm font-bold text-white truncate min-w-0">
                            {nomeLimpo}
                          </span>
                        )}

                        <div className="flex items-center gap-1 sm:gap-1.5 font-mono text-[10px] sm:text-xs shrink-0 whitespace-nowrap">
                          <span
                            title="Dados de dano"
                            className="px-1.5 py-0.5 bg-[#1b1116] border border-[#3b181b] rounded-xs text-red-200 font-bold"
                          >
                            {danoExibicao}
                          </span>
                          {usaPotencia && (
                            <span className="px-1.5 py-0.5 bg-[#2a1016] border border-red-800/70 rounded-xs text-red-300 font-bold">
                              +{atalhosCalculados.potenciaAtual} Pot
                            </span>
                          )}
                          <span className="px-1.5 py-0.5 bg-[#1b1116] border border-[#3b181b] rounded-xs text-[#d4af37] font-bold">
                            {difTexto}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded-xs font-sans text-[10px] sm:text-[11px] font-bold uppercase border ${
                              isAgravado
                                ? 'bg-purple-950/80 text-purple-200 border-purple-500/80'
                                : 'bg-[#1a1114] text-[#ded6cb] border-[#4a262c]'
                            }`}
                          >
                            {isAgravado ? 'Agravado' : 'Normal'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4ª LINHA: Card com Vitalidade (abaixo do card de Ataques) */}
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

              {/* 5ª LINHA: Card de Disciplinas e Poderes (até 4 por linha, sem !, clicável para editar/ver testes e + Adicionar) */}
              <div className="bg-[#130b0f] border border-[#2d1217] rounded-sm p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-[#3b181b] pb-1.5">
                  <h3 className="text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                    Disciplinas e Poderes
                  </h3>

                  <button
                    type="button"
                    onClick={() => setFormAddDisciplinaAberto((prev) => !prev)}
                    className="px-2.5 py-1 rounded-xs bg-[#1f101a] hover:bg-[#32172a] border border-purple-700/70 text-[11px] font-bold text-purple-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Adicionar</span>
                  </button>
                </div>

                {formAddDisciplinaAberto && (
                  <div className="bg-[#0d080b] border border-purple-800/60 rounded-xs p-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 animate-fadeIn">
                    <select
                      value={novaDisciplinaNome}
                      onChange={(e) => setNovaDisciplinaNome(e.target.value)}
                      className="flex-1 bg-[#181016] border border-[#3b181b] px-2.5 py-1.5 text-xs text-white rounded-xs"
                    >
                      {opcoesDisciplinas.map((nome) => (
                        <option key={nome} value={nome}>
                          {nome}
                        </option>
                      ))}
                      <option value="__custom__">Outra (digitar manualmente)...</option>
                    </select>

                    {novaDisciplinaNome === '__custom__' && (
                      <input
                        type="text"
                        value={novaDisciplinaCustom}
                        onChange={(e) => setNovaDisciplinaCustom(e.target.value)}
                        placeholder="Nome da disciplina/poder"
                        className="flex-1 bg-[#181016] border border-[#3b181b] px-2.5 py-1.5 text-xs text-white rounded-xs"
                      />
                    )}

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-[#a89f91]">Nível:</span>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={novaDisciplinaNivel}
                        onChange={(e) =>
                          setNovaDisciplinaNivel(
                            Math.max(1, Math.min(10, parseInt(e.target.value, 10) || 1))
                          )
                        }
                        className="w-14 bg-[#181016] border border-[#3b181b] px-2 py-1.5 text-xs text-center font-mono text-[#d4af37] rounded-xs"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleAdicionarDisciplina}
                      className="px-3 py-1.5 bg-purple-800 hover:bg-purple-700 text-white text-xs font-bold uppercase tracking-wider rounded-xs cursor-pointer"
                    >
                      Incluir
                    </button>
                  </div>
                )}

                {disciplinasAtuais.length === 0 ? (
                  <p className="text-xs text-[#8e8273] italic">
                    Nenhuma disciplina ou poder ativo neste inimigo.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 min-w-0">
                    {disciplinasAtuais.map((pod) => (
                      <button
                        key={pod.nome}
                        type="button"
                        onClick={() => setPoderSelecionadoNome(pod.nome)}
                        className="w-full min-w-0 bg-[#1a0d16] hover:bg-[#2a1324] border border-purple-700/60 hover:border-purple-400 rounded-xs px-2.5 py-1.5 flex items-center justify-between gap-1.5 cursor-pointer transition-all shadow-xs whitespace-nowrap overflow-hidden"
                      >
                        <span className="text-[11px] sm:text-xs font-bold text-purple-200 truncate min-w-0">
                          {pod.nome}
                        </span>
                        <span className="font-mono text-[11px] sm:text-xs font-black text-[#d4af37] shrink-0">
                          {pod.nivel}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DA DISCIPLINA / PODER: DESCRIÇÃO, TESTES E CONTROLES DE AUMENTAR/EXCLUIR */}
      {poderSelecionado && (
        <div
          onClick={() => setPoderSelecionadoNome(null)}
          className="fixed inset-0 z-[60] bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] bg-[#12090e] border border-purple-600/80 rounded-sm shadow-2xl flex flex-col overflow-hidden text-[#ded6cb]"
          >
            <div className="bg-[#1a0d16] border-b border-purple-900/70 px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <h3 className="text-base sm:text-lg font-gothic font-bold text-[#d4af37] uppercase tracking-wider">
                  {poderSelecionado.nome}
                </h3>
                <div className="flex items-center gap-1 bg-purple-950 border border-purple-500/70 rounded-xs px-1.5 py-0.5">
                  <button
                    type="button"
                    onClick={() => handleAlterarNivelDisciplina(poderSelecionado.nome, -1)}
                    className="w-5 h-5 rounded-xs hover:bg-purple-800 text-xs font-bold text-white cursor-pointer"
                    title="Diminuir nível"
                  >
                    -
                  </button>
                  <span className="px-1.5 text-xs font-mono font-bold text-purple-200">
                    Nível {poderSelecionado.nivel}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleAlterarNivelDisciplina(poderSelecionado.nome, 1)}
                    className="w-5 h-5 rounded-xs hover:bg-purple-800 text-xs font-bold text-white cursor-pointer"
                    title="Aumentar nível"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleExcluirDisciplina(poderSelecionado.nome)}
                  title="Excluir disciplina/poder deste monstro"
                  className="px-2.5 py-1 rounded-xs bg-[#260c11] hover:bg-red-900 border border-red-800/80 text-xs text-red-200 hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Excluir</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPoderSelecionadoNome(null)}
                  className="text-[#a89f91] hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {detalhePoderModal ? (
                <>
                  <p className="text-xs sm:text-sm text-[#e7dfd5] font-serif leading-relaxed bg-[#0c070a] border border-[#2d1217] rounded-xs p-3.5">
                    {detalhePoderModal.descricaoGeral}
                  </p>

                  <div className="space-y-2.5">
                    <h4 className="text-xs font-gothic font-bold uppercase tracking-wider text-purple-300">
                      Poderes e Testes (até o Nível {poderSelecionado.nivel})
                    </h4>

                    {(detalhePoderModal.poderes.filter((p) => p.nivel <= poderSelecionado.nivel)
                      .length > 0
                      ? detalhePoderModal.poderes.filter((p) => p.nivel <= poderSelecionado.nivel)
                      : detalhePoderModal.poderes
                    ).map((item, idx) => (
                      <div
                        key={`${item.nivel}_${item.nomePoder}_${idx}`}
                        className="bg-[#160c13] border border-[#3b181b] rounded-xs p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="text-xs sm:text-sm font-bold text-white">
                            Nível {item.nivel} — {item.nomePoder}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {item.custo && item.custo !== 'Nenhum' && (
                              <span className="px-2 py-0.5 rounded-xs bg-[#261217] border border-[#522228] text-[10px] font-mono text-red-300">
                                Custo: {item.custo}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setPoderEditando({
                                  disciplinaId: detalhePoderModal.id,
                                  disciplinaNome: detalhePoderModal.nome,
                                  poder: item,
                                })
                              }
                              title="Editar teste ou descrição deste poder"
                              className="px-2 py-0.5 rounded-xs bg-[#1f1318] hover:bg-[#341a22] border border-[#522228] hover:border-[#d4af37] text-[10px] font-mono text-[#d4af37] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Editar</span>
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                          <span className="px-2 py-0.5 rounded-xs bg-[#0d080a] border border-[#3b181b] text-sky-300">
                            Teste: {item.paradaDados}
                          </span>
                          <span className="px-2 py-0.5 rounded-xs bg-[#0d080a] border border-[#3b181b] text-[#d4af37]">
                            Dif: {item.dificuldade}
                          </span>
                          {item.duracao && (
                            <span className="px-2 py-0.5 rounded-xs bg-[#0d080a] border border-[#3b181b] text-[#a89f91]">
                              Duração: {item.duracao}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#ded6cb] font-serif leading-relaxed">
                          {item.efeito}
                        </p>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="bg-[#160c13] border border-[#3b181b] rounded-xs p-4 text-xs text-[#ded6cb] space-y-2">
                  <p>
                    Poder de nível <strong className="text-[#d4af37]">{poderSelecionado.nivel}</strong>.
                  </p>
                  {poderSelecionado.resumo && (
                    <p className="font-serif text-[#cfc6ba]">{poderSelecionado.resumo}</p>
                  )}
                </div>
              )}
            </div>

            <div className="bg-[#140a0f] border-t border-[#2d1217] px-5 py-3 flex justify-end">
              <button
                type="button"
                onClick={() => setPoderSelecionadoNome(null)}
                className="px-4 py-1.5 rounded-xs bg-[#241318] hover:bg-[#3b181b] border border-[#522228] text-xs font-gothic font-bold uppercase tracking-wider text-white cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE AVISO PARA CONFIRMAR DECLARAÇÃO DE MORTE (EVITA TOQUE ACIDENTAL) */}
      {instanciaParaConfirmarMorte && (
        <div
          onClick={() => setInstanciaParaConfirmarMorte(null)}
          className="fixed inset-0 z-[70] bg-black/88 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#14090d] border-2 border-[#8b0000] rounded-sm p-6 space-y-4 shadow-2xl text-center"
          >
            <div className="flex justify-center">
              <div className="p-3 rounded-full bg-red-950/80 border border-red-700/70">
                <CaveiraOssosX className="w-9 h-9 text-red-400" />
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-lg font-gothic font-bold uppercase tracking-wider text-white">
                Declarar Inimigo Morto?
              </h3>
              <p className="text-xs text-[#e8dfd5] leading-relaxed">
                Tem certeza que deseja encerrar e fechar{' '}
                <strong className="text-[#d4af37]">{instanciaParaConfirmarMorte.nome}</strong>? Ao clicar neste monstro novamente no Bestiário, ele será reiniciado do zero.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setInstanciaParaConfirmarMorte(null)}
                className="flex-1 py-2 px-3 rounded-xs bg-[#1b1115] hover:bg-[#2a171f] border border-[#3b181b] text-xs font-semibold text-[#ded6cb] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => executarDeclaracaoMorte(instanciaParaConfirmarMorte)}
                className="flex-1 py-2 px-3 rounded-xs bg-[#8b0000] hover:bg-[#a30d12] border border-red-500 text-xs font-gothic font-bold uppercase tracking-wider text-white cursor-pointer"
              >
                Sim, Encerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {poderEditando && (
        <ModalEditarTestePoder
          alvo={poderEditando}
          temOverride={Boolean(
            (config.overridesTestesDisciplinas || {})[
              gerarChaveOverridePoder(
                poderEditando.disciplinaId,
                poderEditando.poder.nivel,
                poderEditando.poder.nomePoderBase || poderEditando.poder.nomePoder
              )
            ]
          )}
          onSalvar={handleSalvarOverridePoderBestiario}
          onRestaurarPadrao={handleRestaurarOverridePoderBestiario}
          onFechar={() => setPoderEditando(null)}
        />
      )}
    </div>
  );
};
