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
    status: parcial.status || 'normal',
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
    geracao: parcial.geracao || '',
    disciplinasCronica: parcial.disciplinasCronica || '',
    estruturaId: parcial.estruturaId || '',
    status: parcial.status || 'ativo',
    aparencia: parcial.aparencia || '',
    personalidade: parcial.personalidade || '',
    objetivoOuSegredo: parcial.objetivoOuSegredo || '',
    anotacoesCombate: parcial.anotacoesCombate || '',
    foto: parcial.foto || '',
    personagemId: parcial.personagemId || '',
    disponivelDiablerie: Boolean(parcial.disponivelDiablerie),
    morteFinalDiablerie: parcial.morteFinalDiablerie || undefined,
    criadoEm: parcial.criadoEm || agora,
    atualizadoEm: agora,
  };
}

// ==================== GERADORES CONTEXTUAIS (1ª EDIÇÃO) ====================

export interface SugestaoCenario {
  nome: string;
  epocaOuRegiao: string;
  suseranoOuPrincipe: string;
  status: StatusEstruturaCronica;
  resumoSituacao: string;
  boatosAtuais: string;
  notasGerais: string;
}

const SUGESTOES_CENARIOS_1E: SugestaoCenario[] = [
  {
    nome: 'Praga das Cinzas',
    epocaOuRegiao: 'Outono de 1197 • Boêmia',
    suseranoOuPrincipe: 'Príncipe Wenceslau de Moldávia (Ventrue)',
    status: 'em_crise',
    resumoSituacao:
      'Uma febre misteriosa assola os bairros baixos enquanto a corte noturna tenta esconder os corpos drenados entre os doentes. Os Senhores feudais ameaçam fechar os portões ao cair da noite.',
    boatosAtuais:
      'Dizem que um médico recém-chegado do Oriente cura com sangue misturado a mirra e que monges armados patrulham o rio após a meia-noite.',
    notasGerais:
      'Um carniçal renegado está alimentando a praga para distrair a corte enquanto tenta localizar a cripta de um ancião adormecido.',
  },
  {
    nome: 'Feudo do Vale Sombrio',
    epocaOuRegiao: 'Inverno de 1204 • Cárpatos',
    suseranoOuPrincipe: 'Voivoda Dragomir (Tzimisce)',
    status: 'vigiado',
    resumoSituacao:
      'Terras montanhosas isoladas por nevascas precoces, onde os vilarejos pagam dízimos de sangue sob juramentos antigos. Uivos nas colinas indicam inquietação dos Lupinos da floresta.',
    boatosAtuais:
      'Viajantes sumiram na estrada velha próxima ao mosteiro incendiado; sinos tocaram sozinhos na torre oeste antes da aurora.',
    notasGerais:
      'O Voivoda testa novos neófitos enviando-os para pacificar aldeões rebeldes sem revelar que um bando Garou observa os desfiladeiros.',
  },
  {
    nome: 'Viena das Cinco Sombras',
    epocaOuRegiao: 'Primavera de 1212 • Sacro Império',
    suseranoOuPrincipe: 'Princesa Helena de Salzburgo (Toreador)',
    status: 'normal',
    resumoSituacao:
      'A cidade pulsa com mercadores, trovadores e cruzados regressando do Levante. Sob a Pax Cainita elegante do Elísio, cinco clãs disputam silenciosamente rotas de caravanas e guildas.',
    boatosAtuais:
      'Relíquias contrabandeadas chegaram ao porto fluvial e uma jovem pintora afirma reconhecer mortos antigos andando pelas praças.',
    notasGerais:
      'Agentes Tremere procuram manuscritos heréticos escondidos dentro da biblioteca episcopal antes que a Inquisição os encontre.',
  },
  {
    nome: 'Burgos Sob Cerco',
    epocaOuRegiao: 'Verão de 1195 • Reino de Castela',
    suseranoOuPrincipe: 'Regente Rodrigo de Ávila (Lasombra)',
    status: 'em_crise',
    resumoSituacao:
      'Exércitos cercam as muralhas externas durante o dia, enquanto à noite a nobreza cainita raciona mortais e caça espiões dentro da cidade murada.',
    boatosAtuais:
      'Um túnel sob o cemitério antigo estaria desmoronando; soldados juram ter visto sombras sólidas escalando as ameias sem tochas.',
    notasGerais:
      'Um traidor na guarnição planeja abrir o portão sul ao amanhecer se receber salvo-conduto e ouro suficiente.',
  },
  {
    nome: 'Catacumbas de Lutécia',
    epocaOuRegiao: 'Inverno de 1201 • Reino da França',
    suseranoOuPrincipe: 'Príncipe Geoffrey de Chartres (Ventrue)',
    status: 'vigiado',
    resumoSituacao:
      'Enquanto catedrais góticas se erguem sobre a margem direita, os túneis alagados abaixo escondem refúgios antigos, cultos proibidos e mercadores de segredos Nosferatu.',
    boatosAtuais:
      'Corpos sem marcas de luta apareceram flutuando no rio; um inquisidor dominicano tem interrogado boticários sem descanso.',
    notasGerais:
      'A corte desconhece que um Capadócio realiza autópsias clandestinas nas galerias sob o hospital dos peregrinos.',
  },
  {
    nome: 'Abadia da Lua Negra',
    epocaOuRegiao: 'Outono de 1218 • Norte da Itália',
    suseranoOuPrincipe: 'Baronesa Clarissa Visconti (Lasombra)',
    status: 'fechado',
    resumoSituacao:
      'Após um incêndio devastador e um decreto de interdito religioso, metade do burgo jaz abandonada entre cinzas, toque de recolher e bandos errantes.',
    boatosAtuais:
      'Sobreviventes contam que um cainita poderoso entrou em torpor nos subterrâneos selados e atrai caçadores de diablerie.',
    notasGerais:
      'Os selos de cera e prata colocados pelos monges na cripta central começaram a rachar nas últimas três noites.',
  },
];

