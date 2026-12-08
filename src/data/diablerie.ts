import type { DiablerieAtiva, ItemSimplesNivel, Personagem } from '../types';
import { calcularGeracaoEpoolSangue } from './darkAges1e';
import { calcularCustoBonusDisciplina, isDisciplinaDeClan } from './calculosPontosBonus';

export const NOMES_ATRIBUTOS_1E: Record<keyof Personagem['atributos'], string> = {
  forca: 'Força',
  destreza: 'Destreza',
  vigor: 'Vigor',
  carisma: 'Carisma',
  manipulacao: 'Manipulação',
  aparencia: 'Aparência',
  percepcao: 'Percepção',
  inteligencia: 'Inteligência',
  raciocinio: 'Raciocínio',
};

export const NOMES_HABILIDADES_1E: Record<string, string> = {
  // Talentos
  representacao: 'Representação',
  prontidao: 'Prontidão',
  esportes: 'Esportes',
  briga: 'Briga',
  esquiva: 'Esquiva',
  empatia: 'Empatia',
  intimidacao: 'Intimidação',
  crime: 'Crime',
  lideranca: 'Liderança',
  labia: 'Lábia',
  // Perícias
  empatiaAnimais: 'Empatia c/ Animais',
  arqueirismo: 'Arqueirismo',
  artesanato: 'Artesanato',
  etiqueta: 'Etiqueta',
  herborismo: 'Herborismo',
  armasBrancas: 'Armas Brancas',
  musica: 'Música',
  cavalgar: 'Cavalgar',
  furtividade: 'Furtividade',
  sobrevivencia: 'Sobrevivência',
  // Conhecimentos
  instrucao: 'Instrução',
  sabedoriaPopular: 'Sabedoria Popular',
  investigacao: 'Investigação',
  direito: 'Direito',
  linguistica: 'Linguística',
  medicina: 'Medicina',
  ocultismo: 'Ocultismo',
  politica: 'Política',
  ciencia: 'Ciência',
  senescalia: 'Senescalia',
};

export interface DisciplinaDiablerieExibida extends ItemSimplesNivel {
  nivelPermanente: number;
  nivelEfetivo: number;
  isTemporaria: boolean;
  temBonusDiablerie: boolean;
}

/**
 * Extrai o número da geração a partir de textos como "8ª Geração" (retorna 12 se inválido).
 */
export function extrairNumeroGeracao(geracaoStr?: string): number {
  if (!geracaoStr) return 12;
  const match = geracaoStr.match(/\d+/);
  if (!match) return 12;
  return Math.max(3, Math.min(15, parseInt(match[0], 10)));
}

/**
 * Gera um snapshot enxuto e seguro da vítima para ativar a Noite de Diablerie,
 * sem copiar biografia, segredos ou anotações privadas do NPC/personagem.
 */
export function criarSnapshotDiablerie(
  alvo: Personagem,
  ativadaPor: string,
  reduziuGeracao: boolean = false,
  geracaoAnterior?: string
): DiablerieAtiva {
  return {
    alvoId: alvo.id,
    alvoNome: alvo.nome || 'Cainita Desconhecido',
    alvoCla: alvo.cla || '',
    alvoGeracao: alvo.geracao || '',
    ativadaEm: new Date().toISOString(),
    ativadaPor,
    reduziuGeracao,
    geracaoAnterior,
    atributos: { ...alvo.atributos },
    habilidades: { ...alvo.habilidades },
    disciplinas: (alvo.disciplinas || [])
      .filter((d) => (Number(d.nivel) || 0) > 0)
      .map((d) => ({
        nome: d.nome,
        nivel: Number(d.nivel) || 0,
      })),
  };
}

/**
 * Aplica os bônus temporários da Noite de Diablerie em memória (sem alterar os valores permanentes salvos):
 * para Atributos, Habilidades e Disciplinas, assume o maior valor entre a ficha e a vítima.
 */
