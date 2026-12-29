import type {
  Personagem,
  User,
  UserRole,
  NivelVitalidade,
  ConfiguracaoMesa,
  LogAlteracao,
  QualidadeDefeitoItem,
  DadosElisio,
  CatalogoArmaItem,
  CatalogoArmaduraItem,
  TabelaTeste,
  InstanciaBestiarioAtiva,
  OverrideTestePoderDisciplina,
  DadosCronicaMestre,
} from '../types';
import { ATALHOS_CARD_PADRAO } from '../data/atalhosCard';
import { calcularGeracaoEpoolSangue } from '../data/darkAges1e';
import { ARMAS_CATALOGO_1E, ARMADURAS_CATALOGO_1E } from '../data/combate1E';
import { TABELAS_TESTES_PADRAO_1E } from '../data/tabelasTestes1E';
import { QUALIDADES_DEFEITOS_1E } from '../data/qualidadesDefeitos1E';

const STORAGE_KEY_PERSONAGENS = 'vampiro_dark_ages_personagens_v1';
const STORAGE_KEY_USERS_LEGACY = 'vampiro_dark_ages_users_v1';
const STORAGE_KEY_MESTRE_ID = 'vampiro_dark_ages_mestre_id_v1';
const STORAGE_KEY_AUTH = 'vampiro_dark_ages_auth_v1';
const STORAGE_KEY_CONFIG = 'vampiro_dark_ages_config_v1';
const STORAGE_KEY_CRONICA = 'vampiro_dark_ages_cronica_v1';

// Evita que um GET imediato (ao voltar para o painel ou abrir Diablerie) sobrescreva um POST recém-disparado
const salvamentosPendentes = new Set<Promise<void>>();
const registrarSalvamentoPendente = (promessa: Promise<void>) => {
  salvamentosPendentes.add(promessa);
  promessa.finally(() => {
    salvamentosPendentes.delete(promessa);
  });
  return promessa;
};
const aguardarSalvamentosPendentes = async () => {
  if (salvamentosPendentes.size === 0) return;
  await Promise.allSettled(Array.from(salvamentosPendentes));
};

// Limpeza imediata do cache legado de múltiplos usuários/contas demo no navegador
try {
  localStorage.removeItem(STORAGE_KEY_USERS_LEGACY);
} catch {
  // Ignora ambientes sem localStorage
}

export const DADOS_ELISIO_PADRAO: DadosElisio = {
  imagem: '',
  historia: 'Sob o manto solene da Pax Cainita e as leis inquebrantáveis da Primeira Tradição, o Elísio ergue-se como solo sagrado em nossa noite medieval. Aqui, sob os arcos góticos e afrescos iluminados por tochas, toda violência física ou o uso ofensivo de Disciplinas é terminantemente proibido sob pena de Morte Final pelo Príncipe da cidade. O Elísio é o palco primordial das cortes cainitas: o teatro das intrigas políticas, da etiqueta feudal, das deliberações de justiça e dos pactos secretos entre os clãs.',
  hierarquia: [
    { id: 'cargo_principe', cargo: 'Príncipe', categoria: 'principe' },
    { id: 'cargo_xerife', cargo: 'Xerife', categoria: 'xerife' },
    { id: 'cargo_senescal', cargo: 'Senescal', categoria: 'senescal_algoz' },
    { id: 'cargo_algoz', cargo: 'Algoz', categoria: 'senescal_algoz' },
    { id: 'cargo_nobre_1', cargo: 'Nobre / Primigênie', categoria: 'nobres' },
    { id: 'cargo_nobre_2', cargo: 'Nobre / Primigênie', categoria: 'nobres' },
    { id: 'cargo_harpia_1', cargo: 'Primeira Hárpia', categoria: 'harpias' },
    { id: 'cargo_soldado_1', cargo: 'Soldado de Elite', categoria: 'soldados_elite' },
  ],
};

function normalizarDadosElisio(elisio?: DadosElisio): DadosElisio {
  if (!elisio || !Array.isArray(elisio.hierarquia)) {
    return DADOS_ELISIO_PADRAO;
  }
  const temSoldados = elisio.hierarquia.some((c) => c.categoria === 'soldados_elite');
  if (!temSoldados) {
    return {
      ...elisio,
      hierarquia: [
        ...elisio.hierarquia,
        { id: 'cargo_soldado_1', cargo: 'Soldado de Elite', categoria: 'soldados_elite' },
      ],
    };
  }
  return elisio;
}

export const CONFIGURACAO_MESA_PADRAO: ConfiguracaoMesa = {
  pontosAtributos: {
    primario: 7,
    secundario: 5,
    terciario: 3,
  },
  pontosHabilidades: {
    primario: 13,
    secundario: 9,
    terciario: 5,
  },
  pontosDisciplinas: 4, // CANÔNICO 1ª EDIÇÃO (4 pontos para disciplinas na criação!)
  pontosAntecedentes: 5,
  pontosVirtudes: 7,
  pontosBonus: 15,
  maxPontosDefeitos: 7,
  atalhosCard: ATALHOS_CARD_PADRAO,
  elisio: DADOS_ELISIO_PADRAO,
  catalogoArmas: ARMAS_CATALOGO_1E,
  catalogoArmaduras: ARMADURAS_CATALOGO_1E,
  catalogoQualidadesDefeitos: QUALIDADES_DEFEITOS_1E,
  catalogoLivro1eVersao: 2,
  tabelasTestes: TABELAS_TESTES_PADRAO_1E,
  overridesTestesDisciplinas: {},
  personagensSessaoIds: [],
  personagensMissaoIds: [],
  bestiarioAtivos: [],
};

export const NIVEIS_VITALIDADE_PADRAO: NivelVitalidade[] = [
  { id: '1', nome: 'Escoriado', penalidade: '0', dano: 'nenhum' },
  { id: '2', nome: 'Machucado', penalidade: '-1', dano: 'nenhum' },
  { id: '3', nome: 'Ferido', penalidade: '-1', dano: 'nenhum' },
  { id: '4', nome: 'Ferido Gravemente', penalidade: '-2', dano: 'nenhum' },
  { id: '5', nome: 'Espancado', penalidade: '-2', dano: 'nenhum' },
  { id: '6', nome: 'Aleijado', penalidade: '-5', dano: 'nenhum' },
  { id: '7', nome: 'Incapacitado', penalidade: 'Incapaz', dano: 'nenhum' },
];

/**
 * Sincroniza os níveis de vitalidade do personagem conforme a qualidade 'Corpo Grande':
 * - Se possui 'Corpo Grande', recebe 1 nível extra de Escoriado (2 caixas de Escoriado no total).
 * - Se não possui, mantém 1 único nível de Escoriado.
 */
