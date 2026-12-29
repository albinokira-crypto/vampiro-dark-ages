export type UserRole = 'mestre' | 'jogador';

export interface User {
  id: string;
  nome: string;
  nick: string;
  email?: string;
  role: UserRole;
  senha?: string;
}

export interface AtalhoParadaDado {
  id: string;
  nome: string;
  traco1: string;
  traco2?: string;
  tipoExibicao: 'total' | 'dados';
  icone?: string;
  tipoAtalho?: 'teste' | 'dano';
  armaDanoNome?: string;
  armaDanoFormula?: string;
}

export interface OverrideTestePoderDisciplina {
  disciplinaId: string;
  nivel: number;
  nomePoderOriginal: string;
  nomePoder: string;
  paradaDados: string;
  dificuldade: string;
  custo: string;
  duracao: string;
  efeito: string;
  variacao?: string;
  livroFonte?: string;
}

export interface CargoElisio {
  id: string;
  cargo: string;
  categoria: 'principe' | 'xerife' | 'senescal_algoz' | 'nobres' | 'harpias' | 'soldados_elite' | 'custom';
  personagemId?: string;
  tituloPersonalizado?: string;
  ocupanteNome?: string;
  ocupanteFoto?: string;
  ocupanteCla?: string;
  ocupanteGeracao?: string;
  ocupanteTipo?: 'jogador' | 'npc';
  ocupanteJogador?: string;
  ocupanteHistoria?: string;
  ocupantePreludio?: string;
  ocupanteObjetivos?: string;
  ocupanteConceito?: string;
  ocupanteNatureza?: string;
  ocupanteComportamento?: string;
  ocupanteSenhor?: string;
  ocupanteAlmaManchada?: boolean;
}

export interface DadosElisio {
  imagem?: string;
  historia?: string;
  hierarquia: CargoElisio[];
}

export interface CatalogoArmaItem {
  nome: string;
  categoria: 'branca' | 'briga' | 'distancia' | 'escudo';
  dificuldade: string;
  dano: string;
  ocultacao: string;
  alcance: string;
  forcaMinima: number;
  recursosMinimo: number;
  descricao?: string;
  magica?: boolean;
  danoAgravado?: boolean;
  bonusMagico?: string;
  poderMagico?: string;
}

export interface CatalogoArmaduraItem {
  nome: string;
  classe: string;
  penalidade: string;
  forcaMinima: number;
  recursosMinimo: number;
  penalidadePercepcao?: number;
  descricao?: string;
  magica?: boolean;
  absorveAgravado?: boolean;
  bonusMagico?: string;
  poderMagico?: string;
}

export interface TabelaTeste {
  id: string;
  titulo: string;
  subtitulo?: string;
  categoria: 'experiencia' | 'besta' | 'combate' | 'fisico' | 'sobrevivencia' | 'outros';
  descricao?: string;
  colunas: string[];
  linhas: string[][];
  notaRodape?: string;
}

export interface ConfiguracaoMesa {
  pontosAtributos: {
    primario: number; // 7
    secundario: number; // 5
    terciario: number; // 3
  };
  pontosHabilidades: {
    primario: number; // 13
    secundario: number; // 7
    terciario: number; // 5
  };
  pontosDisciplinas: number; // 4 (Canônico 1ª Edição Devir 1998)
  pontosAntecedentes: number; // 5
  pontosVirtudes: number; // 7
  pontosBonus: number; // 15
  maxPontosDefeitos?: number; // 7 padrão oficial de regras canônicas
  atalhosCard?: AtalhoParadaDado[];
  elisio?: DadosElisio;
  catalogoArmas?: CatalogoArmaItem[];
  catalogoArmaduras?: CatalogoArmaduraItem[];
  catalogoQualidadesDefeitos?: ModeloQualidadeDefeito[];
  catalogoLivro1eVersao?: number;
  tabelasTestes?: TabelaTeste[];
  overridesTestesDisciplinas?: Record<string, OverrideTestePoderDisciplina>;
  personagensSessaoIds?: string[];
  personagensMissaoIds?: string[];
  bestiarioAtivos?: InstanciaBestiarioAtiva[];
}