export function aplicarTraçosEfetivosDiablerie(ficha: Personagem): Personagem {
  const diab = ficha.diablerieAtiva;
  if (!diab) return ficha;

  const atributosEfetivos = { ...ficha.atributos };
  (Object.keys(NOMES_ATRIBUTOS_1E) as (keyof Personagem['atributos'])[]).forEach((k) => {
    const valAlvo = Number(diab.atributos?.[k]) || 0;
    const valAtual = Number(atributosEfetivos[k]) || 1;
    if (valAlvo > valAtual) {
      atributosEfetivos[k] = valAlvo;
    }
  });

  const habilidadesEfetivas = { ...ficha.habilidades } as Record<string, number>;
  Object.keys(NOMES_HABILIDADES_1E).forEach((k) => {
    const valAlvo = Number((diab.habilidades as Record<string, number>)?.[k]) || 0;
    const valAtual = Number(habilidadesEfetivas[k]) || 0;
    if (valAlvo > valAtual) {
      habilidadesEfetivas[k] = valAlvo;
    }
  });

  const disciplinasEfetivas: ItemSimplesNivel[] = (ficha.disciplinas || []).map((d) => {
    const daAlvo = (diab.disciplinas || []).find(
      (item) => item.nome.trim().toLowerCase() === d.nome.trim().toLowerCase()
    );
    const nivelAlvo = daAlvo ? Number(daAlvo.nivel) || 0 : 0;
    return {
      ...d,
      nivel: Math.max(Number(d.nivel) || 0, nivelAlvo),
    };
  });

  (diab.disciplinas || []).forEach((da, idx) => {
    const jaPossui = disciplinasEfetivas.some(
      (d) => d.nome.trim().toLowerCase() === da.nome.trim().toLowerCase()
    );
    if (!jaPossui && (Number(da.nivel) || 0) > 0) {
      disciplinasEfetivas.push({
        id: `diab_disc_tmp_${idx}_${da.nome.toLowerCase().replace(/\s+/g, '_')}`,
        nome: da.nome,
        nivel: Number(da.nivel) || 0,
      });
    }
  });

  return {
    ...ficha,
    atributos: atributosEfetivos,
    habilidades: habilidadesEfetivas as Personagem['habilidades'],
    disciplinas: disciplinasEfetivas,
  };
}

/**
 * Retorna a lista consolidada de disciplinas para renderização na ficha durante a Diablerie:
 * mantém o nível permanente e expõe o nível efetivo + flags de temporário.
 */
export function getDisciplinasExibidasDiablerie(ficha: Personagem): DisciplinaDiablerieExibida[] {
  const diab = ficha.diablerieAtiva;
  const lista: DisciplinaDiablerieExibida[] = (ficha.disciplinas || []).map((d) => {
    const perm = Number(d.nivel) || 0;
    const alvoDisc = diab?.disciplinas?.find(
      (item) => item.nome.trim().toLowerCase() === d.nome.trim().toLowerCase()
    );
    const alvoNivel = alvoDisc ? Number(alvoDisc.nivel) || 0 : 0;
    const efetivo = Math.max(perm, alvoNivel);
    return {
      ...d,
      nivel: perm,
      nivelPermanente: perm,
      nivelEfetivo: efetivo,
      isTemporaria: false,
      temBonusDiablerie: Boolean(diab && efetivo > perm),
    };
  });

  if (diab?.disciplinas) {
    diab.disciplinas.forEach((da, idx) => {
      const jaExiste = lista.some(
        (d) => d.nome.trim().toLowerCase() === da.nome.trim().toLowerCase()
      );
      if (!jaExiste && (Number(da.nivel) || 0) > 0) {
        const alvoNivel = Number(da.nivel) || 0;
        lista.push({
          id: `diab_disc_tmp_${idx}_${da.nome.toLowerCase().replace(/\s+/g, '_')}`,
          nome: da.nome,
          nivel: 0,
          nivelPermanente: 0,
          nivelEfetivo: alvoNivel,
          isTemporaria: true,
          temBonusDiablerie: true,
        });
      }
    });
  }

  return lista;
}