export function ajustarVitalidadeCorpoGrande(
  vitalidade: NivelVitalidade[] = NIVEIS_VITALIDADE_PADRAO,
  qualidadesDefeitos?: QualidadeDefeitoItem[]
): NivelVitalidade[] {
  const temCorpoGrande = (qualidadesDefeitos || []).some(
    (qd) => qd.nome?.toLowerCase().trim() === 'corpo grande'
  );

  const base = Array.isArray(vitalidade) && vitalidade.length > 0
    ? vitalidade.map((n) => ({ ...n }))
    : NIVEIS_VITALIDADE_PADRAO.map((n) => ({ ...n }));

  const escoriados = base.filter((v) => v.nome.toLowerCase().trim() === 'escoriado');

  const temEscoriadoCorpoGrande = base.some((v) => v.id === '1_extra');

  if (temCorpoGrande) {
    if (!temEscoriadoCorpoGrande && escoriados.length <= 1) {
      const idx = base.findIndex((v) => v.nome.toLowerCase().trim() === 'escoriado');
      base.splice((idx >= 0 ? idx : 0) + 1, 0, {
        id: '1_extra',
        nome: 'Escoriado',
        penalidade: '0',
        dano: 'nenhum',
      });
      return base;
    }
  } else {
    if (temEscoriadoCorpoGrande) {
      return base.filter((v) => v.id !== '1_extra');
    }
  }

  return base;
}

export const PERSONAGEM_ZERADO_MODELO: Omit<Personagem, 'id' | 'createdAt' | 'updatedAt'> = {
  usuarioId: '',
  usuarioNome: '',
  tipo: 'jogador',
  nome: 'Novo Cainita',
  jogador: '',
  cronica: 'Idade das Trevas',
  comportamento: '',
  cla: '',
  natureza: '',
  geracao: '12ª Geração',
  refugio: '',
  conceito: '',
  senhor: '',
  criacao: {
    status: 'em_criacao',
    etapa: 'prioridades',
    disciplinasPrimariasIds: [],
    pontosBonusGastos: 0,
  },
  atributos: {
    // Todos começam com 1 ponto base obrigatório
    forca: 1,
    destreza: 1,
    vigor: 1,
    carisma: 1,
    manipulacao: 1,
    aparencia: 1,
    percepcao: 1,
    inteligencia: 1,
    raciocinio: 1,
  },
  habilidades: {
    // Talentos (10 no livro)
    representacao: 0,
    prontidao: 0,
    esportes: 0,
    briga: 0,
    esquiva: 0,
    empatia: 0,
    intimidacao: 0,
    crime: 0,
    lideranca: 0,
    labia: 0,

    // Perícias (10 no livro)
    empatiaAnimais: 0,
    arqueirismo: 0,
    artesanato: 0,
    etiqueta: 0,
    herborismo: 0,
    armasBrancas: 0,
    musica: 0,
    cavalgar: 0,
    furtividade: 0,
    sobrevivencia: 0,

    // Conhecimentos (10 no livro)
    instrucao: 0,
    sabedoriaPopular: 0,
    investigacao: 0,
    direito: 0,
    linguistica: 0,
    medicina: 0,
    ocultismo: 0,
    politica: 0,
    ciencia: 0,
    senescalia: 0,
  },
  disciplinas: [],
  antecedentes: [],
  qualidadesDefeitos: [],
  habilidadesSecundarias: [],
  virtudes: {
    tipoConsciencia: 'consciencia',
    consciencia: 1,
    tipoAutocontrole: 'autocontrole',
    autocontrole: 1,
    coragem: 1,
  },
  caminho: 'Caminho da Humanidade',
  caminhoNivel: 2,
  forcaDeVontade: 1,
  forcaDeVontadeGasta: 0,
  pontosDeSangueMax: 11,
  pontosDeSangueAtual: 11,
  fraqueza: '',
  vitalidade: NIVEIS_VITALIDADE_PADRAO.map((n) => ({ ...n })),
  xp: {
    atual: 0,
    totalGasto: 0,
    historico: '',
  },
  armas: [
    {
      id: 'arma_espada',
      nome: 'Espada Larga',
      dificuldade: '6',
      dano: 'For+4',
      ocultacao: 'Bainha no cinto',
      alcance: 'Corpo a corpo',
    },
    {
      id: 'arma_adaga',
      nome: 'Adaga de Aço',
      dificuldade: '4',
      dano: 'For+1',
      ocultacao: 'Manga / Bota',
      alcance: 'Corpo a corpo',
    },
  ],
  armaduras: [
    {
      id: 'arm_cota',
      nome: 'Cota de Malha',
      classe: '2',
      penalidade: '-1',
    },
  ],
  lacosDeSangue: [],
  perturbacoes: [],
  linhasTaumaturgia: [],
  rituais: [],
  aparencia: {
    idade: '28 anos',
    idadeAparente: '25 anos',
    abraco: '1230 d.C.',
    cabelos: 'Negros',
    raca: 'Caucasiana',
    olhos: 'Castanhos profundos',
    sexo: 'Masculino',
    nacionalidade: 'França Medieval',
    altura: '1,80 m',
    peso: '78 kg',
  },
  biografia: {
    historia: 'Cavaleiro errante que cruzou a Europa durante as Cruzadas...',
    preludio: 'Abraçado em uma cripta sob uma catedral em ruínas.',
    objetivos: 'Proteger seu refúgio e descobrir os segredos de seu senhor.',
    notas: 'Porta um anel com o brasão de sua antiga linhagem mortal.',
  },
};

/**
 * Normaliza e sincroniza retroativamente regras canônicas da 1ª Edição (1996/Devir 1998):
 * 1. Trilha = Consciência + Autocontrole (Mínimo igual à soma, máx 10).
 * 2. Força de Vontade = Coragem (Mínimo igual à Coragem, máx 10).
 * 3. Geração e Reserva de Sangue sincronizadas com o Antecedente Geração.
 */