const SUFIXOS_CENARIO_POR_STATUS: Record<StatusEstruturaCronica, string> = {
  normal:
    'A ordem noturna segue aparentemente controlada, com rivalidades veladas sob a etiqueta feudal.',
  vigiado:
    'Patrulhas armadas, espiões da corte e olhares desconfiados vigiam cada chegada após o anoitecer.',
  em_crise:
    'O clima é de urgência e ruptura, com disputas abertas, escassez e risco constante de exposição da Besta.',
  fechado:
    'Boa parte dos caminhos está interditada ou em ruínas, restando apenas sobreviventes cautelosos e segredos soterrados.',
};

/** Sorteia um cenário medieval pronto ou adaptado quando o usuário cria um novo cenário. */
export function gerarSugestaoCenarioCronica(
  cenariosExistentes: CenarioCronica[] = [],
  tentativa: number = 0
): SugestaoCenario {
  const usados = new Set(
    cenariosExistentes.map((c) => (c.nome || '').trim().toLowerCase())
  );
  const offset = Math.abs(tentativa) % SUGESTOES_CENARIOS_1E.length;
  const ordenados = [
    ...SUGESTOES_CENARIOS_1E.slice(offset),
    ...SUGESTOES_CENARIOS_1E.slice(0, offset),
  ];
  const escolhido =
    ordenados.find((s) => !usados.has(s.nome.trim().toLowerCase())) || ordenados[0];
  return { ...escolhido };
}

/** Adapta o resumo do cenário quando o Mestre alterna o estado do cenário sem ter escrito manualmente. */
export function ajustarResumoCenarioPorStatus(
  status: StatusEstruturaCronica,
  nomeCenario: string,
  epocaOuRegiao?: string
): string {
  const local = epocaOuRegiao ? `${nomeCenario || 'este domínio'} (${epocaOuRegiao})` : nomeCenario || 'este domínio';
  return `No cenário ${local}, as facções mortais e cainitas disputam espaço e sobrevivência noturna. ${SUFIXOS_CENARIO_POR_STATUS[status]}`;
}

