import type {
  CategoriaBestiario,
  CriaturaBestiarioModelo,
  NivelVitalidade,
  OverrideTestePoderDisciplina,
} from '../types';
import {
  TESTES_DISCIPLINAS_1E,
  aplicarOverridesDisciplinas,
  type DisciplinaTestesInfo,
} from './testesDisciplinas1E';
import { OUTRAS_DISCIPLINAS_TESTES } from './outrasDisciplinas';

export const CATEGORIAS_BESTIARIO_INFO: Record<
  CategoriaBestiario,
  { titulo: string; descricao: string; ordem: number }
> = {
  demonios: {
    titulo: 'Demônios & Hospedeiros Infernais',
    descricao: 'Servos e entidades do Abismo do Capítulo Nove: Servidor Guerreiro, Sedutor, Íncubo/Súcubo, Diabrete, Cão Demoníaco e Duplos.',
    ordem: 1,
  },
  lobisomens: {
    titulo: 'Lobisomens (Exemplos de Garou)',
    descricao: 'Lupinos das florestas e ermos medievais conforme o Capítulo Nove: Jovem, Forte e Ancião.',
    ordem: 2,
  },
  magos: {
    titulo: 'Magos & Mágicos',
    descricao: 'Feiticeiros, mágicos talentosos e arquimagos do mundo medieval.',
    ordem: 3,
  },
  aparicoes: {
    titulo: 'Aparições (Fantasmas)',
    descricao: 'Espíritos dos mortos do Mundo Inferior: Lêmures e Descarnados.',
    ordem: 4,
  },
  fadas: {
    titulo: 'Fadas (Povo Feérico)',
    descricao: 'Criaturas feéricas das lendas medievais: Fada Nobre/Sidhe, Trapaceiro Pooka e Duende.',
    ordem: 5,
  },
  mortais_cacadores: {
    titulo: 'Mortais, Carniçais & Inquisidores',
    descricao: 'Guarda armado, cavaleiro feudal, carniçal e caçador com Fé Verdadeira.',
    ordem: 6,
  },
  cainitas: {
    titulo: 'Cainitas Antagonistas & Gárgulas',
    descricao: 'Anciões rivais e sentinelas aladas Tremere.',
    ordem: 7,
  },
  feras: {
    titulo: 'Feras & Animais',
    descricao: 'Lobos selvagens, ursos pardos e corcéis de guerra.',
    ordem: 8,
  },
};

type TokenNivelLivro =
  | 'OK'
  | '-1'
  | '-2'
  | '-3'
  | '-5'
  | 'Incapacitado'
  | 'Dispersado';

function criarTrilhaLivro(tokens: TokenNivelLivro[]): Omit<NivelVitalidade, 'dano'>[] {
  const mapaPenalidade: Record<TokenNivelLivro, string> = {
    OK: '0',
    '-1': '-1',
    '-2': '-2',
    '-3': '-3',
    '-5': '-5',
    Incapacitado: 'Incapaz',
    Dispersado: 'Dispersado',
  };
  return tokens.map((tok, idx) => ({
    id: `vit_${idx + 1}`,
    nome: tok,
    penalidade: mapaPenalidade[tok],
  }));
}

const VITALIDADE_PADRAO_7 = criarTrilhaLivro([
  'OK',
  '-1',
  '-1',
  '-2',
  '-2',
  '-5',
  'Incapacitado',
]);