export type CategoriaBestiario =
  | 'demonios'
  | 'lobisomens'
  | 'magos'
  | 'aparicoes'
  | 'fadas'
  | 'mortais_cacadores'
  | 'cainitas'
  | 'feras';

export interface PoderBestiarioItem {
  nome: string;
  nivel: number;
  tipo?: 'disciplina' | 'dom' | 'poder_infernal' | 'fe_verdadeira' | 'magia' | 'natural';
  resumo?: string;
}

export interface AtaqueBestiarioItem {
  nome: string;
  paradaDados: number;
  dificuldade: number;
  dano: string;
  tipoDano: 'Contusão' | 'Letal' | 'Agravado';
  observacao?: string;
}

export interface CriaturaBestiarioModelo {
  id: string;
  nome: string;
  categoria: CategoriaBestiario;
  subtitulo: string;
  nivelAmeaca: 'Baixo' | 'Moderado' | 'Alto' | 'Mortal' | 'Lendário';
  descricao: string;
  atributosResumo: string;
  habilidadesResumo?: string;
  iniciativaDados: number;
  iniciativaBonus?: number;
  iniciativaDetalhe: string;
  esquivaDados: number;
  absorcaoDados: number;
  absorcaoDetalhe: string;
  armadura?: string;
  regraSobrevivencia: string;
  disciplinasOuPoderes: PoderBestiarioItem[];
  ataques: AtaqueBestiarioItem[];
  forcaDeVontadeMax: number;
  recursoNome?: string;
  recursoMax?: number;
  vitalidadePadrao: Omit<NivelVitalidade, 'dano'>[];
}