interface ModeloBancoEstrutura {
  nomes: string[];
  bairros: string[];
  controladoresPadrao: string[];
  origemBase: string;
  segredos: string[];
}

const BANCO_ESTRUTURAS_1E: Record<CategoriaEstruturaCronica, ModeloBancoEstrutura> = {
  elisio: {
    nomes: [
      'Salão das Velas Negras',
      'Claustro da Corte Carmesim',
      'Galeria do Suserano',
      'Paço da Concórdia Noturna',
    ],
    bairros: ['Bairro Nobre', 'Colina da Cidadela', 'Praça Antiga'],
    controladoresPadrao: ['Corte do Príncipe', 'Hárpias e Senescal'],
    origemBase:
      'Erguido originalmente como solar de recepções aristocráticas, foi consagrado como solo neutro da Primeira Tradição para audiências noturnas',
    segredos: [
      'Sob o tapete do trono há uma passagem estreita usada pelo Xerife para evacuar a corte em emergências.',
      'Uma das tapeçarias oculta um recesso de escuta onde lacaios anotam cochichos entre clãs rivais.',
    ],
  },
  taverna: {
    nomes: [
      'Taverna do Corvo Negro',
      'Estalagem do Javali Ferido',
      'Caneca de Ferro',
      'Pouso dos Peregrinos Pálidos',
    ],
    bairros: ['Bairro Baixo', 'Portão Sul', 'Margem do Rio'],
    controladoresPadrao: ['Guilda dos Taverneiros', 'Informantes locais'],
    origemBase:
      'Construída há décadas junto ao fluxo de viajantes e mercadores, serve hidromel barato, notícias frescas e presas distraídas depois da meia-noite',
    segredos: [
      'O porão de barris possui um fundo falso usado para contrabando de armas e abrigo diurno discreto.',
      'O taverneiro vende informações sobre forasteiros a qualquer um que pague em prata ou favores.',
    ],
  },
  igreja: {
    nomes: [
      'Abadia de São Bento',
      'Catedral da Cruz Cinzenta',
      'Capela dos Mártires Antigos',
      'Mosteiro de Santa Inês',
    ],
    bairros: ['Alto da Catedral', 'Claustro Velho', 'Colina Sagrada'],
    controladoresPadrao: ['Bispado e Clero Local', 'Ordem Monástica'],
    origemBase:
      'Templo de pedra espessa e vitrais escuros cuja influência espiritual e arquivos paroquiais guardam séculos de registros da cidade',
    segredos: [
      'O ossário abaixo do altar guarda relíquias autênticas capazes de incomodar cainitas com remorsos.',
      'Um dos padres de confiança guarda diários que citam o verdadeiro senhor feudal da região há duzentos anos.',
    ],
  },
  hospital: {
    nomes: [
      'Lazareto das Irmãs Pálidas',
      'Boticário da Raiz Vermelha',
      'Casa dos Enfermos de São Lázaro',
      'Enfermaria do Arco Antigo',
    ],
    bairros: ['Muralha Leste', 'Bairro dos Curtidores', 'Arrabalde'],
    controladoresPadrao: ['Ordem Hospitalária', 'Cirurgiões e Boticários'],
    origemBase:
      'Fundado para isolar feridos, enfermos e peregrinos exaustos, tornou-se ponto cobiçado por quem busca sangue sem despertar alarme imediato',
    segredos: [
      'Frascos sem rótulo na prateleira superior contêm sedativos raros e vitae diluída guardada por um carniçal.',
      'Um médico noturno altera os registros de óbito para encobrir mortes causadas por alimentação descuidada.',
    ],
  },
  castelo: {
    nomes: [
      'Cidadela de Pedra Fria',
      'Torreão do Falcão',
      'Forte da Coroa Antiga',
      'Solar Fortificado do Norte',
    ],
    bairros: ['Cume da Fortaleza', 'Muralha Real', 'Cinturão Interno'],
    controladoresPadrao: ['Nobreza Feudal', 'Guarda do Castelo'],
    origemBase:
      'Bastilha medieval de muralhas maciças que domina o horizonte e decide quem entra, paga tributos ou governa a região',
    segredos: [
      'As masmorras inferiores possuem celas sem frestas de sol usadas para aprisionar inimigos imortais.',
      'Os brasões do salão principal escondem mecanismos que travam a ponte levadiça por dentro.',
    ],
  },
  casa: {
    nomes: [
      'Solar da Hera Escura',
      'Casa do Ferreiro Silencioso',
      'Mansão dos Arcos Caídos',
      'Refúgio da Travessa Estreita',
    ],
    bairros: ['Rua dos Artesãos', 'Beco das Lanternas', 'Bairro Alto'],
    controladoresPadrao: ['Família local / Refúgio privado', 'Proprietário discreto'],
    origemBase:
      'Moradia de fachada discreta, janelas pesadas de madeira e pátio fechado que oferece discrição durante o dia e abrigo contra curiosos',
    segredos: [
      'A lareira do piso térreo possui passagem para o fosso de drenagem antigo da rua.',
      'Há reservas de ouro, mantimentos e um esconderijo revestido de chumbo sob o assoalho do quarto principal.',
    ],
  },
  mercado: {
    nomes: [
      'Praça das Guildas',
      'Feira dos Peles e Especiarias',
      'Mercado do Sino Velho',
      'Armazém dos Mercadores',
    ],
    bairros: ['Centro Comercial', 'Cais Fluvial', 'Portão Leste'],
    controladoresPadrao: ['Conselho dos Mercadores', 'Guildas Unidas'],
    origemBase:
      'Coração comercial do burgo, onde caravanas trocam tecidos, aço, especiarias e rumores vindos de reinos vizinhos',
    segredos: [
      'Um dos depósitos fechados negocia lâminas de prata, venenos e livros heréticos apenas após o toque de recolher.',
      'Dívidas não pagas com a guilda frequentemente acabam cobradas por servos noturnos nos becos próximos.',
    ],
  },
  quartel: {
    nomes: [
      'Guarnição do Portão Norte',
      'Casa d’Armas da Vigília',
      'Quartel da Lanceira Real',
      'Torre da Patrulha Noturna',
    ],
    bairros: ['Portão Principal', 'Muralha Oeste', 'Praça de Armas'],
    controladoresPadrao: ['Capitão da Guarda', 'Milícia do Suserano'],
    origemBase:
      'Posto militar responsável pelas chaves dos portões, patrulhas de tocha, arsenal de armas brancas e resposta armada contra tumultos',
    segredos: [
      'O livro de ocorrências da guarda contém páginas arrancadas referentes a ataques estranhos das últimas semanas.',
      'Metade dos sentinelas aceita suborno discreto para ignorar carroças fechadas passando antes da aurora.',
    ],
  },
  cemiterio: {
    nomes: [
      'Criptas de São Marcos',
      'Campo das Cruzes Tortas',
      'Catacumbas dos Antigos',
      'Cemitério da Neblina',
    ],
    bairros: ['Fora dos Muros', 'Colina Oculta', 'Setor Subterrâneo'],
    controladoresPadrao: ['Coveiros / Clã Capadócio', 'Sem dono oficial'],
    origemBase:
      'Terreno silencioso de lápides gastas, mausoléus e galerias escavadas na rocha onde poucos mortais ousam caminhar após o crepúsculo',
    segredos: [
      'Uma cripta aparentemente selada leva a câmara de rituais de Mortis e ossadas intactas.',
      'Existem sinais de terra revolvida recente indicando que alguém — ou algo — saiu do chão há poucas noites.',
    ],
  },
  ermos: {
    nomes: [
      'Aldeia do Rio Turvo',
      'Bosque dos Carvalhos Negros',
      'Encruzilhada da Forca Velha',
      'Cabana do Passo Solitário',
    ],
    bairros: ['Estrada Real', 'Fronteira da Floresta', 'Vale Distante'],
    controladoresPadrao: ['Camponeses locais', 'Território disputado / Garou'],
    origemBase:
      'Trecho isolado além da proteção dos muros urbanos, cercado por matas densas, neblina e antigas superstições camponesas',
    segredos: [
      'Marcas de garras profundas em troncos altos denunciam que lobisomens consideram esta mata seu território.',
      'Sob uma ponte de pedra há um marco antigo usado como ponto de troca clandestino entre viajantes.',
    ],
  },
  outro: {
    nomes: [
      'Torre do Alquimista',
      'Estaleiro Velho',
      'Oficina do Relojoeiro',
      'Biblioteca Fechada',
    ],
    bairros: ['Travessa Antiga', 'Setor Reservado', 'Margem Alta'],
    controladoresPadrao: ['Mestre local', 'Custódio desconhecido'],
    origemBase:
      'Construção singular de arquitetura marcante cuja reputação desperta curiosidade tanto de eruditos quanto das criaturas da noite',
    segredos: [
      'Instrumentos raros e anotações cifradas no andar superior ligam o local a segredos antigos do cenário.',
      'Há entradas secundárias escondidas atrás de estantes e muros de pedra solta.',
    ],
  },
};

