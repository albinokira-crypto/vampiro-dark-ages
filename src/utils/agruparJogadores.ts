import type { Personagem } from '../types';

export interface UsuarioBasico {
  id: string;
  nome: string;
  nick: string;
  role: string;
}

export interface GrupoJogadorPersonagens {
  chave: string;
  nomeJogador: string;
  nick?: string;
  personagens: Personagem[];
}

export async function carregarUsuariosJogadores(mestreId: string): Promise<UsuarioBasico[]> {
  if (!mestreId) return [];
  try {
    const res = await fetch(
      `/api/usuarios?solicitanteId=${encodeURIComponent(mestreId)}&_t=${Date.now()}`,
      { cache: 'no-store' }
    );
    if (!res.ok) return [];
    const dados = await res.json();
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

export function agruparPersonagensPorJogador(
  personagens: Personagem[],
  usuarios: UsuarioBasico[]
): GrupoJogadorPersonagens[] {
  const personagensJogadores = personagens.filter((p) => p.tipo === 'jogador');
  const mapaUsuarios = new Map<string, UsuarioBasico>();
  for (const u of usuarios) {
    mapaUsuarios.set(u.id, u);
  }

  const mapaGrupos = new Map<string, GrupoJogadorPersonagens>();

  // Garante presença de todos os usuários jogadores cadastrados na crônica
  for (const u of usuarios) {
    if (u.role === 'jogador') {
      mapaGrupos.set(u.id, {
        chave: u.id,
        nomeJogador: u.nome,
        nick: u.nick,
        personagens: [],
      });
    }
  }

  for (const p of personagensJogadores) {
    const usuarioDono = p.usuarioId ? mapaUsuarios.get(p.usuarioId) : undefined;
    const nomeFallback = (p.jogador || p.usuarioNome || 'Jogador Desconhecido').trim();
    const chave = usuarioDono
      ? usuarioDono.id
      : p.usuarioId && p.usuarioId.trim()
        ? p.usuarioId
        : `nome:${nomeFallback.toLowerCase()}`;

    const existente = mapaGrupos.get(chave);
    if (existente) {
      existente.personagens.push(p);
    } else {
      mapaGrupos.set(chave, {
        chave,
        nomeJogador: usuarioDono ? usuarioDono.nome : nomeFallback,
        nick: usuarioDono?.nick,
        personagens: [p],
      });
    }
  }

  // Jogadores com fichas primeiro, ordenados alfabeticamente pelo nome do jogador
  return Array.from(mapaGrupos.values()).sort((a, b) => {
    const aTem = a.personagens.length > 0 ? 0 : 1;
    const bTem = b.personagens.length > 0 ? 0 : 1;
    if (aTem !== bTem) return aTem - bTem;
    return a.nomeJogador.localeCompare(b.nomeJogador, 'pt-BR', { sensitivity: 'base' });
  });
}