export function normalizarPersonagem(p: Personagem): Personagem {
  if (!p) return p;
  const copia = { ...p };

  const c = copia.virtudes?.consciencia ?? 1;
  const a = copia.virtudes?.autocontrole ?? 1;
  const cor = copia.virtudes?.coragem ?? 1;

  const trilhaEsperada = Math.min(10, Math.max(1, c + a));
  const vontadeEsperada = Math.min(10, Math.max(1, cor));

  const isEmCriacao = copia.criacao?.status === 'em_criacao';
  const isEtapaIniciais =
    copia.criacao?.etapa === 'iniciais' || copia.criacao?.etapa === 'prioridades';

  if (isEmCriacao && isEtapaIniciais) {
    if (copia.caminhoNivel !== trilhaEsperada) {
      copia.caminhoNivel = trilhaEsperada;
    }
    if (copia.forcaDeVontade !== vontadeEsperada) {
      copia.forcaDeVontade = vontadeEsperada;
    }
  } else {
    // Para fichas na etapa de bônus ou criadas anteriormente,
    // Trilha e Força de Vontade nunca podem ser menores que os valores base das virtudes
    if (!copia.caminhoNivel || copia.caminhoNivel < trilhaEsperada) {
      copia.caminhoNivel = trilhaEsperada;
    }
    if (!copia.forcaDeVontade || copia.forcaDeVontade < vontadeEsperada) {
      copia.forcaDeVontade = vontadeEsperada;
    }

    // Se estiver em modo de bônus mas ainda sem snapshot registrado (retrocompatibilidade)
    if (isEmCriacao && copia.criacao?.etapa === 'bonus' && !copia.criacao.snapshotIniciais) {
      copia.criacao.snapshotIniciais = {
        atributos: { ...copia.atributos },
        habilidades: { ...copia.habilidades },
        disciplinas: copia.disciplinas?.map((d) => ({ id: d.id, nome: d.nome, nivel: Math.min(d.nivel, 1) })),
        antecedentes: copia.antecedentes?.map((a) => ({ id: a.id, nome: a.nome, nivel: a.nivel })),
        virtudes: { ...copia.virtudes },
        forcaDeVontade: vontadeEsperada,
        caminhoNivel: trilhaEsperada,
      };
    }
  }

  // Sincronizar Antecedente Geração se presente
  if (copia.antecedentes && Array.isArray(copia.antecedentes)) {
    const antGeracao = copia.antecedentes.find(
      (ant) =>
        ant.nome.toLowerCase().trim() === 'geração' ||
        ant.nome.toLowerCase().trim() === 'geracao'
    );
    const pontos = antGeracao ? antGeracao.nivel : 0;
    const info = calcularGeracaoEpoolSangue(pontos);
    if (!copia.geracao || copia.geracao !== info.geracaoNome) {
      copia.geracao = info.geracaoNome;
    }
    if (!copia.pontosDeSangueMax || copia.pontosDeSangueMax !== info.reservaSangueMax) {
      copia.pontosDeSangueMax = info.reservaSangueMax;
    }
  } else {
    if (!copia.geracao) copia.geracao = '12ª Geração';
    if (!copia.pontosDeSangueMax || copia.pontosDeSangueMax === 10) {
      copia.pontosDeSangueMax = 11;
    }
  }

  // Migração e normalização de habilidades para o padrão oficial da 1ª Edição (Devir 1998)
  if (copia.habilidades) {
    const h = copia.habilidades as any;
    copia.habilidades = {
      // Talentos (10 no livro)
      representacao: h.representacao ?? h.expressao ?? 0,
      prontidao: h.prontidao ?? 0,
      esportes: h.esportes ?? 0,
      briga: h.briga ?? 0,
      esquiva: h.esquiva ?? 0,
      empatia: h.empatia ?? 0,
      intimidacao: h.intimidacao ?? 0,
      crime: h.crime ?? h.ladinagem ?? 0,
      lideranca: h.lideranca ?? 0,
      labia: h.labia ?? h.manha ?? 0,

      // Perícias (10 no livro)
      empatiaAnimais: h.empatiaAnimais ?? 0,
      arqueirismo: h.arqueirismo ?? h.tiroComArco ?? 0,
      artesanato: h.artesanato ?? 0,
      etiqueta: h.etiqueta ?? 0,
      herborismo: h.herborismo ?? h.herbalismo ?? 0,
      armasBrancas: h.armasBrancas ?? 0,
      musica: h.musica ?? 0,
      cavalgar: h.cavalgar ?? h.cavalaria ?? 0,
      furtividade: h.furtividade ?? 0,
      sobrevivencia: h.sobrevivencia ?? 0,

      // Conhecimentos (10 no livro)
      instrucao: h.instrucao ?? h.academicos ?? 0,
      sabedoriaPopular: h.sabedoriaPopular ?? 0,
      investigacao: h.investigacao ?? 0,
      direito: h.direito ?? 0,
      linguistica: h.linguistica ?? 0,
      medicina: h.medicina ?? 0,
      ocultismo: h.ocultismo ?? 0,
      politica: h.politica ?? 0,
      ciencia: h.ciencia ?? 0,
      senescalia: h.senescalia ?? h.senescencia ?? 0,
    };
  }

  // Sincronizar Vitalidade com a qualidade 'Corpo Grande'
  copia.vitalidade = ajustarVitalidadeCorpoGrande(copia.vitalidade, copia.qualidadesDefeitos);

  // Normalização de criação para NPCs (preserva status se já definido ou padrão finalizada)
  if (copia.tipo === 'npc') {
    copia.criacao = {
      status: copia.criacao?.status || 'finalizada',
      etapa: copia.criacao?.etapa || 'concluida',
      disciplinasPrimariasIds: copia.criacao?.disciplinasPrimariasIds || [],
      pontosBonusGastos: copia.criacao?.pontosBonusGastos || 0,
    };
  }

  // Garantir integridade de Habilidades Secundárias
  if (!Array.isArray(copia.habilidadesSecundarias)) {
    copia.habilidadesSecundarias = [];
  }

  // Garantir integridade do objeto de Experiência (XP)
  if (!copia.xp) {
    copia.xp = { atual: 0, totalGasto: 0, historico: '' };
  } else {
    copia.xp = {
      atual: Number(copia.xp.atual) || 0,
      totalGasto: Number(copia.xp.totalGasto) || 0,
      historico: copia.xp.historico || '',
    };
  }

  // Normalização retroativa de Objetivo Condutor para o valor canônico da 1ª Edição (2 pontos)
  if (copia.qualidadesDefeitos && Array.isArray(copia.qualidadesDefeitos)) {
    copia.qualidadesDefeitos = copia.qualidadesDefeitos.map((qd) => {
      if (qd.nome?.toLowerCase().trim() === 'objetivo condutor' && qd.custo === 3) {
        return { ...qd, custo: 2 };
      }
      return qd;
    });
  }

  // Normalização retroativa de atalhos de dados (evitar duplicação de Vigor em Absorção)
  if (copia.atalhosCard && Array.isArray(copia.atalhosCard)) {
    copia.atalhosCard = copia.atalhosCard.map((a: any) => {
      if (a.id === 'vigorar' && (a.traco1 === 'vigor' || a.traco2 === 'absorcao')) {
        return { ...a, nome: 'Absorção de Dano', traco1: 'absorcao', traco2: 'nenhum' };
      }
      return a;
    });
  }

  // Integridade de Diablerie Ativa e Morte Final por Diablerie
  if (copia.diablerieAtiva && typeof copia.diablerieAtiva === 'object') {
    copia.diablerieAtiva = {
      ...copia.diablerieAtiva,
      atributos: copia.diablerieAtiva.atributos || {},
      habilidades: copia.diablerieAtiva.habilidades || {},
      disciplinas: Array.isArray(copia.diablerieAtiva.disciplinas)
        ? copia.diablerieAtiva.disciplinas
        : [],
    };
    if (copia.almaManchadaDiablerie !== false) {
      copia.almaManchadaDiablerie = true;
    }
  } else if (copia.diablerieAtiva === null) {
    delete copia.diablerieAtiva;
  }

  if (copia.morteFinalDiablerie && typeof copia.morteFinalDiablerie === 'object') {
    copia.morteFinalDiablerie = { ...copia.morteFinalDiablerie };
  } else if (copia.morteFinalDiablerie === null) {
    delete copia.morteFinalDiablerie;
  }

  if (!Array.isArray(copia.metaDisciplinas)) {
    copia.metaDisciplinas = [];
  }

  if (!Array.isArray(copia.trofeusDiablerie)) {
    copia.trofeusDiablerie = [];
  }

  // Garantir integridade das Observações da Crônica
  if (Array.isArray(copia.observacoes)) {
    copia.observacoes = copia.observacoes
      .filter((obs) => obs && typeof obs.texto === 'string')
      .map((obs, idx) => ({
        ...obs,
        numero: typeof obs.numero === 'number' && obs.numero > 0 ? obs.numero : idx + 1,
      }));
  }

  return copia;
}