export interface SugestaoEstrutura {
  nome: string;
  bairroOuRegiao: string;
  controlador: string;
  descricao: string;
  segredosMestre: string;
}

/**
 * Gera nome, bairro, domínio, breve história e segredo para uma estrutura,
 * combinando o Cenário ativo (nome, região, governante e estado do cenário) com o Estado da própria estrutura.
 */
export function gerarSugestaoEstruturaCronica(
  categoria: CategoriaEstruturaCronica,
  statusEstrutura: StatusEstruturaCronica,
  cenario: CenarioCronica,
  variante: number = 0
): SugestaoEstrutura {
  const banco = BANCO_ESTRUTURAS_1E[categoria] || BANCO_ESTRUTURAS_1E.outro;
  const usados = new Set(
    (cenario.estruturas || []).map((e) => (e.nome || '').trim().toLowerCase())
  );

  const offset = Math.abs(variante) % banco.nomes.length;
  const nomesOrd = [...banco.nomes.slice(offset), ...banco.nomes.slice(0, offset)];
  const nome = nomesOrd.find((n) => !usados.has(n.trim().toLowerCase())) || nomesOrd[0];
  const bairro = banco.bairros[Math.abs(variante) % banco.bairros.length];
  const regente = (cenario.suseranoOuPrincipe || '').trim();
  const controlador =
    categoria === 'elisio' || categoria === 'castelo'
      ? regente || banco.controladoresPadrao[0]
      : banco.controladoresPadrao[
          Math.abs(variante) % banco.controladoresPadrao.length
        ];

  const ctxCenario = cenario.epocaOuRegiao
    ? `${cenario.nome} (${cenario.epocaOuRegiao})`
    : cenario.nome;
  const mencaoRegente = regente
    ? ` sob a sombra de ${regente}`
    : '';

  const statusCenario = cenario.status || 'normal';
  const fraseEstadoCenario: Record<StatusEstruturaCronica, string> = {
    normal: `Em ${ctxCenario}${mencaoRegente}, a cidade mantém equilíbrio frágil entre suas facções.`,
    vigiado: `Com ${ctxCenario} sob intensa vigilância${mencaoRegente}, cada movimento noturno atrai atenção.`,
    em_crise: `Diante da crise que abala ${ctxCenario}${mencaoRegente}, poucos confiam até nos próprios aliados.`,
    fechado: `Em meio ao isolamento e ruína de ${ctxCenario}${mencaoRegente}, as ruas escureceram antes mesmo do pôr do sol.`,
  };

  const fraseEstadoLocal: Record<StatusEstruturaCronica, string> = {
    normal:
      'Atualmente o local opera em sua rotina habitual, recebendo frequentadores e servindo como ponto estratégico confiável na noite.',
    vigiado:
      'No momento está sob forte alerta e observação: sentinelas, espiões ou agentes da corte vigiam entradas, saídas e forasteiros.',
    em_crise:
      'Encontra-se agora em plena crise — tensões recentes, escassez, sangue derramado ou ataques obrigam quem está lá dentro a reagir rápido.',
    fechado:
      'Hoje permanece fechado, interditado ou parcialmente em ruínas, com portas seladas e perigos aguardando quem ousa invadi-lo.',
  };

  const descricao = `${banco.origemBase}. ${fraseEstadoCenario[statusCenario]} ${fraseEstadoLocal[statusEstrutura]}`;
  const segredosMestre =
    banco.segredos[Math.abs(variante) % banco.segredos.length];

  return {
    nome,
    bairroOuRegiao: bairro,
    controlador,
    descricao,
    segredosMestre,
  };
}