export interface InstanciaBestiarioAtiva {
  id: string;
  modeloId: string;
  nome: string;
  categoria: CategoriaBestiario;
  subtitulo: string;
  nivelAmeaca: CriaturaBestiarioModelo['nivelAmeaca'];
  vitalidade: NivelVitalidade[];
  disciplinas?: PoderBestiarioItem[];
  armaSelecionadaNome?: string;
  forcaDeVontadeAtual: number;
  recursoAtual?: number;
  notasCombate?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface ObservacaoCronica {
  id: string;
  numero: number;
  texto: string;
  criadoEm: string;
  atualizadoEm?: string;
}

export type CategoriaEstruturaCronica =
  | 'elisio'
  | 'taverna'
  | 'igreja'
  | 'hospital'
  | 'castelo'
  | 'casa'
  | 'mercado'
  | 'quartel'
  | 'cemiterio'
  | 'ermos'
  | 'outro';

export type StatusEstruturaCronica = 'normal' | 'vigiado' | 'em_crise' | 'fechado';

export interface EstruturaCronica {
  id: string;
  nome: string;
  categoria: CategoriaEstruturaCronica;
  categoriaCustom?: string;
  bairroOuRegiao?: string;
  controlador?: string;
  status: StatusEstruturaCronica;
  descricao?: string;
  segredosMestre?: string;
  imagem?: string;
  criadoEm: string;
  atualizadoEm: string;
}

export type TipoNpcCronica =
  | 'cainita'
  | 'mortal'
  | 'carnical'
  | 'clero'
  | 'guarda'
  | 'sobrenatural';

export type StatusNpcCronica =
  | 'ativo'
  | 'ferido'
  | 'torpor'
  | 'desaparecido'
  | 'morto';

export interface NpcCronica {
  id: string;
  nome: string;
  tituloOuFuncao?: string;
  tipo: TipoNpcCronica;
  claOuAfiliacao?: string;
  geracao?: string;
  disciplinasCronica?: string;
  estruturaId?: string;
  status: StatusNpcCronica;
  aparencia?: string;
  personalidade?: string;
  objetivoOuSegredo?: string;
  anotacoesCombate?: string;
  foto?: string;
  personagemId?: string;
  disponivelDiablerie?: boolean;
  morteFinalDiablerie?: MorteFinalDiablerie | null;
  criadoEm: string;
  atualizadoEm: string;
}

export interface CenarioCronica {
  id: string;
  nome: string;
  epocaOuRegiao?: string;
  suseranoOuPrincipe?: string;
  status?: StatusEstruturaCronica;
  resumoSituacao?: string;
  boatosAtuais?: string;
  notasGerais?: string;
  imagemMapa?: string;
  estruturas: EstruturaCronica[];
  npcs: NpcCronica[];
  criadoEm: string;
  atualizadoEm: string;
}

export interface DadosCronicaMestre {
  cenarioAtivoId?: string;
  cenarios: CenarioCronica[];
}

export interface ModeloQualidadeDefeito {
  nome: string;
  tipo: 'qualidade' | 'defeito';
  categoria: 'fisico' | 'mental' | 'social' | 'sobrenatural';
  pontos: number;
  descricao: string;
}

export type CategoriaAtributo = 'fisicos' | 'sociais' | 'mentais';
export type CategoriaHabilidade = 'talentos' | 'pericias' | 'conhecimentos';
export type CategoriaHabilidadeSecundaria = 'talento' | 'pericia' | 'conhecimento';

export interface HabilidadeSecundariaItem {
  id: string;
  nome: string;
  categoria: CategoriaHabilidadeSecundaria;
  nivel: number; // 0 a 5/8
  observacao?: string;
}

export interface SnapshotIniciais {
  atributos?: Record<string, number>;
  habilidades?: Record<string, number>;
  habilidadesSecundarias?: HabilidadeSecundariaItem[];
  disciplinas?: { id: string; nome: string; nivel: number }[];
  antecedentes?: { id: string; nome: string; nivel: number }[];
  virtudes?: { consciencia: number; autocontrole: number; coragem: number };
  forcaDeVontade?: number;
  caminhoNivel?: number;
}

export interface DadosCriacaoFicha {
  status: 'em_criacao' | 'finalizada';
  etapa: 'prioridades' | 'iniciais' | 'bonus' | 'concluida';
  prioridadesAtributos?: {
    primario: CategoriaAtributo;
    secundario: CategoriaAtributo;
    terciario: CategoriaAtributo;
  };
  prioridadesHabilidades?: {
    primario: CategoriaHabilidade;
    secundario: CategoriaHabilidade;
    terciario: CategoriaHabilidade;
  };
  disciplinasPrimariasIds: string[]; // as 3 primeiras disciplinas travadas (disciplinas de clã)
  pontosBonusGastos: number; // 0 a 15
  snapshotIniciais?: SnapshotIniciais;
}

export type TipoDanoVitalidade = 'nenhum' | 'contusao' | 'letal' | 'agravado';

export interface NivelVitalidade {
  id: string;
  nome: string;
  penalidade: string;
  dano: TipoDanoVitalidade;
}

export interface ItemSimplesNivel {
  id: string;
  nome: string;
  nivel: number;
}

export interface QualidadeDefeitoItem {
  id: string;
  nome: string;
  tipo: 'qualidade' | 'defeito';
  categoria: 'fisico' | 'mental' | 'social' | 'sobrenatural';
  custo: number; // Valor positivo: se qualidade gasta pontos bônus; se defeito concede pontos bônus
  descricao?: string;
  observacao?: string; // Especificação personalizada (ex: tipo de sangue para Digestão Seletiva, fobia, inimigo, etc.)
}

export interface Arma {
  id: string;
  nome: string;
  categoria?: 'branca' | 'briga' | 'distancia' | 'escudo';
  dificuldade: string;
  dano: string;
  ocultacao: string;
  alcance: string;
  forcaMinima?: number;
  recursosMinimo?: number;
  magica?: boolean;
  danoAgravado?: boolean;
  bonusMagico?: string;
  poderMagico?: string;
}

export interface Armadura {
  id: string;
  nome: string;
  classe: string;
  penalidade: string;
  equipada?: boolean; // Se está em uso pelo personagem (padrão true)
  forcaMinima?: number;
  recursosMinimo?: number;
  penalidadePercepcao?: number; // Penalidade em testes de Percepção/Prontidão devido a elmo ou viseira
  magica?: boolean;
  absorveAgravado?: boolean;
  bonusMagico?: string;
  poderMagico?: string;
}

export interface LacoDeSangue {
  id: string;
  regente: string;
  nivel: number; // 1, 2 ou 3
}

export interface Perturbacao {
  id: string;
  nome: string;
  descricao: string;
}

export interface Ritual {
  id: string;
  nome: string;
  nivel: string;
  anotacoes: string;
}

export interface DiablerieAtiva {
  alvoId?: string;
  alvoNome: string;
  alvoCla?: string;
  alvoGeracao?: string;
  ativadaEm: string;
  ativadaPor: string;
  reduziuGeracao?: boolean;
  geracaoAnterior?: string;
  atributos: Partial<Personagem['atributos']>;
  habilidades: Partial<Personagem['habilidades']>;
  disciplinas: { nome: string; nivel: number }[];
}

export interface MetaDisciplinaAdquirida {
  id: string;
  nome: string;
  nomeIngles?: string;
  custoXP: number;
  paradaOuAtivacao?: string;
  efeito?: string;
  adquiridaEm: string;
}

export interface TrofeuDiablerie {
  id: string;
  alvoId?: string;
  alvoNome: string;
  alvoCla?: string;
  alvoGeracao?: string;
  dataConsumo: string;
  dataFinalizacao: string;
  reduziuGeracao?: boolean;
  geracaoAntes?: string;
  geracaoDepois?: string;
}

export interface MorteFinalDiablerie {
  diableristaId: string;
  diableristaNome: string;
  diableristaCla?: string;
  data: string;
}

export interface Personagem {
  id: string;
  usuarioId: string;
  usuarioNome: string;
  tipo: 'jogador' | 'npc';
  createdAt: string;
  updatedAt: string;

