import React from 'react';
import { Flame, ShieldAlert, X } from 'lucide-react';
import { CaveiraOssosX } from './CaveiraOssosX';

interface ModalAvisoMorteEternaProps {
  alvoNome: string;
  alvoCla?: string;
  alvoGeracao?: string;
  diableristaNome: string;
  carregando?: boolean;
  onCancelar: () => void;
  onConfirmar: () => void;
}

export const ModalAvisoMorteEterna: React.FC<ModalAvisoMorteEternaProps> = ({
  alvoNome,
  alvoCla,
  alvoGeracao,
  diableristaNome,
  carregando = false,
  onCancelar,
  onConfirmar,
}) => {
  return (
    <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 smooth-overlay-enter">
      <div className="relative w-full max-w-md bg-gradient-to-b from-[#17060b] via-[#100509] to-[#080305] border-2 border-[#991b1b] rounded-sm p-6 text-center space-y-5 overflow-hidden diablerie-modal-enter diablerie-blood-pulse">
        {/* Marca d'água gigante no fundo */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.07] text-[#ef4444]">
          <CaveiraOssosX className="w-72 h-72" />
        </div>

        {/* Botão fechar */}
        <button
          type="button"
          disabled={carregando}
          onClick={onCancelar}
          className="absolute top-3 right-3 text-[#a89f91] hover:text-white p-1 cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Ícone principal flutuante */}
        <div className="relative z-10 flex justify-center pt-1">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#3b0712] via-[#581c87] to-[#7f1d1d] border-2 border-[#ef4444]/80 flex items-center justify-center text-[#fecaca] diablerie-skull-float">
            <CaveiraOssosX className="w-12 h-12" />
          </div>
        </div>

        {/* Título e Alvo */}
        <div className="relative z-10 space-y-1.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-xs bg-red-950/90 border border-red-700 text-[10px] font-gothic font-bold uppercase tracking-widest text-red-300">
            <Flame className="w-3 h-3 text-red-400" />
            Pacto de Sangue &amp; Alma
          </span>
          <h3 className="text-xl sm:text-2xl font-gothic font-black uppercase tracking-wider text-white drop-shadow-[0_2px_10px_rgba(239,68,68,0.6)]">
            {alvoNome}
          </h3>
          {(alvoCla || alvoGeracao) && (
            <p className="text-xs text-purple-300 font-serif">
              {alvoCla || 'Cainita'}{alvoGeracao ? ` • ${alvoGeracao}` : ''}
            </p>
          )}
        </div>

        {/* Mensagem exata solicitada em destaque */}
        <div className="relative z-10 bg-gradient-to-r from-[#2b0912] via-[#3a0d18] to-[#2b0912] border border-[#ef4444]/70 rounded-xs p-4 shadow-inner space-y-2">
          <p className="text-base sm:text-lg font-gothic font-black text-[#fca5a5] leading-snug tracking-wide">
            &ldquo;Ao fazer Diablerie neste cainita, ele sofrerá a morte eterna&rdquo;
          </p>
          <p className="text-[11px] text-[#ded6cb]/85 font-serif leading-relaxed">
            A ficha da vítima será encerrada para sempre na crônica em nome de{' '}
            <strong className="text-purple-300">{diableristaNome}</strong>, liberando os traços do alvo por esta noite e permitindo comprá-los com XP pela regra de Pontos Bônus.
          </p>
        </div>

        <div className="relative z-10 flex items-center justify-center gap-1.5 text-[10px] text-amber-300/90">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>Esta ação é irreversível para a ficha da vítima.</span>
        </div>

        {/* Botões */}
        <div className="relative z-10 flex items-center justify-center gap-3 pt-1">
          <button
            type="button"
            disabled={carregando}
            onClick={onCancelar}
            className="flex-1 py-2.5 px-3 bg-[#1a1014] hover:bg-[#2a171f] border border-[#522228] text-xs font-semibold text-[#ded6cb] rounded-xs cursor-pointer transition-colors"
          >
            Recuar
          </button>
          <button
            type="button"
            disabled={carregando}
            onClick={onConfirmar}
            className="flex-1 py-2.5 px-3 bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#6b21a8] hover:brightness-110 disabled:opacity-50 border border-[#f87171] text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs cursor-pointer transition-all shadow-[0_0_18px_rgba(239,68,68,0.55)]"
          >
            {carregando ? 'Consumindo...' : 'Consumir Alma'}
          </button>
        </div>
      </div>
    </div>
  );
};