interface BancoNpcTipo {
  nomes: string[];
  funcoesPorCategoria: Partial<Record<CategoriaEstruturaCronica, string[]>> & {
    geral: string[];
  };
  afiliacoes: string[];
  aparencias: string[];
  personalidades: string[];
  combate: string;
}

const BANCO_NPCS_CRONICA_1E: Record<TipoNpcCronica, BancoNpcTipo> = {
  cainita: {
    nomes: ['Lorde Cassian', 'Lady Valeria', 'Mestre Nicodemus', 'Aurelia de Praga', 'Conde Stefan'],
    funcoesPorCategoria: {
      elisio: ['Hárpia da Corte', 'Senescal Regente', 'Arauto do Elísio'],
      taverna: ['Proprietário Oculto', 'Informante da Noite'],
      hospital: ['Estudioso da Vitae', 'Médico Clandestino'],
      igreja: ['Herege Velado', 'Guardião de Relíquias'],
      castelo: ['Conselheiro Noturno', 'Xerife do Domínio'],
      cemiterio: ['Erudito Capadócio', 'Senhor das Criptas'],
      geral: ['Ancilla Influente', 'Enviado Diplomático', 'Batedor Noturno'],
    },
    afiliacoes: ['Ventrue', 'Toreador', 'Lasombra', 'Nosferatu', 'Capadócio', 'Tremere'],
    aparencias: [
      'Vestes nobres sombrias, olhar frio e anel com sinete antigo.',
      'Manto de viagem puído cobrindo traços pálidos e olhos sempre atentos.',
      'Postura aristocrática impecável, cicatriz discreta na têmpora esquerda.',
    ],
    personalidades: [
      'Cortês e calculista; mede cada palavra como se valesse um favor.',
      'Irônico e reservado; nunca revela alianças gratuitamente.',
      'Orgulhoso e pragmático; respeita apenas força ou utilidade imediata.',
    ],
    combate: 'For 4, Briga 6d10, Armas Brancas 7d10, Absorção 6d10, FV 7',
  },
  mortal: {
    nomes: ['Greta, a Velha', 'Tomasz Ferreiro', 'Mirela', 'Heinrich Mercador', 'Clara'],
    funcoesPorCategoria: {
      taverna: ['Taverneira', 'Estalajadeiro', 'Cozinheira'],
      hospital: ['Cirurgião-Barbeiro', 'Herborista', 'Parteira'],
      mercado: ['Mercador de Tecidos', 'Mestre de Guilda', 'Cambista'],
      casa: ['Camponês / Morador', 'Artesão Local'],
      cemiterio: ['Coveiro', 'Zelador das Lápides'],
      geral: ['Cidadão Influente', 'Mensageiro', 'Taberneiro Local'],
    },
    afiliacoes: ['Guilda Local', 'Burguesia', 'Povo da Cidade'],
    aparencias: [
      'Mãos calejadas pelo trabalho, avental manchado e olhar cansado.',
      'Roupas simples de lã grossa e lampião de ferro preso ao cinto.',
      'Rosto marcado pelo clima, postura curvada mas ouvidos muito afiados.',
    ],
    personalidades: [
      'Desconfiado com estranhos à noite, mas falante diante de moedas de prata.',
      'Prático, supersticioso e desesperado para proteger sua família.',
      'Observador silencioso que memoriza rostos de todos os frequentadores.',
    ],
    combate: 'For 2, Briga 3d10, Adaga/Faca 4d10, Vigor 2, FV 4',
  },
  carnical: {
    nomes: ['Matias', 'Isolde', 'Bram', 'Katarina', 'Gideon'],
    funcoesPorCategoria: {
      elisio: ['Lacaio de Confiança', 'Porteiro da Corte'],
      hospital: ['Ajudante do Boticário', 'Guardião de Sangue'],
      castelo: ['Mordomo do Castelo', 'Cocheiro Particular'],
      casa: ['Vigia Diurno do Refúgio', 'Administrador'],
      geral: ['Servo Vinculado', 'Agente Diurno'],
    },
    afiliacoes: ['Servo de Ancião', 'Lacaio de Corte'],
    aparencias: [
      'Olhos febris e devotados, pele limpa porém pálida, uniforme impecável.',
      'Silencioso e alerta, carregando chaveiro pesado e adaga oculta.',
    ],
    personalidades: [
      'Obsessivamente leal ao seu senhor; mente sem piscar para proteger o refúgio.',
      'Invejoso dos imortais e sedento por mais algumas gotas de vitae.',
    ],
    combate: 'For 3, Armas Brancas 6d10, Absorção 4d10 (Potência 1), FV 6',
  },
  clero: {
    nomes: ['Frei Anselmo', 'Irmã Beatriz', 'Padre Ludovico', 'Abade Cristóvão', 'Inquisidor Mateus'],
    funcoesPorCategoria: {
      igreja: ['Abade do Mosteiro', 'Confessor', 'Bibliotecário Sagrado'],
      hospital: ['Freira Enfermeira', 'Curandeiro Consagrado'],
      cemiterio: ['Sacerdote dos Ritos Fúnebres'],
      geral: ['Emissário da Igreja', 'Caçador Devoto'],
    },
    afiliacoes: ['Igreja Romana', 'Ordem Monástica', 'Santa Inquisição'],
    aparencias: [
      'Hábito escuro gasto nos joelhos, rosário firme entre os dedos.',
      'Olhar penetrante sob o capuz, pequeno crucifixo de prata ao peito.',
    ],
    personalidades: [
      'Austero e incorruptível; acredita enxergar pecados ocultos nos visitantes.',
      'Piedoso com enfermos, mas implacável se desconfiar de profanação.',
    ],
    combate: 'For 3, Armas Brancas 5d10, Absorção 3d10, FV 8 (possível Fé Verdadeira)',
  },
  guarda: {
    nomes: ['Capitão Roland', 'Sargento Ulrich', 'Viktor Lança-Forte', 'Aldous', 'Boris'],
    funcoesPorCategoria: {
      quartel: ['Capitão da Guarnição', 'Carcereiro-Chefe'],
      castelo: ['Comandante da Muralha', 'Sentinela Real'],
      mercado: ['Fiscal Armado da Feira'],
      geral: ['Chefe da Patrulha Noturna', 'Cavaleiro Mercenário'],
    },
    afiliacoes: ['Guarda da Cidade', 'Milícia Feudal', 'Ordem Militar'],
    aparencias: [
      'Cota de malha surrada, cicatriz sobre a sobrancelha e espada larga na cintura.',
      'Capa de patrulha úmida da garoa, besta engatilhada ou lança firme.',
    ],
    personalidades: [
      'Disciplinado, rabugento e exausto com as rondas da madrugada.',
      'Corajoso contra ladrões comuns, mas recua diante de horrores sobrenaturais.',
    ],
    combate: 'For 3, Espada Larga 6d10 (Dano 7d10), Absorção Armadura 2d10, FV 5',
  },
  sobrenatural: {
    nomes: ['Sussurro-das-Cinzas', 'Irmã Neblina', 'Corvo Branco', 'Vasilij da Mata', 'Espectro Sem Nome'],
    funcoesPorCategoria: {
      ermos: ['Batedor Lupino', 'Espírito da Floresta'],
      cemiterio: ['Aparição Inquieta', 'Guardião Espectral'],
      igreja: ['Relíquia Viva / Anjo Velado'],
      geral: ['Entidade Misteriosa', 'Mago / Ocultista Errante'],
    },
    afiliacoes: ['Ermos / Garou', 'Mundo Inferior', 'Ordem Hermética / Infernal'],
    aparencias: [
      'Silhueta sempre envolta em sombra fria ou neblina densa que parece fugir das tochas.',
      'Olhos dourados selvagens e presença que faz cães e cavalos recuarem.',
    ],
    personalidades: [
      'Enigmático, territorial e alheio às leis da política cainita.',
      'Fala por metáforas antigas e cobra preços inesperados por qualquer ajuda.',
    ],
    combate: 'Iniciativa 7d10, Esquiva 6d10, Poderes Sobrenaturais (ver Bestiário)',
  },
};