  // Controle do Modo de Criação (Passo a passo com pontos iniciais e bônus)
  criacao?: DadosCriacaoFicha;

  // SEÇÃO 1: CARACTERÍSTICAS PRINCIPAIS
  // Cabeçalho
  foto?: string; // Imagem em Base64 comprimida
  nome: string;
  jogador: string;
  cronica: string;
  comportamento: string;
  cla: string;
  natureza: string;
  geracao: string;
  refugio: string;
  conceito: string;
  senhor: string;

  // Atributos (1 a 8)
  atributos: {
    // Físicos
    forca: number;
    destreza: number;
    vigor: number;
    // Sociais
    carisma: number;
    manipulacao: number;
    aparencia: number;
    // Mentais
    percepcao: number;
    inteligencia: number;
    raciocinio: number;
  };

  // Habilidades (0 a 8) - Canônicas da 1ª Edição (10 Talentos, 10 Perícias, 10 Conhecimentos)
  habilidades: {
    // Talentos
    representacao: number;
    prontidao: number;
    esportes: number;
    briga: number;
    esquiva: number;
    empatia: number;
    intimidacao: number;
    crime: number;
    lideranca: number;
    labia: number;

    // Perícias
    empatiaAnimais: number;
    arqueirismo: number;
    artesanato: number;
    etiqueta: number;
    herborismo: number;
    armasBrancas: number;
    musica: number;
    cavalgar: number;
    furtividade: number;
    sobrevivencia: number;

    // Conhecimentos
    instrucao: number;
    sabedoriaPopular: number;
    investigacao: number;
    direito: number;
    linguistica: number;
    medicina: number;
    ocultismo: number;
    politica: number;
    ciencia: number;
    senescalia: number;

    // Aliases retrocompatíveis opcionais
    expressao?: number;
    ladinagem?: number;
    manha?: number;
    tiroComArco?: number;
    cavalaria?: number;
    herbalismo?: number;
    academicos?: number;
    senescencia?: number;
  };

