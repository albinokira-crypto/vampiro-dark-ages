import type {
  CategoriaEstruturaCronica,
  CenarioCronica,
  EstruturaCronica,
  NpcCronica,
  StatusEstruturaCronica,
  StatusNpcCronica,
  TipoNpcCronica,
} from '../types';

export interface InfoCategoriaEstrutura {
  id: CategoriaEstruturaCronica;
  label: string;
  sugestaoNome: string;
  badgeClass: string;
  iconeBgClass: string;
}

export const CATEGORIAS_ESTRUTURA_LISTA: InfoCategoriaEstrutura[] = [
  {
    id: 'elisio',
    label: 'Elísio',
    sugestaoNome: 'Elísio da Corte',
    badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-600/80',
    iconeBgClass: 'text-[#d4af37] bg-[#24180d] border-amber-700/60',
  },
  {
    id: 'taverna',
    label: 'Taverna / Estalagem',
    sugestaoNome: 'Taverna do Corvo Negro',
    badgeClass: 'bg-orange-950/80 text-orange-200 border-orange-700/70',
    iconeBgClass: 'text-orange-300 bg-[#25130b] border-orange-800/70',
  },
  {
    id: 'igreja',
    label: 'Igreja / Mosteiro',
    sugestaoNome: 'Abadia de São Bento',
    badgeClass: 'bg-purple-950/80 text-purple-200 border-purple-700/70',
    iconeBgClass: 'text-purple-300 bg-[#1e1026] border-purple-800/70',
  },
  {
    id: 'hospital',
    label: 'Hospital / Boticário',
    sugestaoNome: 'Lazareto & Boticário Real',
    badgeClass: 'bg-emerald-950/80 text-emerald-200 border-emerald-700/70',
    iconeBgClass: 'text-emerald-300 bg-[#0d2219] border-emerald-800/70',
  },
  {
    id: 'castelo',
    label: 'Castelo / Torreão',
    sugestaoNome: 'Cidadela do Suserano',
    badgeClass: 'bg-red-950/80 text-red-200 border-red-700/80',
    iconeBgClass: 'text-red-300 bg-[#280e13] border-red-800/70',
  },
  {
    id: 'casa',
    label: 'Casa / Refúgio',
    sugestaoNome: 'Solar / Refúgio Oculto',
    badgeClass: 'bg-stone-900/90 text-stone-200 border-stone-600/70',
    iconeBgClass: 'text-stone-300 bg-[#1c1614] border-stone-700/70',
  },
  {
    id: 'mercado',
    label: 'Mercado / Guilda',
    sugestaoNome: 'Praça das Guildas',
    badgeClass: 'bg-yellow-950/80 text-yellow-200 border-yellow-700/70',
    iconeBgClass: 'text-yellow-300 bg-[#241d0c] border-yellow-800/70',
  },
  {
    id: 'quartel',
    label: 'Quartel / Guarnição',
    sugestaoNome: 'Guarnição do Portão Norte',
    badgeClass: 'bg-sky-950/80 text-sky-200 border-sky-700/70',
    iconeBgClass: 'text-sky-300 bg-[#0d1c29] border-sky-800/70',
  },
  {
    id: 'cemiterio',
    label: 'Cemitério / Catacumbas',
    sugestaoNome: 'Criptas Antigas',
    badgeClass: 'bg-zinc-900 text-zinc-300 border-zinc-600/70',
    iconeBgClass: 'text-zinc-300 bg-[#161519] border-zinc-700/70',
  },
  {
    id: 'ermos',
    label: 'Ermos / Aldeia',
    sugestaoNome: 'Bosque & Aldeia Ribeirinha',
    badgeClass: 'bg-teal-950/80 text-teal-200 border-teal-700/70',
    iconeBgClass: 'text-teal-300 bg-[#0b2120] border-teal-800/70',
  },
  {
    id: 'outro',
    label: 'Outra Estrutura',
    sugestaoNome: 'Local da Crônica',
    badgeClass: 'bg-[#241318] text-[#ded6cb] border-[#522228]',
    iconeBgClass: 'text-[#d4af37] bg-[#1e1116] border-[#4a2228]',
  },
];

export const MAPA_CATEGORIAS_ESTRUTURA: Record<
  CategoriaEstruturaCronica,
  InfoCategoriaEstrutura
> = Object.fromEntries(
  CATEGORIAS_ESTRUTURA_LISTA.map((item) => [item.id, item])
) as Record<CategoriaEstruturaCronica, InfoCategoriaEstrutura>;

export const STATUS_ESTRUTURA_INFO: Record<
  StatusEstruturaCronica,
  { label: string; badgeClass: string }
> = {
  normal: {
    label: 'Estável',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60',
  },
  vigiado: {
    label: 'Vigiado / Alerta',
    badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-700/70',
  },
  em_crise: {
    label: 'Em Crise',
    badgeClass: 'bg-red-950/85 text-red-300 border-red-700/80',
  },
  fechado: {
    label: 'Fechado / Ruína',
    badgeClass: 'bg-zinc-900/90 text-zinc-400 border-zinc-700/80',
  },
};

