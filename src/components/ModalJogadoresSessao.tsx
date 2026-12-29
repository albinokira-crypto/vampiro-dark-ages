import React, { useEffect, useMemo, useState } from 'react';
import type { ConfiguracaoMesa, Personagem, User } from '../types';
import { storageService } from '../services/storage';
import {
  agruparPersonagensPorJogador,
  carregarUsuariosJogadores,
  type UsuarioBasico,
} from '../utils/agruparJogadores';
import { ListaSelecaoJogadores } from './ListaSelecaoJogadores';
import { Check, Users, X } from 'lucide-react';

interface ModalJogadoresSessaoProps {
  usuarioAtual: User;
  personagens: Personagem[];
  config: ConfiguracaoMesa;
  onFechar: () => void;
  onConfigAtualizada: (novaConfig: ConfiguracaoMesa) => void;
}

export const ModalJogadoresSessao: React.FC<ModalJogadoresSessaoProps> = ({
  usuarioAtual,
  personagens,
  config,
  onFechar,
  onConfigAtualizada,
}) => {
  const [usuarios, setUsuarios] = useState<UsuarioBasico[]>([]);
  const [salvando, setSalvando] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState<'sessao' | 'missao'>('sessao');

  const idsValidosPersonagens = useMemo(
    () => new Set(personagens.filter((p) => p.tipo === 'jogador').map((p) => p.id)),
    [personagens]
  );

  const [sessaoIds, setSessaoIds] = useState<string[]>(() =>
    (config.personagensSessaoIds || []).filter((id) => idsValidosPersonagens.has(id))
  );

  const [missaoIds, setMissaoIds] = useState<string[]>(() =>
    (config.personagensMissaoIds || []).filter((id) => idsValidosPersonagens.has(id))
  );

  useEffect(() => {
    let ativo = true;
    carregarUsuariosJogadores(usuarioAtual.id).then((lista) => {
      if (ativo) setUsuarios(lista);
    });
    return () => {
      ativo = false;
    };
  }, [usuarioAtual.id]);

  const grupos = useMemo(
    () => agruparPersonagensPorJogador(personagens, usuarios),
    [personagens, usuarios]
  );

  const handleSalvar = async () => {
    setSalvando(true);
    try {
      const novaConfig = await storageService.salvarJogadoresSessao(sessaoIds, missaoIds);
      onConfigAtualizada(novaConfig);
      onFechar();
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-[#120a0e] border border-[#8b0000] w-full max-w-lg rounded-sm shadow-2xl p-5 space-y-4 text-[#ded6cb] relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#3b181b] pb-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#d4af37]" />
            <div>
              <h3 className="text-base sm:text-lg font-gothic font-bold text-[#d4af37] uppercase tracking-wider">
                Jogadores da Sessão
              </h3>
              <p className="text-xs text-[#a89f91] font-serif">
                Marque separadamente quem está na <strong>Sessão</strong> e quem participa da <strong>Missão</strong>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="text-[#8e8273] hover:text-white p-1 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Abas Sessão / Missão */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#180f14] p-1 rounded-xs border border-[#3b181b]">
          <button
            type="button"
            onClick={() => setAbaAtiva('sessao')}
            className={`py-2 px-2 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              abaAtiva === 'sessao'
                ? 'bg-[#183823] text-emerald-200 border border-emerald-500/80 shadow-xs'
                : 'text-[#a89f91] hover:text-white border border-transparent'
            }`}
          >
            <span>Sessão</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/40 text-emerald-300">
              {sessaoIds.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setAbaAtiva('missao')}
            className={`py-2 px-2 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              abaAtiva === 'missao'
                ? 'bg-[#3b280d] text-amber-200 border border-amber-500/80 shadow-xs'
                : 'text-[#a89f91] hover:text-white border border-transparent'
            }`}
          >
            <span>Missão</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/40 text-amber-300">
              {missaoIds.length}
            </span>
          </button>
        </div>

        {abaAtiva === 'sessao' ? (
          <div className="space-y-2">
            <p className="text-[11px] text-emerald-200/90 bg-emerald-950/30 border border-emerald-800/50 rounded-xs px-2.5 py-1.5">
              Jogadores presentes nesta <strong>Sessão</strong>. Ao distribuir XP, quem estiver aqui recebe o XP da Sessão (e também o da Missão se ambos forem preenchidos).
            </p>
            <ListaSelecaoJogadores
              grupos={grupos}
              selecionadosIds={sessaoIds}
              onAlterarSelecionados={setSessaoIds}
              titulo="Presentes na Sessão"
            />
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-[11px] text-amber-200/90 bg-amber-950/30 border border-amber-800/50 rounded-xs px-2.5 py-1.5">
              Participantes da <strong>Missão</strong>. Quem estiver aqui e <strong>não</strong> estiver marcado na Sessão recebe apenas o XP da Missão.
            </p>
            <ListaSelecaoJogadores
              grupos={grupos}
              selecionadosIds={missaoIds}
              onAlterarSelecionados={setMissaoIds}
              titulo="Participantes da Missão"
            />
          </div>
        )}

        <div className="flex items-center justify-between pt-3 border-t border-[#3b181b] gap-2 flex-wrap">
          <span className="text-[11px] text-[#a89f91]">
            Sessão: <strong className="text-emerald-300">{sessaoIds.length}</strong> • Missão: <strong className="text-amber-300">{missaoIds.length}</strong>
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onFechar}
              disabled={salvando}
              className="px-3 py-1.5 bg-[#1b1216] hover:bg-[#29161d] border border-[#3b181b] text-xs font-semibold text-[#a89f91] hover:text-white rounded-xs cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSalvar}
              disabled={salvando}
              className="px-4 py-1.5 bg-[#8b0000] hover:bg-[#a30d12] disabled:opacity-50 text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(239,68,68,0.4)]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{salvando ? 'Salvando...' : 'Salvar Presença'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