export const BESTIARIO_DARK_AGES_1E: CriaturaBestiarioModelo[] = [
  // ==================== DEMÔNIOS & HOSPEDEIROS INFERNAIS (Cap. 9 págs. 266-269) ====================
  {
    id: 'servidor_guerreiro',
    nome: 'Servidor Guerreiro',
    categoria: 'demonios',
    subtitulo: 'Demônio • Cap. 9 (Pág. 268)',
    nivelAmeaca: 'Lendário',
    descricao: 'Infantaria brutal do Inferno (Capítulo Nove, pág. 268).',
    atributosResumo:
      'For 7, Des 5, Vig 8 • Car 2, Man 6, Apa 0 • Per 6, Int 4, Rac 5',
    habilidadesResumo:
      'Prontidão 3, Esportes 3, Briga 5, Esquiva 3, Intimidação 5, Lábia 3, Armas Brancas 5, Furtividade 2, Instrução 2, Ocultismo 5',
    iniciativaDados: 8,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (5) [+ Rapidez 3]',
    esquivaDados: 8,
    absorcaoDados: 12,
    absorcaoDetalhe: 'Vigor (8) + Fortitude (4) = 12d (absorve Agravado c/ Fort 4)',
    regraSobrevivencia: 'Dispersado ao zerar os 13 níveis de vitalidade.',
    disciplinasOuPoderes: [
      { nome: 'Fortitude', nivel: 4, tipo: 'disciplina' },
      { nome: 'Rapidez', nivel: 3, tipo: 'disciplina' },
      { nome: 'Daimoinon', nivel: 3, tipo: 'disciplina' },
      { nome: 'Dominação', nivel: 3, tipo: 'disciplina' },
      { nome: 'Presença', nivel: 3, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 2, tipo: 'disciplina' },
      { nome: 'Tenebrosidade', nivel: 2, tipo: 'disciplina' },
      { nome: 'Potência', nivel: 2, tipo: 'disciplina' },
      { nome: 'Metamorfose', nivel: 2, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Garra (+ Potência 2)',
        paradaDados: 10,
        dificuldade: 6,
        dano: '9 dados + Potência (2)',
        tipoDano: 'Agravado',
        observacao: 'Des 5 + Briga 5',
      },
      {
        nome: 'Mordida (+ Potência 2)',
        paradaDados: 10,
        dificuldade: 5,
        dano: '8 dados + Potência (2)',
        tipoDano: 'Agravado',
        observacao: 'Des 5 + Briga 5',
      },
      {
        nome: 'Ataque com Armas (+ Potência 2)',
        paradaDados: 10,
        dificuldade: 6,
        dano: 'Arma (For 7) + Potência (2)',
        tipoDano: 'Letal',
        observacao: 'Des 5 + Armas Brancas 5',
      },
    ],
    forcaDeVontadeMax: 8,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 15,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      'OK',
      'OK',
      'OK',
      'OK',
      '-1',
      '-1',
      '-1',
      '-1',
      '-3',
      '-3',
      '-5',
      'Dispersado',
    ]),
  },
  {
    id: 'sedutor_demonio',
    nome: 'Sedutor',
    categoria: 'demonios',
    subtitulo: 'Demônio • Cap. 9 (Pág. 269)',
    nivelAmeaca: 'Lendário',
    descricao: 'Demônio corruptor diplomático e letal (Capítulo Nove, pág. 269).',
    atributosResumo:
      'For 4, Des 5, Vig 6 • Car 8, Man 10, Apa 10 • Per 6, Int 7, Rac 7',
    habilidadesResumo:
      'Representação 6, Esportes 4, Briga 4, Esquiva 5, Empatia 8, Intimidação 8, Liderança 4, Lábia 10, Etiqueta 10, Armas Brancas 5, Cavalgar 3, Furtividade 4, Instrução 5, Burocracia 6, Lingüística 5, Ocultismo 6',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Raciocínio (7) [+ Rapidez 3]',
    esquivaDados: 10,
    absorcaoDados: 11,
    absorcaoDetalhe: 'Vigor (6) + Fortitude (5) = 11d (absorve Agravado c/ Fort 5)',
    regraSobrevivencia: 'Dispersado ao zerar os 12 níveis de vitalidade.',
    disciplinasOuPoderes: [
      { nome: 'Quimerismo', nivel: 5, tipo: 'disciplina' },
      { nome: 'Daimoinon', nivel: 5, tipo: 'disciplina' },
      { nome: 'Dominação', nivel: 5, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 5, tipo: 'disciplina' },
      { nome: 'Ofuscação', nivel: 5, tipo: 'disciplina' },
      { nome: 'Presença', nivel: 5, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 4, tipo: 'disciplina' },
      { nome: 'Rapidez', nivel: 3, tipo: 'disciplina' },
      { nome: 'Tenebrosidade', nivel: 3, tipo: 'disciplina' },
      { nome: 'Demência', nivel: 2, tipo: 'disciplina' },
      { nome: 'Potência', nivel: 2, tipo: 'disciplina' },
      { nome: 'Serpentis', nivel: 2, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Laceração ou Mordida (+ Potência 2)',
        paradaDados: 9,
        dificuldade: 6,
        dano: '7 dados + Potência (2)',
        tipoDano: 'Agravado',
        observacao: 'Des 5 + Briga 4',
      },
      {
        nome: 'Ataque com Armas (+ Potência 2)',
        paradaDados: 10,
        dificuldade: 6,
        dano: 'Arma (For 4) + Potência (2)',
        tipoDano: 'Letal',
        observacao: 'Des 5 + Armas Brancas 5',
      },
    ],
    forcaDeVontadeMax: 10,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 25,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      'OK',
      'OK',
      '-1',
      '-1',
      '-1',
      '-3',
      '-3',
      '-3',
      '-5',
      '-5',
      'Dispersado',
    ]),
  },
  {
    id: 'incubo_sucubo',
    nome: 'Íncubo / Súcubo',
    categoria: 'demonios',
    subtitulo: 'Hospedeiro Infernal • Cap. 9',
    nivelAmeaca: 'Alto',
    descricao: 'Predador sensual infernal (Capítulo Nove).',
    atributosResumo:
      'For 3, Des 3, Vig 3 • Car 6, Man 6, Apa 7 • Per 3, Int 3, Rac 4',
    habilidadesResumo:
      'Representação 3, Prontidão 3, Esportes 2, Briga 3, Esquiva 4, Empatia 5, Intimidação 4, Lábia 4, Etiqueta 4, Armas Brancas 2, Música 2, Cavalgar 1, Furtividade 2, Lingüística 2, Ocultismo 3',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (4)',
    esquivaDados: 7,
    absorcaoDados: 4,
    absorcaoDetalhe: 'Vigor (3) + Fortitude (1) = 4d',
    regraSobrevivencia: '7 níveis: OK, OK, -1, -1, -3, -5, Incapacitado.',
    disciplinasOuPoderes: [
      { nome: 'Presença', nivel: 5, tipo: 'disciplina' },
      { nome: 'Dominação', nivel: 4, tipo: 'disciplina' },
      { nome: 'Ofuscação', nivel: 3, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 2, tipo: 'disciplina' },
      { nome: 'Metamorfose', nivel: 2, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 1, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Garra',
        paradaDados: 6,
        dificuldade: 6,
        dano: '5 dados',
        tipoDano: 'Agravado',
        observacao: 'Des 3 + Briga 3',
      },
    ],
    forcaDeVontadeMax: 5,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 10,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      'OK',
      '-1',
      '-1',
      '-3',
      '-5',
      'Incapacitado',
    ]),
  },
  {
    id: 'diabrete_cap9',
    nome: 'Diabrete',
    categoria: 'demonios',
    subtitulo: 'Familiar Demoníaco • Cap. 9',
    nivelAmeaca: 'Moderado',
    descricao: 'Familiar demoníaco metamorfo (Capítulo Nove).',
    atributosResumo:
      'For 2, Des 4, Vig 2 • Car 3, Man 4, Apa 2 • Per 4, Int 3, Rac 3',
    habilidadesResumo:
      'Prontidão 3, Esportes 3, Briga 2, Esquiva 5, Empatia 3, Lábia 3, Empatia c/ Animais 2, Etiqueta 3, Furtividade 6, Sobrevivência 2, Instrução 3, Investigação 2, Lingüística 3, Ocultismo 4',
    iniciativaDados: 6,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (3)',
    esquivaDados: 9,
    absorcaoDados: 5,
    absorcaoDetalhe: 'Vigor (2) + Fortitude (3) = 5d',
    regraSobrevivencia: '6 níveis: OK, OK, -1, -3, -5, Incapacitado.',
    disciplinasOuPoderes: [
      { nome: 'Ofuscação', nivel: 4, tipo: 'disciplina' },
      { nome: 'Metamorfose', nivel: 4, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 3, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 2, tipo: 'disciplina' },
      { nome: 'Animalismo', nivel: 1, tipo: 'disciplina' },
      { nome: 'Vicissitude', nivel: 1, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Garra, Mordida ou Ambos',
        paradaDados: 6,
        dificuldade: 6,
        dano: '4 dados',
        tipoDano: 'Agravado',
        observacao: 'Des 4 + Briga 2',
      },
    ],
    forcaDeVontadeMax: 5,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 4,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      'OK',
      '-1',
      '-3',
      '-5',
      'Incapacitado',
    ]),
  },
  {
    id: 'cao_demoniaco',
    nome: 'Cão Demoníaco',
    categoria: 'demonios',
    subtitulo: 'Fera Possuída • Cap. 9',
    nivelAmeaca: 'Moderado',
    descricao: 'Cão possuído por espírito infernal (Capítulo Nove).',
    atributosResumo:
      'For 4, Des 3, Vig 5 • Car 1, Man 4, Apa 1 • Per 5, Int 2, Rac 3',
    habilidadesResumo:
      'Prontidão 4, Briga 3, Esquiva 2, Intimidação 3, Furtividade 3, Ocultismo 2',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (4) + Raciocínio (3) [+ Rapidez 1]',
    esquivaDados: 5,
    absorcaoDados: 8,
    absorcaoDetalhe: 'Vigor (5) + Fortitude (3) = 8d',
    regraSobrevivencia: '7 níveis: OK, OK, -1, -1, -3, -5, Incapacitado.',
    disciplinasOuPoderes: [
      { nome: 'Fortitude', nivel: 3, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 2, tipo: 'disciplina' },
      { nome: 'Rapidez', nivel: 1, tipo: 'disciplina' },
      { nome: 'Potência', nivel: 1, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Mordida (+ Potência 1)',
        paradaDados: 6,
        dificuldade: 5,
        dano: '5 dados + Potência (1)',
        tipoDano: 'Letal',
        observacao: 'Des 3 + Briga 3',
      },
      {
        nome: 'Garra (+ Potência 1)',
        paradaDados: 6,
        dificuldade: 6,
        dano: '4 dados + Potência (1)',
        tipoDano: 'Letal',
        observacao: 'Des 3 + Briga 3',
      },
    ],
    forcaDeVontadeMax: 4,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 3,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      'OK',
      '-1',
      '-1',
      '-3',
      '-5',
      'Incapacitado',
    ]),
  },
  {
    id: 'duplo_demoniaco',
    nome: 'Duplo',
    categoria: 'demonios',
    subtitulo: 'Sósia Demoníaco • Cap. 9',
    nivelAmeaca: 'Alto',
    descricao: 'Copia os Atributos e Vitalidade do personagem duplicado (Cap. 9).',
    atributosResumo: '(Iguais aos do personagem duplicado)',
    habilidadesResumo:
      'Representação 4, Prontidão 3, Esportes 2, Briga 3, Esquiva 3, Empatia 4, Lábia 5, Etiqueta 3, Armas Brancas 2, Furtividade 4, Sobrevivência 3, Conhecimentos: (iguais aos do alvo)',
    iniciativaDados: 6,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio do Alvo [+ Rapidez 3]',
    esquivaDados: 6,
    absorcaoDados: 3,
    absorcaoDetalhe: 'Igual ao Vigor do personagem duplicado',
    regraSobrevivencia: 'Mesmos Níveis de Vitalidade e Força de Vontade do alvo.',
    disciplinasOuPoderes: [
      { nome: 'Auspícios', nivel: 5, tipo: 'disciplina' },
      { nome: 'Ofuscação', nivel: 4, tipo: 'disciplina' },
      { nome: 'Rapidez', nivel: 3, tipo: 'disciplina' },
      { nome: 'Presença', nivel: 1, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Ataque / Arma (Idem ao Duplicado)',
        paradaDados: 6,
        dificuldade: 6,
        dano: 'Conforme alvo duplicado',
        tipoDano: 'Letal',
      },
    ],
    forcaDeVontadeMax: 7,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 10,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },

  // ==================== LOBISOMENS — EXEMPLOS DE GAROU (Cap. 9) ====================
  {
    id: 'lobisomem_jovem',
    nome: 'Lobisomem Jovem',
    categoria: 'lobisomens',
    subtitulo: 'Garou • Cap. 9',
    nivelAmeaca: 'Alto',
    descricao: 'Exemplo de Garou jovem (Capítulo Nove).',
    atributosResumo:
      'For 3, Des 3, Vig 4 • Car 2, Man 2, Apa 2 • Per 3, Int 2, Rac 4',
    habilidadesResumo:
      'Esportes 3, Briga 3, Esquiva 2, Intimidação 3, Empatia c/ Animais 2, Sobrevivência 3, Ocultismo 1',
    iniciativaDados: 4,
    iniciativaDetalhe: 'Raciocínio (4) [+ Rapidez 3]',
    esquivaDados: 5,
    absorcaoDados: 6,
    absorcaoDetalhe: 'Vigor (4) + Fortitude (2) = 6d',
    regraSobrevivencia: 'Garras e mordida causam dano Agravado; vulnerável a Prata.',
    disciplinasOuPoderes: [
      { nome: 'Rapidez', nivel: 3, tipo: 'disciplina' },
      { nome: 'Animalismo', nivel: 2, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 2, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 2, tipo: 'disciplina' },
      { nome: 'Potência', nivel: 2, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Garras (+ Potência 2)',
        paradaDados: 6,
        dificuldade: 6,
        dano: '5 dados + Potência (2)',
        tipoDano: 'Agravado',
        observacao: 'Des 3 + Briga 3',
      },
      {
        nome: 'Mordida (+ Potência 2)',
        paradaDados: 6,
        dificuldade: 5,
        dano: '4 dados + Potência (2)',
        tipoDano: 'Agravado',
        observacao: 'Des 3 + Briga 3',
      },
    ],
    forcaDeVontadeMax: 3,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 10,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'lobisomem_forte',
    nome: 'Lobisomem Forte',
    categoria: 'lobisomens',
    subtitulo: 'Garou • Cap. 9 (Klaive)',
    nivelAmeaca: 'Mortal',
    descricao: 'Exemplo de Garou forte com fetiche/Klaive de prata (Capítulo Nove).',
    atributosResumo:
      'For 4, Des 3, Vig 5 • Car 2, Man 3, Apa 2 • Per 5, Int 3, Rac 4',
    habilidadesResumo:
      'Esportes 4, Briga 4, Esquiva 3, Intimidação 4, Empatia c/ Animais 3, Liderança 2, Armas Brancas 3, Sobrevivência 4, Ocultismo 2',
    iniciativaDados: 4,
    iniciativaDetalhe: 'Raciocínio (4) [+ Rapidez 4]',
    esquivaDados: 6,
    absorcaoDados: 8,
    absorcaoDetalhe: 'Vigor (5) + Fortitude (3) = 8d',
    armadura: 'Fetiche mágico / Klaive (adaga longa de prata)',
    regraSobrevivencia: 'Garras/Klaive causam dano Agravado; ações extras com Rapidez 4.',
    disciplinasOuPoderes: [
      { nome: 'Rapidez', nivel: 4, tipo: 'disciplina' },
      { nome: 'Animalismo', nivel: 3, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 3, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 3, tipo: 'disciplina' },
      { nome: 'Potência', nivel: 3, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Garras (+ Potência 3)',
        paradaDados: 7,
        dificuldade: 6,
        dano: '6 dados + Potência (3)',
        tipoDano: 'Agravado',
        observacao: 'Des 3 + Briga 4',
      },
      {
        nome: 'Mordida (+ Potência 3)',
        paradaDados: 7,
        dificuldade: 5,
        dano: '5 dados + Potência (3)',
        tipoDano: 'Agravado',
        observacao: 'Des 3 + Briga 4',
      },
      {
        nome: 'Klaive Ritualística (+ Potência 3)',
        paradaDados: 6,
        dificuldade: 6,
        dano: '6 dados + Potência (3)',
        tipoDano: 'Agravado',
        observacao: 'Des 3 + Armas Brancas 3',
      },
    ],
    forcaDeVontadeMax: 5,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 12,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'lobisomem_anciao',
    nome: 'Lobisomem Ancião',
    categoria: 'lobisomens',
    subtitulo: 'Garou Ancião • Cap. 9',
    nivelAmeaca: 'Lendário',
    descricao: 'Exemplo de Garou ancião com fetiches mágicos (Capítulo Nove).',
    atributosResumo:
      'For 4, Des 5, Vig 5 • Car 3, Man 3, Apa 2 • Per 5, Int 4, Rac 4',
    habilidadesResumo:
      'Esportes 5, Briga 5, Esquiva 4, Intimidação 5, Empatia c/ Animais 4, Liderança 4, Armas Brancas 4, Sobrevivência 5, Ocultismo 4',
    iniciativaDados: 4,
    iniciativaDetalhe: 'Raciocínio (4) [+ Rapidez 5]',
    esquivaDados: 9,
    absorcaoDados: 10,
    absorcaoDetalhe: 'Vigor (5) + Fortitude (5) = 10d',
    regraSobrevivencia: 'Garou lendário; ações extras com Rapidez 5 e absorção com Fortitude 5.',
    disciplinasOuPoderes: [
      { nome: 'Rapidez', nivel: 5, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 5, tipo: 'disciplina' },
      { nome: 'Potência', nivel: 5, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 4, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Garras (+ Potência 5)',
        paradaDados: 10,
        dificuldade: 6,
        dano: '6 dados + Potência (5)',
        tipoDano: 'Agravado',
        observacao: 'Des 5 + Briga 5',
      },
      {
        nome: 'Mordida (+ Potência 5)',
        paradaDados: 10,
        dificuldade: 5,
        dano: '5 dados + Potência (5)',
        tipoDano: 'Agravado',
        observacao: 'Des 5 + Briga 5',
      },
      {
        nome: 'Ataque com Armas / Klaive (+ Potência 5)',
        paradaDados: 9,
        dificuldade: 6,
        dano: '6 dados + Potência (5)',
        tipoDano: 'Agravado',
        observacao: 'Des 5 + Armas Brancas 4',
      },
    ],
    forcaDeVontadeMax: 7,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 15,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },

  // ==================== MAGOS E MÁGICOS (Cap. 9) ====================
  {
    id: 'feiticeiro_inferior',
    nome: 'Feiticeiro Inferior',
    categoria: 'magos',
    subtitulo: 'Mago / Mágico • Cap. 9',
    nivelAmeaca: 'Baixo',
    descricao: 'Exemplo de Feiticeiro Inferior (Capítulo Nove).',
    atributosResumo:
      'For 2, Des 3, Vig 2 • Car 3, Man 4, Apa 3 • Per 3, Int 2, Rac 4',
    habilidadesResumo:
      'Prontidão 3, Briga 1, Esquiva 2, Lábia 3, Artesanato 2, Herborismo 2, Armas Brancas 2, Instrução 3, Lingüística 3, Medicina 2, Ocultismo 3',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (4)',
    esquivaDados: 5,
    absorcaoDados: 2,
    absorcaoDetalhe: 'Vigor (2) — mortal (sem absorção natural de Letal)',
    regraSobrevivencia: 'Distribua 5 níveis entre diversas Disciplinas conforme o estilo do mágico.',
    disciplinasOuPoderes: [
      { nome: 'Disciplinas / Artes Mágicas (Livre)', nivel: 5, tipo: 'magia' },
    ],
    ataques: [
      {
        nome: 'Armas Brancas / Ocultas',
        paradaDados: 5,
        dificuldade: 6,
        dano: 'For+1 (3 dados)',
        tipoDano: 'Letal',
        observacao: 'Des 3 + Armas Brancas 2',
      },
    ],
    forcaDeVontadeMax: 4,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 4,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'magico_talentoso',
    nome: 'Mágico Talentoso',
    categoria: 'magos',
    subtitulo: 'Mago / Mágico • Cap. 9',
    nivelAmeaca: 'Alto',
    descricao: 'Exemplo de Mágico Talentoso com itens mágicos (Capítulo Nove).',
    atributosResumo:
      'For 3, Des 4, Vig 3 • Car 4, Man 3, Apa 2 • Per 4, Int 4, Rac 4',
    habilidadesResumo:
      'Prontidão 3, Briga 1, Esquiva 2, Empatia 3, Intimidação 3, Lábia 3, Artesanato 3, Etiqueta 2, Herborismo 4, Armas Brancas 2, Cavalgar 3, Instrução 4, Investigação 2, Direito 1, Lingüística 3, Medicina 3, Ocultismo 4, Política 1',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (4)',
    esquivaDados: 6,
    absorcaoDados: 3,
    absorcaoDetalhe: 'Vigor (3) — mortal (usa de 1 a 3 itens mágicos)',
    regraSobrevivencia: 'Distribua 10 níveis entre diversas Disciplinas conforme o estilo do mágico.',
    disciplinasOuPoderes: [
      { nome: 'Disciplinas / Artes Mágicas (Livre)', nivel: 10, tipo: 'magia' },
    ],
    ataques: [
      {
        nome: 'Armas Brancas',
        paradaDados: 6,
        dificuldade: 6,
        dano: 'For+2 (5 dados)',
        tipoDano: 'Letal',
        observacao: 'Des 4 + Armas Brancas 2',
      },
    ],
    forcaDeVontadeMax: 7,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 5,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'arquimago_cap9',
    nome: 'Arquimago',
    categoria: 'magos',
    subtitulo: 'Mago Supremo • Cap. 9',
    nivelAmeaca: 'Lendário',
    descricao: 'Exemplo de Arquimago com torre e arsenal arcano (Capítulo Nove).',
    atributosResumo:
      'For 4, Des 4, Vig 4 • Car 3, Man 5, Apa 3 • Per 4, Int 5, Rac 4',
    habilidadesResumo:
      'Prontidão 4, Esquiva 2, Empatia 4, Intimidação 4, Liderança 2, Lábia 4, Empatia c/ Animais 2, Artesanato 2, Etiqueta 2, Herborismo 4, Armas Brancas 1, Cavalgar 2, Instrução 5, Investigação 4, Direito 1, Lingüística 4, Medicina 4, Ocultismo 5, Política 3',
    iniciativaDados: 8,
    iniciativaDetalhe: 'Prontidão (4) + Raciocínio (4)',
    esquivaDados: 6,
    absorcaoDados: 4,
    absorcaoDetalhe: 'Vigor (4) + proteção mágica/itens arcanos',
    regraSobrevivencia: 'Distribua 15 níveis entre diversas Disciplinas conforme o estilo do arquimago.',
    disciplinasOuPoderes: [
      { nome: 'Disciplinas / Artes Mágicas (Livre)', nivel: 15, tipo: 'magia' },
    ],
    ataques: [
      {
        nome: 'Arma / Artefato Arcano',
        paradaDados: 5,
        dificuldade: 6,
        dano: 'Conforme magia / arma',
        tipoDano: 'Agravado',
        observacao: 'Des 4 + Armas Brancas 1',
      },
    ],
    forcaDeVontadeMax: 9,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 6,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },

  // ==================== APARIÇÕES (Cap. 9) ====================
  {
    id: 'lemure_aparicao',
    nome: 'Lêmures',
    categoria: 'aparicoes',
    subtitulo: 'Aparição Jovem • Cap. 9',
    nivelAmeaca: 'Moderado',
    descricao: 'Aparição jovem ligada por Grilhões (Capítulo Nove).',
    atributosResumo:
      'For 2, Des 3, Vig 2 • Car 3, Man 4, Apa 3 • Per 3, Int 2, Rac 4',
    habilidadesResumo:
      'Prontidão 3, Briga 1, Esquiva 2, Empatia 3, Intimidação 2, Lábia 2, Empatia c/ Animais 1, Arqueirismo 1, Artesanato 1, Armas Brancas 1, Furtividade 1, Instrução 1, Burocracia 2, Investigação 1, Direito 2, Ocultismo 2, Política 1',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (4)',
    esquivaDados: 5,
    absorcaoDados: 2,
    absorcaoDetalhe: 'Vigor (2) — Corpus espiritual',
    regraSobrevivencia: 'Espadas fantasmagóricas; dispersa ou perde Corpus se zerar vitalidade.',
    disciplinasOuPoderes: [
      { nome: 'Dominação', nivel: 1, tipo: 'disciplina' },
      { nome: 'Quimerismo', nivel: 1, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 1, tipo: 'disciplina' },
      { nome: 'Vicissitude', nivel: 1, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Espada Fantasmagórica',
        paradaDados: 4,
        dificuldade: 6,
        dano: 'For+3 (5 dados)',
        tipoDano: 'Letal',
        observacao: 'Des 3 + Armas Brancas 1',
      },
    ],
    forcaDeVontadeMax: 8,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'descarnado_aparicao',
    nome: 'Descarnados',
    categoria: 'aparicoes',
    subtitulo: 'Aparição Experiente • Cap. 9',
    nivelAmeaca: 'Alto',
    descricao: 'Aparição experiente com armadura fantasmagórica e armas espectrais (Capítulo Nove).',
    atributosResumo:
      'For 3, Des 4, Vig 3 • Car 4, Man 3, Apa 3 • Per 4, Int 4, Rac 4',
    habilidadesResumo:
      'Prontidão 3, Briga 2, Esquiva 3, Empatia 3, Intimidação 3, Lábia 3, Empatia c/ Animais 1, Arqueirismo 2, Artesanato 1, Armas Brancas 2, Furtividade 3, Instrução 2, Burocracia 4, Investigação 1, Direito 2, Lingüística 1, Ocultismo 2, Política 1',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (4)',
    esquivaDados: 7,
    absorcaoDados: 3,
    absorcaoDetalhe: 'Vigor (3) + Armadura fantasmagórica',
    regraSobrevivencia: 'Armas espectrais e artefatos antigos.',
    disciplinasOuPoderes: [
      { nome: 'Vicissitude', nivel: 3, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 2, tipo: 'disciplina' },
      { nome: 'Dominação', nivel: 2, tipo: 'disciplina' },
      { nome: 'Quimerismo', nivel: 1, tipo: 'disciplina' },
      { nome: 'Presença', nivel: 1, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Armas Espectrais',
        paradaDados: 6,
        dificuldade: 6,
        dano: 'For+3 (6 dados)',
        tipoDano: 'Letal',
        observacao: 'Des 4 + Armas Brancas 2',
      },
      {
        nome: 'Arqueirismo Espectral',
        paradaDados: 6,
        dificuldade: 6,
        dano: '5 dados',
        tipoDano: 'Letal',
        observacao: 'Des 4 + Arqueirismo 2',
      },
    ],
    forcaDeVontadeMax: 9,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },

  // ==================== FADAS — POVO FEÉRICO (Cap. 9 pág. 262) ====================
  {
    id: 'fada_nobre_p262',
    nome: 'Fada Nobre (Sidhe)',
    categoria: 'fadas',
    subtitulo: 'Povo Feérico • Cap. 9 (Pág. 262)',
    nivelAmeaca: 'Alto',
    descricao: 'Fada aristocrática e orgulhosa (Capítulo Nove, pág. 262).',
    atributosResumo:
      'For 3, Des 5, Vig 3 • Car 4, Man 3, Apa 6 • Per 6, Int 2, Rac 4',
    habilidadesResumo:
      'Arqueirismo 6, Esportes 2, Etiqueta 4, Esquiva 3, Armas Brancas 5, Intimidação 4, Liderança 3, Música 4, Ocultismo 3, Cavalgar 4',
    iniciativaDados: 4,
    iniciativaDetalhe: 'Raciocínio (4) [+ Rapidez 3]',
    esquivaDados: 8,
    absorcaoDados: 3,
    absorcaoDetalhe: 'Vigor (3)',
    regraSobrevivencia: 'Fada nobre com ações extras por Rapidez 3.',
    disciplinasOuPoderes: [
      { nome: 'Ofuscação', nivel: 4, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 3, tipo: 'disciplina' },
      { nome: 'Rapidez', nivel: 3, tipo: 'disciplina' },
      { nome: 'Quimerismo', nivel: 3, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Arco Feérico (Arqueirismo 6)',
        paradaDados: 11,
        dificuldade: 6,
        dano: '5 dados',
        tipoDano: 'Letal',
        observacao: 'Des 5 + Arqueirismo 6',
      },
      {
        nome: 'Armas Brancas (Espada)',
        paradaDados: 10,
        dificuldade: 6,
        dano: 'For+4 (7 dados)',
        tipoDano: 'Letal',
        observacao: 'Des 5 + Armas Brancas 5',
      },
    ],
    forcaDeVontadeMax: 8,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 15,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'trapaceiro_pooka',
    nome: 'Trapaceiro Pooka',
    categoria: 'fadas',
    subtitulo: 'Fada Metamorfa • Cap. 9 (Pág. 262)',
    nivelAmeaca: 'Moderado',
    descricao: 'Fada trapaceira capaz de mudar de forma (Capítulo Nove, pág. 262).',
    atributosResumo:
      'For 2, Des 5, Vig 2 • Car 2, Man 5, Apa 4 • Per 3, Int 2, Rac 4',
    habilidadesResumo:
      'Representação 3, Prontidão 3, Briga 3, Esquiva 5, Música 4, Crime 3, Ocultismo 2, Furtividade 5, Lábia 4',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (4) [+ Rapidez 2]',
    esquivaDados: 10,
    absorcaoDados: 2,
    absorcaoDetalhe: 'Vigor (2)',
    regraSobrevivencia: 'Poderes: Mudança de Forma (de pássaro pequeno a cavalo grande).',
    disciplinasOuPoderes: [
      { nome: 'Ofuscação', nivel: 4, tipo: 'disciplina' },
      { nome: 'Metamorfose', nivel: 4, tipo: 'disciplina' },
      { nome: 'Quimerismo', nivel: 3, tipo: 'disciplina' },
      { nome: 'Animalismo', nivel: 2, tipo: 'disciplina' },
      { nome: 'Auspícios', nivel: 2, tipo: 'disciplina' },
      { nome: 'Rapidez', nivel: 2, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Briga / Forma Animal',
        paradaDados: 8,
        dificuldade: 6,
        dano: '2 dados (ou conforme forma)',
        tipoDano: 'Contusão',
        observacao: 'Des 5 + Briga 3',
      },
    ],
    forcaDeVontadeMax: 6,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 10,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'duende_cap9',
    nome: 'Duende',
    categoria: 'fadas',
    subtitulo: 'Fada Doméstica • Cap. 9 (Pág. 262)',
    nivelAmeaca: 'Moderado',
    descricao: 'Fada doméstica furtiva e veloz (Capítulo Nove, pág. 262).',
    atributosResumo:
      'For 1, Des 5, Vig 4 • Car 2, Man 2, Apa 2 • Per 4, Int 3, Rac 4',
    habilidadesResumo:
      'Artesanato 5, Esquiva 5, Música 2, Crime 4, Ocultismo 2, Furtividade 6',
    iniciativaDados: 4,
    iniciativaDetalhe: 'Raciocínio (4) [+ Rapidez 4]',
    esquivaDados: 10,
    absorcaoDados: 8,
    absorcaoDetalhe: 'Vigor (4) + Fortitude (4) = 8d',
    regraSobrevivencia: 'Furtividade 6, Rapidez 4 e Fortitude 4.',
    disciplinasOuPoderes: [
      { nome: 'Rapidez', nivel: 4, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 4, tipo: 'disciplina' },
      { nome: 'Ofuscação', nivel: 4, tipo: 'disciplina' },
      { nome: 'Animalismo', nivel: 1, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Golpe / Arma Improvisada',
        paradaDados: 5,
        dificuldade: 6,
        dano: '1 dado',
        tipoDano: 'Contusão',
      },
    ],
    forcaDeVontadeMax: 4,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 10,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },

  // ==================== MORTAIS, CARNIÇAIS & INQUISIDORES ====================
  {
    id: 'soldado_mortal',
    nome: 'Soldado / Guarda Medieval',
    categoria: 'mortais_cacadores',
    subtitulo: 'Mortal • Patrulha e Escolta',
    nivelAmeaca: 'Baixo',
    descricao: 'Soldado humano armado.',
    atributosResumo: 'For 3, Des 3, Vig 3 • Per 2, Int 2, Rac 2',
    habilidadesResumo: 'Prontidão 2, Armas Brancas 3, Briga 2, Esquiva 2',
    iniciativaDados: 4,
    iniciativaDetalhe: 'Prontidão (2) + Raciocínio (2)',
    esquivaDados: 5,
    absorcaoDados: 2,
    absorcaoDetalhe: 'Mortal: Contusão 5d (Vig 3 + Armadura 2); Letal só Armadura (2d)',
    armadura: 'Cota de Malha (+2)',
    regraSobrevivencia: 'Mortal (7 níveis padrão; sem Torpor).',
    disciplinasOuPoderes: [{ nome: 'Treinamento Marcial', nivel: 2, tipo: 'natural' }],
    ataques: [
      {
        nome: 'Espada Larga',
        paradaDados: 6,
        dificuldade: 6,
        dano: 'For+4 (7 dados)',
        tipoDano: 'Letal',
      },
      {
        nome: 'Lança',
        paradaDados: 6,
        dificuldade: 6,
        dano: 'For+3 (6 dados)',
        tipoDano: 'Letal',
      },
    ],
    forcaDeVontadeMax: 5,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'carnical_guarda',
    nome: 'Carniçal Guarda-Costas',
    categoria: 'mortais_cacadores',
    subtitulo: 'Ghoul com Vitae • Potência 1',
    nivelAmeaca: 'Alto',
    descricao: 'Mortal fortalecido por sangue cainita.',
    atributosResumo: 'For 3, Des 3, Vig 3 • Per 3, Int 2, Rac 2',
    habilidadesResumo: 'Prontidão 3, Armas Brancas 3, Briga 3, Esquiva 3',
    iniciativaDados: 5,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (2)',
    esquivaDados: 6,
    absorcaoDados: 5,
    absorcaoDetalhe: 'Vigor (3) + Armadura (2) = 5d (Carniçal absorve Letal)',
    regraSobrevivencia: 'Usa Vitae para curar; morre após Incapacitado.',
    disciplinasOuPoderes: [
      { nome: 'Potência', nivel: 1, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 1, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Espada Larga (+ Potência 1)',
        paradaDados: 6,
        dificuldade: 6,
        dano: '7 dados + Potência (1)',
        tipoDano: 'Letal',
      },
    ],
    forcaDeVontadeMax: 6,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 10,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },
  {
    id: 'inquisidor_fe_verdadeira',
    nome: 'Inquisidor (Fé Verdadeira)',
    categoria: 'mortais_cacadores',
    subtitulo: 'Caçador Consagrado',
    nivelAmeaca: 'Mortal',
    descricao: 'Caçador da Igreja com Fé Verdadeira.',
    atributosResumo: 'For 3, Des 3, Vig 3 • Per 4, Int 3, Rac 3',
    habilidadesResumo: 'Prontidão 4, Armas Brancas 4, Esquiva 3, Ocultismo 3',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (4) + Raciocínio (3)',
    esquivaDados: 6,
    absorcaoDados: 3,
    absorcaoDetalhe: 'Cota de Malha Abençoada (+3)',
    regraSobrevivencia: 'Fé Verdadeira 3 repele vampiros e causa dano Agravado.',
    disciplinasOuPoderes: [
      { nome: 'Fé Verdadeira', nivel: 3, tipo: 'fe_verdadeira' },
    ],
    ataques: [
      {
        nome: 'Símbolo Sagrado / Relíquia',
        paradaDados: 8,
        dificuldade: 6,
        dano: '1 a 3 níveis',
        tipoDano: 'Agravado',
      },
      {
        nome: 'Espada Longa Abençoada',
        paradaDados: 7,
        dificuldade: 5,
        dano: '9 dados',
        tipoDano: 'Letal',
      },
    ],
    forcaDeVontadeMax: 8,
    recursoNome: 'Fé Verdadeira',
    recursoMax: 3,
    vitalidadePadrao: VITALIDADE_PADRAO_7,
  },

  // ==================== CAINITAS ANTAGONISTAS & GÁRGULAS ====================
  {
    id: 'anciao_cainita_inimigo',
    nome: 'Cainita Ancião (7ª Geração)',
    categoria: 'cainitas',
    subtitulo: 'Vampiro Antagonista',
    nivelAmeaca: 'Lendário',
    descricao: 'Ancião cainita com reserva máxima 20.',
    atributosResumo: 'For 4, Des 4, Vig 4 • Car 4, Man 5, Rac 4',
    habilidadesResumo: 'Prontidão 4, Armas Brancas 5, Briga 4, Esquiva 4',
    iniciativaDados: 8,
    iniciativaDetalhe: 'Prontidão (4) + Raciocínio (4) [+ Rapidez 3]',
    esquivaDados: 8,
    absorcaoDados: 8,
    absorcaoDetalhe: 'Vigor (4) + Fortitude (4) = 8d',
    regraSobrevivencia: 'Entra em Torpor em Incapacitado.',
    disciplinasOuPoderes: [
      { nome: 'Potência', nivel: 4, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 4, tipo: 'disciplina' },
      { nome: 'Rapidez', nivel: 3, tipo: 'disciplina' },
      { nome: 'Dominação', nivel: 4, tipo: 'disciplina' },
      { nome: 'Presença', nivel: 4, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Espada Bastarda (+ Potência 4)',
        paradaDados: 9,
        dificuldade: 6,
        dano: '9 dados + Potência (4)',
        tipoDano: 'Letal',
      },
      {
        nome: 'Mordida (+ Potência 4)',
        paradaDados: 8,
        dificuldade: 5,
        dano: '5 dados + Potência (4)',
        tipoDano: 'Agravado',
      },
    ],
    forcaDeVontadeMax: 9,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 20,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      'OK',
      '-1',
      '-1',
      '-2',
      '-2',
      '-5',
      'Incapacitado',
    ]),
  },
  {
    id: 'gargula_guardia',
    nome: 'Gárgula Guardiã',
    categoria: 'cainitas',
    subtitulo: 'Vampiro de Pedra Tremere',
    nivelAmeaca: 'Mortal',
    descricao: 'Guardiã alada com Corpo Grande.',
    atributosResumo: 'For 5, Des 3, Vig 5 • Apa 0 • Per 4, Rac 3',
    habilidadesResumo: 'Prontidão 4, Briga 4, Esquiva 3',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (4) + Raciocínio (3)',
    esquivaDados: 6,
    absorcaoDados: 8,
    absorcaoDetalhe: 'Vigor (5) + Fortitude (3) = 8d',
    regraSobrevivencia: '8 níveis (Corpo Grande).',
    disciplinasOuPoderes: [
      { nome: 'Visceratika', nivel: 3, tipo: 'disciplina' },
      { nome: 'Potência', nivel: 3, tipo: 'disciplina' },
      { nome: 'Fortitude', nivel: 3, tipo: 'disciplina' },
      { nome: 'Voo', nivel: 3, tipo: 'disciplina' },
    ],
    ataques: [
      {
        nome: 'Garras de Pedra (+ Potência 3)',
        paradaDados: 7,
        dificuldade: 6,
        dano: '7 dados + Potência (3)',
        tipoDano: 'Letal',
      },
    ],
    forcaDeVontadeMax: 6,
    recursoNome: 'Pontos de Sangue',
    recursoMax: 12,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      'OK',
      '-1',
      '-1',
      '-2',
      '-2',
      '-5',
      'Incapacitado',
    ]),
  },

  // ==================== FERAS & ANIMAIS ====================
  {
    id: 'lobo_selvagem',
    nome: 'Lobo Selvagem',
    categoria: 'feras',
    subtitulo: 'Fera • 6 níveis',
    nivelAmeaca: 'Baixo',
    descricao: 'Lobo de matilha.',
    atributosResumo: 'For 3, Des 3, Vig 3 • Per 4, Rac 3',
    habilidadesResumo: 'Prontidão 4, Briga 3, Esquiva 3, Furtividade 3',
    iniciativaDados: 7,
    iniciativaDetalhe: 'Prontidão (4) + Raciocínio (3)',
    esquivaDados: 6,
    absorcaoDados: 3,
    absorcaoDetalhe: 'Vigor (3)',
    regraSobrevivencia: '6 níveis: OK, -1, -1, -3, -5, Incapacitado.',
    disciplinasOuPoderes: [{ nome: 'Faro & Matilha', nivel: 3, tipo: 'natural' }],
    ataques: [
      {
        nome: 'Mordida',
        paradaDados: 6,
        dificuldade: 5,
        dano: '4 dados',
        tipoDano: 'Letal',
      },
    ],
    forcaDeVontadeMax: 4,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      '-1',
      '-1',
      '-3',
      '-5',
      'Incapacitado',
    ]),
  },
  {
    id: 'urso_pardo',
    nome: 'Urso Pardo',
    categoria: 'feras',
    subtitulo: 'Grande Fera • 10 níveis',
    nivelAmeaca: 'Alto',
    descricao: 'Urso pardo medieval.',
    atributosResumo: 'For 5, Des 2, Vig 5 • Per 3, Rac 2',
    habilidadesResumo: 'Prontidão 3, Briga 4',
    iniciativaDados: 5,
    iniciativaDetalhe: 'Prontidão (3) + Raciocínio (2)',
    esquivaDados: 4,
    absorcaoDados: 5,
    absorcaoDetalhe: 'Vigor (5)',
    regraSobrevivencia: '10 níveis: OK x3, -1 x3, -3 x2, -5, Incapacitado.',
    disciplinasOuPoderes: [{ nome: 'Força Colossal', nivel: 4, tipo: 'natural' }],
    ataques: [
      {
        nome: 'Patada / Garras',
        paradaDados: 6,
        dificuldade: 6,
        dano: '7 dados',
        tipoDano: 'Letal',
      },
      {
        nome: 'Mordida',
        paradaDados: 6,
        dificuldade: 5,
        dano: '6 dados',
        tipoDano: 'Letal',
      },
    ],
    forcaDeVontadeMax: 5,
    vitalidadePadrao: criarTrilhaLivro([
      'OK',
      'OK',
      'OK',
      '-1',
      '-1',
      '-1',
      '-3',
      '-3',
      '-5',
      'Incapacitado',
    ]),
  },
];