export const TIPOS_NPC_CRONICA_INFO: Record<
  TipoNpcCronica,
  { label: string; badgeClass: string }
> = {
  cainita: {
    label: 'Cainita',
    badgeClass: 'bg-red-950/80 text-red-200 border-red-700/80',
  },
  carnical: {
    label: 'Carniçal',
    badgeClass: 'bg-rose-950/70 text-rose-200 border-rose-800/70',
  },
  mortal: {
    label: 'Mortal',
    badgeClass: 'bg-stone-900 text-stone-200 border-stone-600/70',
  },
  clero: {
    label: 'Clero / Igreja',
    badgeClass: 'bg-amber-950/80 text-amber-200 border-amber-700/70',
  },
  guarda: {
    label: 'Guarda / Soldado',
    badgeClass: 'bg-sky-950/80 text-sky-200 border-sky-700/70',
  },
  sobrenatural: {
    label: 'Sobrenatural',
    badgeClass: 'bg-purple-950/80 text-purple-200 border-purple-700/80',
  },
};

export const STATUS_NPC_CRONICA_INFO: Record<
  StatusNpcCronica,
  { label: string; badgeClass: string }
> = {
  ativo: {
    label: 'Ativo',
    badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-700/60',
  },
  ferido: {
    label: 'Ferido',
    badgeClass: 'bg-amber-950/80 text-amber-300 border-amber-700/70',
  },
  torpor: {
    label: 'Em Torpor',
    badgeClass: 'bg-purple-950/80 text-purple-200 border-purple-700/80',
  },
  desaparecido: {
    label: 'Desaparecido',
    badgeClass: 'bg-zinc-900 text-zinc-300 border-zinc-600/70',
  },
  morto: {
    label: 'Morto',
    badgeClass: 'bg-red-950/90 text-red-400 border-red-800/80',
  },
};

export const MODELOS_ESTRUTURAS_RAPIDAS: CategoriaEstruturaCronica[] = [
  'elisio',
  'taverna',
  'hospital',
  'igreja',
  'casa',
  'castelo',
  'mercado',
  'quartel',
  'cemiterio',
];

function gerarIdCurto(prefixo: string): string {
  return `${prefixo}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Cria um novo cenário em branco para a Crônica do Mestre. */
export function criarCenarioCronicaBase(parcial: Partial<CenarioCronica> = {}): CenarioCronica {
  const agora = new Date().toISOString();
  return {
    id: parcial.id || gerarIdCurto('cen'),
    nome: parcial.nome || 'Novo Cenário',
    epocaOuRegiao: parcial.epocaOuRegiao || '',
    suseranoOuPrincipe: parcial.suseranoOuPrincipe || '',
    resumoSituacao: parcial.resumoSituacao || '',
    boatosAtuais: parcial.boatosAtuais || '',
    notasGerais: parcial.notasGerais || '',
    imagemMapa: parcial.imagemMapa || '',
    estruturas: Array.isArray(parcial.estruturas) ? parcial.estruturas : [],
    npcs: Array.isArray(parcial.npcs) ? parcial.npcs : [],
    criadoEm: parcial.criadoEm || agora,
    atualizadoEm: agora,
  };
}

/** Cria uma nova estrutura/edifício para um cenário da Crônica. */
export function criarEstruturaCronicaBase(
  parcial: Partial<EstruturaCronica> = {}
): EstruturaCronica {
  const agora = new Date().toISOString();
  return {
    id: parcial.id || gerarIdCurto('est'),
    nome: parcial.nome || '',
    categoria: parcial.categoria || 'casa',
    categoriaCustom: parcial.categoriaCustom || '',
    bairroOuRegiao: parcial.bairroOuRegiao || '',
    controlador: parcial.controlador || '',
    status: parcial.status || 'normal',
    descricao: parcial.descricao || '',
    segredosMestre: parcial.segredosMestre || '',
    imagem: parcial.imagem || '',
    criadoEm: parcial.criadoEm || agora,
    atualizadoEm: agora,
  };
}

/** Cria um novo NPC rápido ou vinculado para um cenário da Crônica. */
export function criarNpcCronicaBase(parcial: Partial<NpcCronica> = {}): NpcCronica {
  const agora = new Date().toISOString();
  return {
    id: parcial.id || gerarIdCurto('npcc'),
    nome: parcial.nome || '',
    tituloOuFuncao: parcial.tituloOuFuncao || '',
    tipo: parcial.tipo || 'mortal',
    claOuAfiliacao: parcial.claOuAfiliacao || '',
    estruturaId: parcial.estruturaId || '',
    status: parcial.status || 'ativo',
    aparencia: parcial.aparencia || '',
    personalidade: parcial.personalidade || '',
    objetivoOuSegredo: parcial.objetivoOuSegredo || '',
    anotacoesCombate: parcial.anotacoesCombate || '',
    foto: parcial.foto || '',
    personagemId: parcial.personagemId || '',
    criadoEm: parcial.criadoEm || agora,
    atualizadoEm: agora,
  };
}
