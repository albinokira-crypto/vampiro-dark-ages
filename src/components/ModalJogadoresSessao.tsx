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

  const idsValidosPersonagens = useMemo(
    () => new Set(personagens.filter((p) => p.tipo === 'jogador').map((p) => p.id)),
    [personagens]
  );

  const [selecionadosIds, setSelecionadosIds] = useState<string[]>(() =>
    (config.personagensSessaoIds || []).filter((id) => idsValidosPersonagens.has(id))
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
      const novaConfig = await storageService.salvarJogadoresSessao(selecionadosIds);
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
                Marque os jogadores presentes. Ao distribuir XP de Sessão ou Missão, estes já virão selecionados automaticamente.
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

        <ListaSelecaoJogadores
          grupos={grupos}
          selecionadosIds={selecionadosIds}
          onAlterarSelecionados={setSelecionadosIds}
          titulo="Presença na Sessão / Missão"
        />

        <div className="flex items-center justify-between pt-3 border-t border-[#3b181b] gap-2">
          <span className="text-[11px] text-[#a89f91]">
            {selecionadosIds.length} ficha(s) selecionada(s) para a sessão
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