function garantirCatalogosMesa(alvo: ConfiguracaoMesa): boolean {
  let alterou = false;
  if (alvo.catalogoLivro1eVersao !== 2) {
    alvo.catalogoArmas = ARMAS_CATALOGO_1E;
    alvo.catalogoArmaduras = ARMADURAS_CATALOGO_1E;
    alvo.catalogoLivro1eVersao = 2;
    alterou = true;
  } else {
    if (!Array.isArray(alvo.catalogoArmas) || alvo.catalogoArmas.length === 0) {
      alvo.catalogoArmas = ARMAS_CATALOGO_1E;
      alterou = true;
    } else {
      let armasAtualizadas = [...alvo.catalogoArmas];
      if (!armasAtualizadas.some((a: CatalogoArmaItem) => a.categoria === 'escudo')) {
        const escudosPadrao = ARMAS_CATALOGO_1E.filter((a) => a.categoria === 'escudo');
        armasAtualizadas = [...armasAtualizadas, ...escudosPadrao];
        alterou = true;
      }
      if (
        !armasAtualizadas.some(
          (a: CatalogoArmaItem) => (a.nome || '').trim().toLowerCase() === 'montante'
        )
      ) {
        const modeloMontante = ARMAS_CATALOGO_1E.find((a) => a.nome === 'Montante');
        if (modeloMontante) {
          const idxEspLonga = armasAtualizadas.findIndex(
            (a) => (a.nome || '').trim().toLowerCase() === 'espada longa'
          );
          if (idxEspLonga >= 0) {
            armasAtualizadas.splice(idxEspLonga + 1, 0, modeloMontante);
          } else {
            armasAtualizadas.push(modeloMontante);
          }
          alterou = true;
        }
      }
      alvo.catalogoArmas = armasAtualizadas;
    }
    if (!Array.isArray(alvo.catalogoArmaduras) || alvo.catalogoArmaduras.length === 0) {
      alvo.catalogoArmaduras = ARMADURAS_CATALOGO_1E;
      alterou = true;
    }
  }
  return alterou;
}