export interface SugestaoNpc {
  nome: string;
  tituloOuFuncao: string;
  claOuAfiliacao: string;
  aparencia: string;
  personalidade: string;
  objetivoOuSegredo: string;
  anotacoesCombate: string;
}

/**
 * Gera sugestão contextual para um NPC considerando Natureza, Status, Cenário e Estrutura vinculada.
 */
export function gerarSugestaoNpcCronica(
  tipo: TipoNpcCronica,
  statusNpc: StatusNpcCronica,
  cenario: CenarioCronica,
  estrutura?: EstruturaCronica | null,
  variante: number = 0
): SugestaoNpc {
  const banco = BANCO_NPCS_CRONICA_1E[tipo] || BANCO_NPCS_CRONICA_1E.mortal;
  const usados = new Set(
    (cenario.npcs || []).map((n) => (n.nome || '').trim().toLowerCase())
  );

  const offset = Math.abs(variante) % banco.nomes.length;
  const nomesOrd = [...banco.nomes.slice(offset), ...banco.nomes.slice(0, offset)];
  const nome = nomesOrd.find((n) => !usados.has(n.trim().toLowerCase())) || nomesOrd[0];

  const listaFuncoes =
    (estrutura && banco.funcoesPorCategoria[estrutura.categoria]) ||
    banco.funcoesPorCategoria.geral;
  const tituloOuFuncao = listaFuncoes[Math.abs(variante) % listaFuncoes.length];
  const claOuAfiliacao =
    banco.afiliacoes[Math.abs(variante) % banco.afiliacoes.length];
  const aparencia = banco.aparencias[Math.abs(variante) % banco.aparencias.length];
  const personalidade =
    banco.personalidades[Math.abs(variante) % banco.personalidades.length];

  const ondeTexto = estrutura
    ? `${estrutura.nome} (${MAPA_CATEGORIAS_ESTRUTURA[estrutura.categoria]?.label || 'local'})`
    : `as ruas de ${cenario.nome}`;

  const contextoEstrutura =
    estrutura && estrutura.status === 'em_crise'
      ? 'tenta sobreviver ou lucrar com a crise atual no local'
      : estrutura && estrutura.status === 'vigiado'
      ? 'age sob suspeita e vigilância constante na região'
      : estrutura && estrutura.status === 'fechado'
      ? 'mantém conexões com o local mesmo após sua interdição'
      : cenario.status === 'em_crise'
      ? `busca vantagem enquanto ${cenario.nome} atravessa crise`
      : `guarda um segredo valioso sobre ${cenario.nome}`;

  const fraseStatusNpc: Record<StatusNpcCronica, string> = {
    ativo: `Atua regularmente junto a ${ondeTexto} e ${contextoEstrutura}.`,
    ferido: `Encontra-se ferido após um incidente recente ligado a ${ondeTexto} e ${contextoEstrutura}.`,
    torpor: `Caiu em torpor profundo após acontecimentos ocultos envolvendo ${ondeTexto}.`,
    desaparecido: `Desapareceu misteriosamente de ${ondeTexto} nos últimos dias, deixando pistas contraditórias.`,
    morto: `Foi dado como morto em ${ondeTexto}, mas seu legado e segredos ainda reverberam em ${cenario.nome}.`,
  };

  return {
    nome,
    tituloOuFuncao,
    claOuAfiliacao,
    aparencia,
    personalidade,
    objetivoOuSegredo: fraseStatusNpc[statusNpc],
    anotacoesCombate: banco.combate,
  };
}