/**
 * Calcula o custo em XP (seguindo a tabela de Pontos Bônus da ficha) para comprar
 * +1 bolinha permanente de um traço herdado do alvo durante a Noite de Diablerie:
 * - Atributo: 5 XP por bolinha
 * - Habilidade: 2 XP por bolinha
 * - Disciplina: 1ª bolinha = 10 XP (se 0); seguintes = 5 XP (de Clã) ou 7 XP (fora do clã)
 */
export function calcularCustoProximoNivelDiablerie(
  ficha: Personagem,
  tipo: 'atributo' | 'habilidade' | 'disciplina',
  nivelPermanenteAtual: number,
  nomeDisciplina?: string
): { custoXP: number; isClan?: boolean } {
  if (tipo === 'atributo') {
    return { custoXP: 5 };
  }
  if (tipo === 'habilidade') {
    return { custoXP: 2 };
  }
  const isClan = nomeDisciplina ? isDisciplinaDeClan(ficha, nomeDisciplina) : false;
  const custoXP = calcularCustoBonusDisciplina(
    isClan,
    nivelPermanenteAtual + 1,
    nivelPermanenteAtual
  );
  return { custoXP, isClan };
}

/**
 * Aplica redução de 1 passo de Geração (se o alvo for de geração menor) atualizando
 * o Antecedente 'Geração' e recalculando a Reserva de Sangue Máxima pela tabela da 1ª Edição.
 */
export function aplicarReducaoGeracaoDiablerie(ficha: Personagem): Personagem {
  const antecedentes = [...(ficha.antecedentes || [])];
  const idx = antecedentes.findIndex(
    (a) => a.nome.toLowerCase().trim() === 'geração' || a.nome.toLowerCase().trim() === 'geracao'
  );
  const pontosAtuais = idx >= 0 ? Number(antecedentes[idx].nivel) || 0 : Math.max(0, 12 - extrairNumeroGeracao(ficha.geracao));
  const novosPontos = Math.min(9, pontosAtuais + 1);

  if (idx >= 0) {
    antecedentes[idx] = { ...antecedentes[idx], nivel: novosPontos };
  } else {
    antecedentes.push({
      id: `ant_geracao_${Date.now().toString(36)}`,
      nome: 'Geração',
      nivel: novosPontos,
    });
  }

  const infoNova = calcularGeracaoEpoolSangue(novosPontos);
  return {
    ...ficha,
    antecedentes,
    geracao: infoNova.geracaoNome,
    pontosDeSangueMax: infoNova.reservaSangueMax,
  };
}

function normalizarTextoSimples(txt?: string): string {
  return (txt || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();
}

/**
 * Verifica se o personagem possui a qualidade "Diablerie Oculta" em sua ficha.
 */
export function possuiDiablerieOculta(ficha?: Personagem | null): boolean {
  if (!ficha?.qualidadesDefeitos || !Array.isArray(ficha.qualidadesDefeitos)) return false;
  return ficha.qualidadesDefeitos.some((q) => {
    if (q.tipo !== 'qualidade') return false;
    const nome = normalizarTextoSimples(q.nome);
    return nome === 'diablerie oculta' || nome.includes('diablerie oculta');
  });
}

/**
 * Indica se o personagem já cometeu Diablerie na crônica (permanente após a primeira absorção).
 */
export function cometeuDiablerie(ficha?: Personagem | null): boolean {
  if (!ficha) return false;
  if (ficha.almaManchadaDiablerie === false) return false;
  if (ficha.almaManchadaDiablerie || ficha.diablerieAtiva) return true;
  const hist = normalizarTextoSimples(ficha.xp?.historico);
  return (
    hist.includes('noite de diablerie ativada') ||
    hist.includes('fim da noite de diablerie')
  );
}

/**
 * Determina se a borda negra de alma manchada deve aparecer na foto do personagem:
 * verdadeira quando ele cometeu Diablerie e NÃO possui a qualidade "Diablerie Oculta".
 */
export function temAlmaManchadaDiablerieVisivel(ficha?: Personagem | null): boolean {
  if (!cometeuDiablerie(ficha)) return false;
  return !possuiDiablerieOculta(ficha);
}