const PODERES_EXTRAS_BESTIARIO: DisciplinaTestesInfo[] = [
  {
    id: 'demencia',
    nome: 'Demência',
    nomeIngles: 'Dementation',
    clasTipicos: ['Malkavian', 'Demônios Sedutores'],
    descricaoGeral:
      'Poder de canalizar a loucura primordial para desestabilizar emoções, induzir alucinações e fraturar mentes.',
    poderes: [
      {
        nomePoder: 'Paixão',
        nivel: 1,
        paradaDados: 'Carisma + Empatia',
        dificuldade: 'Humanidade/Trilha do alvo',
        custo: 'Nenhum',
        duracao: 'Uma cena',
        efeito:
          'Amplifica ou reprime drasticamente uma emoção já presente na vítima, alterando dificuldades sociais e de autocontrole.',
      },
      {
        nomePoder: 'Assombração da Alma',
        nivel: 2,
        paradaDados: 'Manipulação + Lábia',
        dificuldade: 'Percepção + Autocontrole do alvo',
        custo: '1 Ponto de Sangue',
        duracao: '1 a várias noites (conforme sucessos)',
        efeito:
          'Implanta visões periféricas perturbadoras, sussurros e pesadelos sensoriais constantes que abalam o alvo.',
      },
      {
        nomePoder: 'Olhos do Caos',
        nivel: 3,
        paradaDados: 'Percepção + Ocultismo',
        dificuldade: 'Variável (geralmente 7)',
        custo: 'Nenhum',
        duracao: 'Um olhar / cena',
        efeito:
          'Enxerga a verdadeira natureza oculta, falhas psicológicas ou perturbações no padrão da alma de alguém.',
      },
    ],
  },
  {
    id: 'fe_verdadeira',
    nome: 'Fé Verdadeira',
    nomeIngles: 'True Faith',
    clasTipicos: ['Inquisidores', 'Sacerdotes Devotos'],
    descricaoGeral:
      'Poder milagroso dos mortais devotos capazes de repelir cainitas, resistir a poderes mentais e queimar criaturas malditas.',
    poderes: [
      {
        nomePoder: 'Repelir Cainitas',
        nivel: 1,
        paradaDados: 'Fé Verdadeira',
        dificuldade: 'Força de Vontade do vampiro',
        custo: 'Nenhum (brandir símbolo sagrado)',
        duracao: 'Enquanto mantiver a fé erguida',
        efeito:
          'Cada sucesso obriga o cainita a recuar 1 passo ou impede aproximação; 5+ sucessos causam dano Agravado se tocar.',
      },
      {
        nomePoder: 'Resistência Sagrada & Chama Protetora',
        nivel: 2,
        paradaDados: 'Fé Verdadeira + Força de Vontade',
        dificuldade: '6',
        custo: '1 Ponto de Força de Vontade',
        duracao: 'Uma cena',
        efeito:
          'Adiciona a Fé Verdadeira para resistir a Dominação e Presença; o toque do símbolo sagrado causa dano Agravado.',
      },
      {
        nomePoder: 'Exorcismo & Purificação',
        nivel: 3,
        paradaDados: 'Fé Verdadeira (vs Fé/Vontade oposta)',
        dificuldade: '7',
        custo: '1 Ponto de Força de Vontade',
        duracao: 'Instantânea',
        efeito:
          'Expulsa espíritos/demônios menores, dissipa Ofuscação ilusória e provoca Röstschreck imediato em vampiros próximos.',
      },
    ],
  },
  {
    id: 'disciplinas_magicas_livre',
    nome: 'Disciplinas / Artes Mágicas (Livre)',
    nomeIngles: 'Sorcery / Thaumaturgic Equivalents',
    clasTipicos: ['Magos e Feiticeiros'],
    descricaoGeral:
      'Conforme o Capítulo Nove (pág. 264), o Narrador distribui o total de níveis do mago entre Disciplinas vampíricas equivalentes às suas artes (como Taumaturgia, Auspícios, Dominação, Presença ou Ofuscação).',
    poderes: [
      {
        nomePoder: 'Distribuição Típica de Combate e Rituais',
        nivel: 1,
        paradaDados: 'Inteligência / Percepção + Ocultismo ou Força de Vontade',
        dificuldade: 'Nível do poder + 3 (ou 6)',
        custo: '1 Ponto de Sangue / Quintessência',
        duracao: 'Conforme o efeito escolhido',
        efeito:
          'Use poderes como Linhas de Taumaturgia (Sedução das Chamas, Movimento da Mente), Auspícios, Dominação ou Ofuscação até completar a cota total do mago.',
      },
    ],
  },
  {
    id: 'treinamento_marcial',
    nome: 'Treinamento Marcial',
    nomeIngles: 'Combat Discipline',
    clasTipicos: ['Soldados', 'Guardas'],
    descricaoGeral:
      'Tática de infantaria e uso disciplinado de armas e escudo em combate coordenado.',
    poderes: [
      {
        nomePoder: 'Postura de Escudo & Guarda',
        nivel: 1,
        paradaDados: 'Destreza + Armas Brancas ou Esquiva',
        dificuldade: '6',
        custo: 'Nenhum',
        duracao: 'Turno',
        efeito:
          'Pode dividir ações entre ataque e defesa ou proteger um aliado adjacente redirecionando golpes contra o escudo.',
      },
      {
        nomePoder: 'Ataque Coordenado',
        nivel: 2,
        paradaDados: 'Destreza + Armas Brancas (+1 em flanco)',
        dificuldade: '6',
        custo: 'Nenhum',
        duracao: 'Turno',
        efeito:
          'Quando dois ou mais guardas cercam o mesmo oponente, recebem bônus tático de flanqueamento e dificultam a esquiva.',
      },
    ],
  },
  {
    id: 'faro_matilha',
    nome: 'Faro & Matilha',
    nomeIngles: 'Keen Scent & Pack Tactics',
    clasTipicos: ['Lobos', 'Feras'],
    descricaoGeral:
      'Instinto predador de caça olfativa e ataque coordenado em bando.',
    poderes: [
      {
        nomePoder: 'Faro Aguçado',
        nivel: 1,
        paradaDados: 'Percepção + Prontidão',
        dificuldade: '4 (-2 em testes olfativos)',
        custo: 'Nenhum',
        duracao: 'Contínuo',
        efeito:
          'Detecta rastros de sangue, invasores escondidos e odores cadavéricos a dezenas de metros.',
      },
      {
        nomePoder: 'Derrubar em Matilha',
        nivel: 3,
        paradaDados: 'Força + Briga (+1 dado por aliado flanqueando)',
        dificuldade: '6',
        custo: 'Nenhum',
        duracao: 'Instantâneo',
        efeito:
          'Com 2+ sucessos líquidos na mordida, pode derrubar a presa ao chão, reduzindo a defesa do alvo no próximo turno.',
      },
    ],
  },
  {
    id: 'forca_colossal',
    nome: 'Força Colossal',
    nomeIngles: 'Crushing Might',
    clasTipicos: ['Urso Pardo'],
    descricaoGeral:
      'Peso e brutalidade física esmagadora capazes de partir ossos e escudos.',
    poderes: [
      {
        nomePoder: 'Abraço Esmagador',
        nivel: 4,
        paradaDados: 'Força + Briga',
        dificuldade: '6',
        custo: 'Nenhum',
        duracao: 'Por turno enquanto mantiver o agarrão',
        efeito:
          'Após imobilizar a vítima com Briga, inflige dano automático igual à Força nos turnos seguintes até o alvo escapar.',
      },
    ],
  },
];

function normalizarNomePoder(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

export function buscarDetalhesPoderBestiario(
  nome: string,
  overrides?: Record<string, OverrideTestePoderDisciplina>
): DisciplinaTestesInfo | null {
  const alvo = normalizarNomePoder(nome);
  const todas: DisciplinaTestesInfo[] = aplicarOverridesDisciplinas(
    [
      ...TESTES_DISCIPLINAS_1E,
      ...OUTRAS_DISCIPLINAS_TESTES,
      ...PODERES_EXTRAS_BESTIARIO,
    ],
    overrides
  );
  return (
    todas.find((d) => {
      const n = normalizarNomePoder(d.nome);
      return n === alvo || n.startsWith(alvo) || alvo.startsWith(n);
    }) || null
  );
}

export function listarNomesDisciplinasBestiario(): string[] {
  const conjunto = new Set<string>();
  [...TESTES_DISCIPLINAS_1E, ...OUTRAS_DISCIPLINAS_TESTES, ...PODERES_EXTRAS_BESTIARIO].forEach(
    (d) => {
      if (d.nome) conjunto.add(d.nome);
    }
  );
  return Array.from(conjunto).sort((a, b) => a.localeCompare(b, 'pt-BR'));
}