  // Vantagens
  disciplinas: ItemSimplesNivel[];
  metaDisciplinas?: MetaDisciplinaAdquirida[];
  antecedentes: ItemSimplesNivel[];
  qualidadesDefeitos?: QualidadeDefeitoItem[];
  habilidadesSecundarias?: HabilidadeSecundariaItem[];
  virtudes: {
    tipoConsciencia: 'consciencia' | 'conviccao';
    consciencia: number; // 1 a 5/8
    tipoAutocontrole: 'autocontrole' | 'instinto';
    autocontrole: number; // 1 a 5/8
    coragem: number; // 1 a 5/8
  };

  // Status Atuais
  caminho: string;
  caminhoNivel: number; // 1 a 10
  forcaDeVontade: number; // permanente (1 a 10)
  forcaDeVontadeGasta: number; // caixas gastas (0 a 10)
  pontosDeSangueMax: number; // pool de sangue máximo pela geração
  pontosDeSangueAtual: number; // pontos atuais
  fraqueza: string;

  // Vitalidade
  vitalidade: NivelVitalidade[];

  // Atalhos Personalizados para o Card Resumido (se não definido, usa o da mesa)
  atalhosCard?: AtalhoParadaDado[];

  // Liberação manual temporária do Mestre para editar cabeçalho e foto após finalização (trava automaticamente ao salvar)
  edicaoCabecalhoLiberada?: boolean;

  // Diablerie Ativa (Noite da Diablerie: herança temporária de atributos, habilidades e disciplinas)
  diablerieAtiva?: DiablerieAtiva | null;
  // Marcação do Mestre para disponibilizar este NPC como vítima na seleção de Diablerie dos jogadores
  disponivelDiablerie?: boolean;
  // Marcação definitiva de Morte Eterna por Diablerie (inutiliza a ficha para jogo e mostra card de caveira)
  morteFinalDiablerie?: MorteFinalDiablerie | null;
  // Marcação permanente de que o Cainita já cometeu Diablerie (exibe borda negra na foto, salvo se tiver Diablerie Oculta)
  almaManchadaDiablerie?: boolean;
  // Troféus permanentes registrados ao finalizar uma Noite de Diablerie
  trofeusDiablerie?: TrofeuDiablerie[];

  // SEÇÃO 2: EXPERIÊNCIA, COMBATE E LAÇOS
  xp: {
    atual: number;
    totalGasto: number;
    historico: string;
  };
  armas: Arma[];
  armaduras: Armadura[];
  lacosDeSangue: LacoDeSangue[];
  perturbacoes: Perturbacao[];

  // SEÇÃO 3: MAGIA, BIOGRAFIA E APARÊNCIA
  linhasTaumaturgia: ItemSimplesNivel[];
  rituais: Ritual[];
  aparencia: {
    idade: string;
    idadeAparente: string;
    abraco: string;
    cabelos: string;
    raca: string;
    olhos: string;
    sexo: string;
    nacionalidade: string;
    altura: string;
    peso: string;
  };
  biografia: {
    historia: string;
    preludio: string;
    objetivos: string;
    notas: string;
  };
  observacoes?: ObservacaoCronica[];
}

export interface LogAlteracao {
  id: string;
  personagemId: string;
  personagemNome: string;
  jogadorNome: string;
  tipo: 'xp' | 'atributo' | 'habilidade' | 'sangue' | 'vitalidade' | 'disciplina' | 'vontade' | 'caminho' | 'geral';
  descricao: string;
  detalhes?: string;
  criadoEm: string;
}
