import React from 'react';
import { Flame, Sparkles, Sun, X } from 'lucide-react';
import { CaveiraOssosX } from './CaveiraOssosX';

interface ModalMorteFinalNoiteProps {
  diableristaNome: string;
  alvoNome: string;
  alvoCla?: string;
  alvoGeracao?: string;
  onCancelar: () => void;
  onConfirmarEncerramento: () => void;
}

export const ModalMorteFinalNoite: React.FC<ModalMorteFinalNoiteProps> = ({
  diableristaNome,
  alvoNome,
  alvoCla,
  alvoGeracao,
  onCancelar,
  onConfirmarEncerramento,
}) => {
  return (
    <div className="fixed inset-0 z-[70] bg-black/92 backdrop-blur-md flex items-center justify-center p-4 smooth-overlay-enter">
      <div className="relative w-full max-w-md bg-gradient-to-b from-[#1a0b22] via-[#13070e] to-[#080406] border-2 border-purple-500/80 rounded-sm p-6 text-center space-y-5 overflow-hidden diablerie-modal-enter diablerie-blood-pulse">
        {/* Marca d'água da caveira com ossos cruzados */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.09] text-purple-400">
          <CaveiraOssosX className="w-72 h-72" />
        </div>

        <button
          type="button"
          onClick={onCancelar}
          className="absolute top-3 right-3 text-[#a89f91] hover:text-white p-1 cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Selo de Morte Final */}
        <div className="relative z-10 flex justify-center pt-1">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#2e1065] via-[#7e22ce] to-[#991b1b] border-2 border-purple-300/80 flex items-center justify-center text-white diablerie-skull-float">
            <CaveiraOssosX className="w-12 h-12" />
          </div>
        </div>

        <div className="relative z-10 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-xs bg-purple-950/90 border border-purple-500/80 text-[10px] font-gothic font-bold uppercase tracking-widest text-purple-200">
            <Sun className="w-3 h-3 text-amber-300" />
            Alvorecer • Fim da Noite de Diablerie
          </span>
          <h3 className="text-2xl font-gothic font-black uppercase tracking-wider text-white drop-shadow-[0_2px_12px_rgba(168,85,247,0.7)]">
            Morte Final Consumada
          </h3>
          <p className="text-xs text-[#ded6cb] font-serif">
            As cinzas de <strong className="text-red-300">{alvoNome}</strong>
            {alvoCla || alvoGeracao
              ? ` (${[alvoCla, alvoGeracao].filter(Boolean).join(' • ')})`
              : ''}{' '}
            descansam em silêncio eterno nas veias de{' '}
            <strong className="text-[#d4af37]">{diableristaNome}</strong>.
          </p>
        </div>

        <div className="relative z-10 bg-[#140a1a]/90 border border-purple-800/70 rounded-xs p-3.5 text-left space-y-2 text-xs text-[#ded6cb]">
          <div className="flex items-start gap-2">
            <Flame className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>
              <strong>Encerramento dos bônus temporários:</strong> os atributos, habilidades e disciplinas emprestados apenas por esta noite irão se dissipar agora.
            </span>
          </div>
          <div className="flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
            <span>
              <strong>Poder permanente preservado:</strong> tudo o que você já comprou definitivamente com XP continuará gravado em sua ficha para sempre.
            </span>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onCancelar}
            className="flex-1 py-2.5 px-3 bg-[#1a1014] hover:bg-[#2a171f] border border-[#522228] text-xs font-semibold text-[#ded6cb] rounded-xs cursor-pointer transition-colors"
          >
            Ainda não
          </button>
          <button
            type="button"
            onClick={onConfirmarEncerramento}
            className="flex-1 py-2.5 px-3 bg-gradient-to-r from-[#581c87] via-[#7e22ce] to-[#991b1b] hover:brightness-110 border border-purple-300 text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs cursor-pointer transition-all shadow-[0_0_18px_rgba(168,85,247,0.55)]"
          >
            Encerrar Noite
          </button>
        </div>
      </div>
    </div>
  );
};