export const storageService = {
  // Configurações da Mesa
  getConfiguracaoMesa(): ConfiguracaoMesa {
    const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (!raw) {
      return CONFIGURACAO_MESA_PADRAO;
    }
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.atalhosCard || parsed.atalhosCard.length === 0) {
        parsed.atalhosCard = ATALHOS_CARD_PADRAO;
      } else {
        // Auto-sincronizar tipos de exibição canônicos: Esquiva (unidade), Iniciativa (d10) e Absorção limpa
        parsed.atalhosCard = parsed.atalhosCard.map((a: any) => {
          if (a.id === 'esquiva' && a.tipoExibicao === 'dados') {
            return { ...a, tipoExibicao: 'total' };
          }
          if (a.id === 'iniciativa' && a.tipoExibicao === 'total') {
            return { ...a, tipoExibicao: 'dados' };
          }
          if (a.id === 'vigorar' && (a.traco1 === 'vigor' || a.traco2 === 'absorcao')) {
            return { ...a, nome: 'Absorção de Dano', traco1: 'absorcao', traco2: 'nenhum' };
          }
          return a;
        });
      }
      if (parsed.maxPontosDefeitos === undefined) {
        parsed.maxPontosDefeitos = 7;
      }
      // Corrige caso estivesse com 3 legado do V:TM para o canônico 4 de Dark Ages 1ª Edição
      if (parsed.pontosDisciplinas === 3) {
        parsed.pontosDisciplinas = 4;
      }
      parsed.elisio = normalizarDadosElisio(parsed.elisio);
      garantirCatalogosMesa(parsed);
      if (!Array.isArray(parsed.tabelasTestes) || parsed.tabelasTestes.length === 0) {
        parsed.tabelasTestes = TABELAS_TESTES_PADRAO_1E;
      }
      if (!parsed.overridesTestesDisciplinas || typeof parsed.overridesTestesDisciplinas !== 'object') {
        parsed.overridesTestesDisciplinas = {};
      }
      if (!Array.isArray(parsed.bestiarioAtivos)) {
        parsed.bestiarioAtivos = [];
      }
      return { ...CONFIGURACAO_MESA_PADRAO, ...parsed };
    } catch {
      return CONFIGURACAO_MESA_PADRAO;
    }
  },

  async carregarConfiguracaoMesaRemota(): Promise<ConfiguracaoMesa> {
    try {
      const res = await fetch(`/api/config?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });
      if (res.ok) {
        const config = await res.json();
        if (config) {
          if (config.pontosDisciplinas === 3) {
            config.pontosDisciplinas = 4;
          }
          const mesclado = { ...CONFIGURACAO_MESA_PADRAO, ...config };
          mesclado.elisio = normalizarDadosElisio(mesclado.elisio);
          const precisaSincronizarMigracao = garantirCatalogosMesa(mesclado);
          if (!Array.isArray(mesclado.tabelasTestes) || mesclado.tabelasTestes.length === 0) {
            mesclado.tabelasTestes = TABELAS_TESTES_PADRAO_1E;
          }
          if (!mesclado.overridesTestesDisciplinas || typeof mesclado.overridesTestesDisciplinas !== 'object') {
            mesclado.overridesTestesDisciplinas = {};
          }
          if (!Array.isArray(mesclado.bestiarioAtivos)) {
            mesclado.bestiarioAtivos = [];
          }
          if (precisaSincronizarMigracao) {
            this.salvarConfiguracaoMesa(mesclado).catch(() => {});
          }
          if (mesclado.pontosDisciplinas === 3) {
            mesclado.pontosDisciplinas = 4;
          }
          if (Array.isArray(mesclado.atalhosCard)) {
            mesclado.atalhosCard = mesclado.atalhosCard.map((a: any) => {
              if (a.id === 'esquiva' && a.tipoExibicao === 'dados') {
                return { ...a, tipoExibicao: 'total' };
              }
              if (a.id === 'iniciativa' && a.tipoExibicao === 'total') {
                return { ...a, tipoExibicao: 'dados' };
              }
              if (a.id === 'vigorar' && (a.traco1 === 'vigor' || a.traco2 === 'absorcao')) {
                return { ...a, nome: 'Absorção de Dano', traco1: 'absorcao', traco2: 'nenhum' };
              }
              return a;
            });
          }
          localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(mesclado));
          return mesclado;
        }
      }
    } catch {
      // Falha de rede: usa cache local
    }
    return this.getConfiguracaoMesa();
  },

  async salvarConfiguracaoMesa(config: ConfiguracaoMesa): Promise<void> {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(config));
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      });
    } catch {
      // Ignora erro se estiver offline
    }
  },

  getDadosElisio(): DadosElisio {
    const config = this.getConfiguracaoMesa();
    return config.elisio || DADOS_ELISIO_PADRAO;
  },

  async salvarDadosElisio(dados: DadosElisio): Promise<void> {
    const config = this.getConfiguracaoMesa();
    config.elisio = dados;
    await this.salvarConfiguracaoMesa(config);
  },

  getBestiarioAtivos(): InstanciaBestiarioAtiva[] {
    const config = this.getConfiguracaoMesa();
    return Array.isArray(config.bestiarioAtivos) ? config.bestiarioAtivos : [];
  },

  async salvarBestiarioAtivos(ativos: InstanciaBestiarioAtiva[]): Promise<void> {
    const config = this.getConfiguracaoMesa();
    const atualizado: ConfiguracaoMesa = {
      ...config,
      bestiarioAtivos: ativos,
    };
    await this.salvarConfiguracaoMesa(atualizado);
  },

  getCatalogoArmas(): CatalogoArmaItem[] {
    const config = this.getConfiguracaoMesa();
    return Array.isArray(config.catalogoArmas) && config.catalogoArmas.length > 0
      ? config.catalogoArmas
      : ARMAS_CATALOGO_1E;
  },

  getCatalogoArmaduras(): CatalogoArmaduraItem[] {
    const config = this.getConfiguracaoMesa();
    return Array.isArray(config.catalogoArmaduras) && config.catalogoArmaduras.length > 0
      ? config.catalogoArmaduras
      : ARMADURAS_CATALOGO_1E;
  },

  async salvarCatalogoEquipamentos(
    armas: CatalogoArmaItem[],
    armaduras: CatalogoArmaduraItem[]
  ): Promise<void> {
    const config = this.getConfiguracaoMesa();
    config.catalogoArmas = armas;
    config.catalogoArmaduras = armaduras;
    await this.salvarConfiguracaoMesa(config);
  },

  getTabelasTestes(): TabelaTeste[] {
    const config = this.getConfiguracaoMesa();
    const salvas =
      Array.isArray(config.tabelasTestes) && config.tabelasTestes.length > 0
        ? config.tabelasTestes
        : TABELAS_TESTES_PADRAO_1E;

    // Garante que tabelas canônicas recém-adicionadas entrem automaticamente se não existirem
    const idsExistentes = new Set(salvas.map((t) => t.id));
    const faltantes = TABELAS_TESTES_PADRAO_1E.filter((p) => !idsExistentes.has(p.id));
    return faltantes.length > 0 ? [...salvas, ...faltantes] : salvas;
  },

  async salvarTabelasTestes(tabelas: TabelaTeste[]): Promise<void> {
    const config = this.getConfiguracaoMesa();
    config.tabelasTestes = tabelas;
    await this.salvarConfiguracaoMesa(config);
  },

  async salvarOverridesTestesDisciplinas(
    overrides: Record<string, OverrideTestePoderDisciplina>
  ): Promise<void> {
    const config = this.getConfiguracaoMesa();
    config.overridesTestesDisciplinas = overrides;
    await this.salvarConfiguracaoMesa(config);
  },

  getDadosCronicaMestre(): DadosCronicaMestre {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CRONICA);
      if (!raw) return { cenarios: [] };
      const parsed = JSON.parse(raw);
      return {
        cenarioAtivoId: parsed?.cenarioAtivoId,
        cenarios: Array.isArray(parsed?.cenarios) ? parsed.cenarios : [],
      };
    } catch {
      return { cenarios: [] };
    }
  },

  async carregarCronicaRemota(usuarioAtual?: User | null): Promise<DadosCronicaMestre> {
    if (!usuarioAtual || usuarioAtual.role !== 'mestre') {
      return { cenarios: [] };
    }
    try {
      await aguardarSalvamentosPendentes();
      const params = new URLSearchParams({
        usuarioId: usuarioAtual.id,
        role: usuarioAtual.role,
        _t: Date.now().toString(),
      });
      const res = await fetch(`/api/cronica?${params.toString()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });
      if (res.ok) {
        const dados = await res.json();
        if (dados && Array.isArray(dados.cenarios)) {
          const limpo: DadosCronicaMestre = {
            cenarioAtivoId: dados.cenarioAtivoId,
            cenarios: dados.cenarios,
          };
          localStorage.setItem(STORAGE_KEY_CRONICA, JSON.stringify(limpo));
          return limpo;
        }
      }
    } catch {
      // Offline: usa cache local
    }
    return this.getDadosCronicaMestre();
  },

  async salvarCronicaMestre(
    dados: DadosCronicaMestre,
    usuarioAtual?: User | null
  ): Promise<void> {
    const limpo: DadosCronicaMestre = {
      cenarioAtivoId: dados.cenarioAtivoId,
      cenarios: Array.isArray(dados.cenarios) ? dados.cenarios : [],
    };
    localStorage.setItem(STORAGE_KEY_CRONICA, JSON.stringify(limpo));
    if (!usuarioAtual || usuarioAtual.role !== 'mestre') return;
    const req = (async () => {
      try {
        await fetch('/api/cronica', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            usuarioId: usuarioAtual.id,
            role: usuarioAtual.role,
            dados: limpo,
          }),
        });
      } catch {
        // Offline: cache local já salvo
      }
    })();
    await registrarSalvamentoPendente(req);
  },

  async salvarJogadoresSessao(
    personagensSessaoIds: string[],
    personagensMissaoIds?: string[]
  ): Promise<ConfiguracaoMesa> {
    const config = this.getConfiguracaoMesa();
    const atualizado: ConfiguracaoMesa = {
      ...config,
      personagensSessaoIds: Array.from(new Set(personagensSessaoIds)),
      personagensMissaoIds: Array.from(
        new Set(
          personagensMissaoIds !== undefined
            ? personagensMissaoIds
            : config.personagensMissaoIds || []
        )
      ),
    };
    await this.salvarConfiguracaoMesa(atualizado);
    return atualizado;
  },

  // Usuários e Autenticação (sem armazenamento de lista multiusuário/contas demo em cache local)
  getMestreIdCache(): string | null {
    try {
      return localStorage.getItem(STORAGE_KEY_MESTRE_ID);
    } catch {
      return null;
    }
  },

  setMestreIdCache(id: string | null): void {
    try {
      if (id) {
        localStorage.setItem(STORAGE_KEY_MESTRE_ID, id);
      } else {
        localStorage.removeItem(STORAGE_KEY_MESTRE_ID);
      }
    } catch {
      // Ignora ambientes sem localStorage
    }
  },

  isFichaRestritaAoMestre(p: Personagem, user?: User | null): boolean {
    if (!user || user.role !== 'jogador') return false;
    if (p.tipo === 'npc') return true;
    const mestreId = this.getMestreIdCache();
    return Boolean(mestreId && p.usuarioId === mestreId);
  },

  async login(identificador: string, senha?: string): Promise<User> {
    const clean = identificador.toLowerCase().trim();

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nick: clean, senha: senha || '' }),
      });

      if (res.ok) {
        const user: User = await res.json();
        this.setUsuarioAtual(user);
        if (user.role === 'mestre') {
          this.setMestreIdCache(user.id);
        }
        return user;
      }

      const erroJson = await res.json().catch(() => null);
      throw new Error(erroJson?.erro || 'Nick ou Senha incorretos.');
    } catch (err) {
      if (err instanceof Error && !err.message.toLowerCase().includes('fetch')) {
        throw err;
      }
      throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão.');
    }
  },

  async cadastrar(
    nome: string,
    nick: string,
    senha?: string,
    role: UserRole = 'jogador',
    email?: string
  ): Promise<User> {
    const cleanNick = nick.toLowerCase().trim().replace(/\s+/g, '');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome: nome.trim(),
          nick: cleanNick,
          senha: senha || '123',
          role,
          email: email || '',
        }),
      });

      if (res.ok) {
        const novo: User = await res.json();
        this.setUsuarioAtual(novo);
        if (novo.role === 'mestre') {
          this.setMestreIdCache(novo.id);
        }
        return novo;
      }

      const erroJson = await res.json().catch(() => null);
      throw new Error(erroJson?.erro || 'Erro ao registrar usuário no servidor.');
    } catch (err) {
      if (err instanceof Error && !err.message.toLowerCase().includes('fetch')) {
        throw err;
      }
      throw new Error('Não foi possível conectar ao servidor para concluir o cadastro.');
    }
  },

  getUsuarioAtual(): User | null {
    const raw = localStorage.getItem(STORAGE_KEY_AUTH);
    if (!raw) return null;
    try {
      const parsed: User = JSON.parse(raw);
      // Invalida automaticamente sessões antigas de contas de demonstração removidas
      if (parsed.id === 'mestre_demo' || parsed.id === 'jogador_demo') {
        localStorage.removeItem(STORAGE_KEY_AUTH);
        return null;
      }
      if (parsed.role === 'mestre') {
        this.setMestreIdCache(parsed.id);
      }
      return parsed;
    } catch {
      return null;
    }
  },

  setUsuarioAtual(user: User): void {
    localStorage.removeItem(STORAGE_KEY_USERS_LEGACY);
    localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
  },

  logout(): void {
    localStorage.removeItem(STORAGE_KEY_AUTH);
    localStorage.removeItem(STORAGE_KEY_USERS_LEGACY);
  },

  async validarSessaoAtual(): Promise<{ valida: boolean; usuario: User | null }> {
    const atual = this.getUsuarioAtual();
    if (!atual) {
      return { valida: false, usuario: null };
    }

    try {
      const res = await fetch(
        `/api/auth/validar-sessao?id=${encodeURIComponent(atual.id)}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            Pragma: 'no-cache',
          },
        }
      );

      if (res.status === 404 || res.status === 401) {
        this.logout();
        return { valida: false, usuario: null };
      }

      if (res.ok) {
        const data = await res.json();
        if (data && data.valido === false) {
          this.logout();
          return { valida: false, usuario: null };
        }
        if (data?.valido && data?.usuario) {
          this.setUsuarioAtual(data.usuario);
          if (data.usuario.role === 'mestre') {
            this.setMestreIdCache(data.usuario.id);
          }
          return { valida: true, usuario: data.usuario };
        }
      }
    } catch {
      // Se estiver offline, mantém sessão válida até reconexão
    }

    return { valida: true, usuario: atual };
  },

  async recuperarSenha(
    identificador: string,
    novaSenha: string,
    solicitanteId?: string
  ): Promise<string> {
    const clean = identificador.toLowerCase().trim();
    try {
      const res = await fetch('/api/auth/recuperar-senha', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nick: clean, novaSenha, solicitanteId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.erro || 'Falha ao redefinir senha.');
      }
      return data.mensagem || 'Senha redefinida com sucesso!';
    } catch (err: unknown) {
      if (err instanceof Error) throw err;
      throw new Error('Erro ao se comunicar com o servidor.');
    }
  },

  async buscarLogin(nome: string): Promise<Array<{ nome: string; nick: string; email?: string; role: string }>> {
    try {
      const res = await fetch('/api/auth/buscar-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: nome.trim() }),
      });
      if (res.ok) {
        return await res.json();
      }
      return [];
    } catch {
      return [];
    }
  },

  async excluirUsuario(id: string, solicitanteId?: string): Promise<boolean> {
    try {
      const query = solicitanteId ? `?solicitanteId=${encodeURIComponent(solicitanteId)}` : '';
      const res = await fetch(`/api/usuarios/${encodeURIComponent(id)}${query}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        localStorage.removeItem(STORAGE_KEY_USERS_LEGACY);
        // Limpar personagens desse usuário no cache local
        const personagens = this.getPersonagens().filter((p) => p.usuarioId !== id);
        localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(personagens));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  },

  async checarStatusMestre(): Promise<{ temMestre: boolean; mestreId?: string | null }> {
    try {
      const res = await fetch(`/api/auth/status-mestre?_t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });
      if (res.ok) {
        const data = await res.json();
        this.setMestreIdCache(data?.mestreId || null);
        return {
          temMestre: Boolean(data?.temMestre),
          mestreId: data?.mestreId || null,
        };
      }
    } catch {
      // Ignora erro de rede e usa cache apenas de mestreId
    }
    const localMestreId = this.getMestreIdCache();
    return {
      temMestre: Boolean(localMestreId),
      mestreId: localMestreId,
    };
  },

  async transferirMestre(
    mestreAtualId: string,
    novoMestreId: string
  ): Promise<{ success: boolean; mensagem: string }> {
    try {
      const res = await fetch('/api/usuarios/transferir-mestre', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mestreAtualId, novoMestreId }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.erro || 'Falha ao transferir privilégios de Mestre.');
      }

      this.setMestreIdCache(novoMestreId);
      localStorage.removeItem(STORAGE_KEY_USERS_LEGACY);

      // Se o usuário logado for o mestre antigo, atualiza seu auth para jogador
      const atual = this.getUsuarioAtual();
      if (atual && atual.id === mestreAtualId) {
        this.setUsuarioAtual({ ...atual, role: 'jogador' });
      }

      return { success: true, mensagem: data.mensagem };
    } catch (err: unknown) {
      if (err instanceof Error) throw err;
      throw new Error('Erro ao se comunicar com o servidor.');
    }
  },

  async registrarLogAlteracao(log: {
    personagemId: string;
    personagemNome: string;
    jogadorNome: string;
    tipo: 'xp' | 'atributo' | 'habilidade' | 'sangue' | 'vitalidade' | 'disciplina' | 'vontade' | 'caminho' | 'geral';
    descricao: string;
    detalhes?: string;
  }): Promise<void> {
    try {
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(log),
      });
    } catch {
      // offline / silently ignored
    }
  },

  async carregarLogs(): Promise<LogAlteracao[]> {
    try {
      const res = await fetch('/api/logs');
      if (res.ok) {
        return await res.json();
      }
      return [];
    } catch {
      return [];
    }
  },

  async limparLogs(): Promise<void> {
    try {
      await fetch('/api/logs', { method: 'DELETE' });
    } catch {
      // offline
    }
  },

  // Personagens (Sincronização em Nuvem e Cache Local)
  getPersonagens(): Personagem[] {
    const raw = localStorage.getItem(STORAGE_KEY_PERSONAGENS);
    if (!raw) {
      return [];
    }
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      let precisouSalvar = false;
      const normalizados = parsed.map((p: Personagem) => {
        const norm = normalizarPersonagem(p);
        if (
          norm.caminhoNivel !== p.caminhoNivel ||
          norm.forcaDeVontade !== p.forcaDeVontade ||
          norm.pontosDeSangueMax !== p.pontosDeSangueMax
        ) {
          precisouSalvar = true;
        }
        return norm;
      });
      if (precisouSalvar) {
        localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(normalizados));
      }
      return normalizados;
    } catch {
      return [];
    }
  },

  async sincronizarPersonagensRemotos(user: User): Promise<Personagem[]> {
    try {
      await aguardarSalvamentosPendentes();
      const res = await fetch(`/api/personagens?usuarioId=${user.id}&role=${user.role}&_t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
        },
      });
      if (res.ok) {
        const remotos: Personagem[] = await res.json();
        if (Array.isArray(remotos)) {
          const normalizados = remotos.map(normalizarPersonagem);

          // Regra de Sigilo Absoluto: Jogador visualiza seus próprios personagens e de outros jogadores (mas NUNCA NPCs ou fichas criadas pelo Mestre)
          if (user.role === 'jogador') {
            const mestreId = this.getMestreIdCache();
            const listaPermitida = normalizados.filter(
              (p) => p.tipo !== 'npc' && (!mestreId || p.usuarioId !== mestreId)
            );
            localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(listaPermitida));
            return listaPermitida;
          } else {
            localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(normalizados));

            // Se algum personagem remoto estava desatualizado no Cloudflare D1, atualiza no D1
            normalizados.forEach(async (p, idx) => {
              const original = remotos[idx];
              if (
                p.caminhoNivel !== original.caminhoNivel ||
                p.forcaDeVontade !== original.forcaDeVontade ||
                p.pontosDeSangueMax !== original.pontosDeSangueMax
              ) {
                try {
                  await fetch('/api/personagens', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(p),
                  });
                } catch { }
              }
            });

            return normalizados;
          }
        }
      }
    } catch {
      // Ignora erro e cai para os locais
    }
    return this.getPersonagensDoUsuario(user);
  },

  getPersonagensDoUsuario(user: User): Personagem[] {
    const todos = this.getPersonagens();
    if (user.role === 'mestre') {
      return todos;
    }
    // Regra estrita de sigilo: Jogador visualiza fichas onde tipo !== 'npc' e que não sejam do Mestre
    const mestreId = this.getMestreIdCache();
    return todos.filter((p) => p.tipo !== 'npc' && (!mestreId || p.usuarioId !== mestreId));
  },

  getPersonagem(id: string, user?: User | null): Personagem | null {
    const todos = this.getPersonagens();
    const p = todos.find((item) => item.id === id) ?? null;
    if (!p) return null;
    // Bloqueio de sigilo: Se o usuário informado for jogador, impede acesso a NPCs ou fichas criadas pelo Mestre
    if (this.isFichaRestritaAoMestre(p, user)) {
      return null;
    }
    return normalizarPersonagem(p);
  },

  async carregarPersonagemRemoto(id: string, user: User): Promise<Personagem | null> {
    try {
      await aguardarSalvamentosPendentes();
      const res = await fetch(
        `/api/personagens/${id}?usuarioId=${user.id}&role=${user.role}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
          },
        }
      );
      if (res.ok) {
        const remoto: Personagem = await res.json();
        if (remoto && remoto.id) {
          const norm = normalizarPersonagem(remoto);
          const todos = this.getPersonagens();
          const idx = todos.findIndex((item) => item.id === norm.id);
          if (idx >= 0) {
            todos[idx] = norm;
          } else {
            todos.unshift(norm);
          }
          localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(todos));
          return norm;
        }
      }
    } catch {
      // Offline fallback
    }
    return null;
  },

  async carregarNpcsDiablerie(usuarioId: string): Promise<Personagem[]> {
    try {
      await aguardarSalvamentosPendentes();
      const res = await fetch(
        `/api/npcs-diablerie?usuarioId=${encodeURIComponent(usuarioId)}&_t=${Date.now()}`,
        {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache',
          },
        }
      );
      if (res.ok) {
        const dados = await res.json();
        if (Array.isArray(dados)) {
          return dados.map(normalizarPersonagem);
        }
      }
    } catch {
      // Offline fallback
    }
    return [];
  },

  async executarConsumoDiablerie(params: {
    diableristaId: string;
    diableristaNome: string;
    diableristaCla?: string;
    alvoId: string;
    solicitanteId: string;
  }): Promise<{ success: boolean; erro?: string }> {
    const agoraIso = new Date().toISOString();
    const registroMorte = {
      diableristaId: params.diableristaId,
      diableristaNome: params.diableristaNome,
      diableristaCla: params.diableristaCla || '',
      data: agoraIso,
    };

    try {
      const res = await fetch('/api/diablerie/executar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        return {
          success: false,
          erro: data?.erro || 'Não foi possível consumir a ficha do alvo no servidor.',
        };
      }

      // Atualiza cache local caso o alvo esteja salvo localmente
      const todos = this.getPersonagens();
      const idx = todos.findIndex((p) => p.id === params.alvoId);
      if (idx >= 0) {
        todos[idx] = {
          ...todos[idx],
          disponivelDiablerie: false,
          morteFinalDiablerie: data?.morteFinalDiablerie || registroMorte,
          updatedAt: agoraIso,
        };
        localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(todos));
      }

      return { success: true };
    } catch {
      return {
        success: false,
        erro: 'Falha de conexão ao registrar a Morte Eterna do alvo.',
      };
    }
  },

  async salvarPersonagem(personagem: Personagem): Promise<void> {
    const todos = this.getPersonagens();
    const idx = todos.findIndex((p) => p.id === personagem.id);
    const anterior = idx >= 0 ? todos[idx] : null;
    const atualizado = {
      ...personagem,
      updatedAt: new Date().toISOString(),
    };
    if (idx >= 0) {
      todos[idx] = atualizado;
    } else {
      todos.unshift(atualizado);
    }
    localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(todos));

    // Detectar alterações importantes para registrar log em tempo real para o Mestre
    if (anterior) {
      if (anterior.pontosDeSangueAtual !== atualizado.pontosDeSangueAtual) {
        this.registrarLogAlteracao({
          personagemId: atualizado.id,
          personagemNome: atualizado.nome,
          jogadorNome: atualizado.jogador || atualizado.usuarioNome,
          tipo: 'sangue',
          descricao: `Reserva de Sangue alterada: ${anterior.pontosDeSangueAtual} → ${atualizado.pontosDeSangueAtual} (Máx: ${atualizado.pontosDeSangueMax})`,
        });
      }
      if (anterior.forcaDeVontadeGasta !== atualizado.forcaDeVontadeGasta) {
        const restoAnt = anterior.forcaDeVontade - (anterior.forcaDeVontadeGasta || 0);
        const restoAtu = atualizado.forcaDeVontade - (atualizado.forcaDeVontadeGasta || 0);
        this.registrarLogAlteracao({
          personagemId: atualizado.id,
          personagemNome: atualizado.nome,
          jogadorNome: atualizado.jogador || atualizado.usuarioNome,
          tipo: 'vontade',
          descricao: `Força de Vontade modificada: Restam ${restoAtu}/${atualizado.forcaDeVontade} (anterior: ${restoAnt})`,
        });
      }
      const danosAnt = anterior.vitalidade.filter((v) => v.dano !== 'nenhum').length;
      const danosAtu = atualizado.vitalidade.filter((v) => v.dano !== 'nenhum').length;
      if (danosAnt !== danosAtu) {
        this.registrarLogAlteracao({
          personagemId: atualizado.id,
          personagemNome: atualizado.nome,
          jogadorNome: atualizado.jogador || atualizado.usuarioNome,
          tipo: 'vitalidade',
          descricao: `Níveis de Vitalidade alterados: ${danosAtu} caixas de dano marcadas`,
        });
      }
    } else {
      this.registrarLogAlteracao({
        personagemId: atualizado.id,
        personagemNome: atualizado.nome,
        jogadorNome: atualizado.jogador || atualizado.usuarioNome,
        tipo: 'geral',
        descricao: `Nova ficha criada na crônica: ${atualizado.nome} (${atualizado.cla || 'Sem Clã'})`,
      });
    }

    // Sincronizar com Cloudflare D1 em segundo plano
    const req = (async () => {
      try {
        await fetch('/api/personagens', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(atualizado),
        });
      } catch {
        // Fica gravado no cache local se estiver offline
      }
    })();
    await registrarSalvamentoPendente(req);
  },

  criarNovoPersonagem(autor: User, tipo: 'jogador' | 'npc' = 'jogador'): Personagem {
    // Apenas o Mestre tem permissão para criar fichas do tipo NPC
    const tipoFinal: 'jogador' | 'npc' = tipo === 'npc' && autor.role === 'mestre' ? 'npc' : 'jogador';

    const novo: Personagem = {
      ...PERSONAGEM_ZERADO_MODELO,
      id: 'char_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      usuarioId: autor.id,
      usuarioNome: autor.nome,
      jogador: tipoFinal === 'jogador' ? autor.nome : '',
      tipo: tipoFinal,
      nome: tipoFinal === 'npc' ? 'Novo NPC da Crônica' : 'Novo Cainita',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      vitalidade: NIVEIS_VITALIDADE_PADRAO.map((n) => ({ ...n })),
      // NPCs iniciam em criação para distribuição livre de traços; após finalizar, passam a usar XP
      criacao: {
        status: 'em_criacao',
        etapa: tipoFinal === 'npc' ? 'concluida' : 'prioridades',
        disciplinasPrimariasIds: [],
        pontosBonusGastos: 0,
      },
    };
    this.salvarPersonagem(novo);
    return novo;
  },

  async excluirPersonagem(id: string): Promise<boolean> {
    const todos = this.getPersonagens();
    const filtrados = todos.filter((p) => p.id !== id);
    if (filtrados.length !== todos.length) {
      localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(filtrados));
    }

    try {
      await fetch(`/api/personagens/${id}`, { method: 'DELETE' });
      return true;
    } catch {
      return true;
    }
  },

  reabrirModoCriacao(id: string): Personagem | null {
    const todos = this.getPersonagens();
    const p = todos.find((item) => item.id === id);
    if (!p) return null;
    const atualizado: Personagem = {
      ...p,
      criacao: {
        ...(p.criacao || {
          distribuicaoAtributos: { fisica: 0, social: 0, mental: 0 },
          distribuicaoHabilidades: { talentos: 0, pericias: 0, conhecimentos: 0 },
          disciplinasPrimariasIds: [],
          pontosBonusGastos: 0,
        }),
        status: 'em_criacao',
        etapa: p.criacao?.etapa === 'concluida' ? 'bonus' : (p.criacao?.etapa || 'iniciais'),
      },
      updatedAt: new Date().toISOString(),
    };
    this.salvarPersonagem(atualizado);
    this.registrarLogAlteracao({
      personagemId: atualizado.id,
      personagemNome: atualizado.nome,
      jogadorNome: atualizado.jogador || atualizado.usuarioNome,
      tipo: 'geral',
      descricao: `O Narrador reabriu o Modo de Criação de Ficha para ${atualizado.nome}.`,
    });
    return atualizado;
  },

  travarModoCriacao(id: string): Personagem | null {
    const todos = this.getPersonagens();
    const p = todos.find((item) => item.id === id);
    if (!p) return null;
    const atualizado: Personagem = {
      ...p,
      criacao: {
        ...(p.criacao || {
          distribuicaoAtributos: { fisica: 0, social: 0, mental: 0 },
          distribuicaoHabilidades: { talentos: 0, pericias: 0, conhecimentos: 0 },
          disciplinasPrimariasIds: [],
          pontosBonusGastos: 0,
        }),
        status: 'finalizada',
        etapa: 'concluida',
      },
      updatedAt: new Date().toISOString(),
    };
    this.salvarPersonagem(atualizado);
    this.registrarLogAlteracao({
      personagemId: atualizado.id,
      personagemNome: atualizado.nome,
      jogadorNome: atualizado.jogador || atualizado.usuarioNome,
      tipo: 'geral',
      descricao: `O Narrador finalizou/travou a Criação de Ficha de ${atualizado.nome}.`,
    });
    return atualizado;
  },

  exportarBackup(usuarioAtual?: User | null): string {
    const isJogador = usuarioAtual?.role === 'jogador';
    const personagensExportar = isJogador
      ? this.getPersonagensDoUsuario(usuarioAtual)
      : this.getPersonagens();

    const dados = {
      usuarios: usuarioAtual ? [usuarioAtual] : [],
      personagens: personagensExportar,
      configuracaoMesa: this.getConfiguracaoMesa(),
      exportadoEm: new Date().toISOString(),
    };
    return JSON.stringify(dados, null, 2);
  },

  importarBackup(json: string): boolean {
    try {
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed.personagens)) {
        localStorage.setItem(STORAGE_KEY_PERSONAGENS, JSON.stringify(parsed.personagens));
      }
      localStorage.removeItem(STORAGE_KEY_USERS_LEGACY);
      if (parsed.configuracaoMesa) {
        localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(parsed.configuracaoMesa));
      }
      return true;
    } catch {
      return false;
    }
  },
};
