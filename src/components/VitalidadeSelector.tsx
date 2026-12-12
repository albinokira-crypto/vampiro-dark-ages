import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { NivelVitalidade, TipoDanoVitalidade } from '../types';

interface VitalidadeSelectorProps {
  niveis: NivelVitalidade[];
  onChange?: (novosNiveis: NivelVitalidade[]) => void;
  readonly?: boolean;
  permiteGerenciarNiveis?: boolean;
  permiteRemoverQualquerNivel?: boolean;
}

const OPCOES_NIVEIS_VITALIDADE: { nome: string; penalidade: string; ordem: number }[] = [
  { nome: 'OK', penalidade: '0', ordem: 0 },
  { nome: 'Escoriado', penalidade: '0', ordem: 0 },
  { nome: 'Machucado', penalidade: '-1', ordem: 1 },
  { nome: 'Ferido', penalidade: '-1', ordem: 2 },
  { nome: 'Ferido Gravemente', penalidade: '-2', ordem: 3 },
  { nome: 'Espancado', penalidade: '-2', ordem: 4 },
  { nome: 'Ferimento (-3)', penalidade: '-3', ordem: 5 },
  { nome: 'Aleijado', penalidade: '-5', ordem: 6 },
  { nome: 'Incapacitado', penalidade: 'Incapaz', ordem: 7 },
  { nome: 'Dispersado', penalidade: 'Dispersado', ordem: 8 },
];

function obterOrdemNivel(nivel: NivelVitalidade): number {
  const nomeNorm = (nivel.nome || '').toLowerCase().trim();
  if (nomeNorm === 'ok' || nomeNorm.includes('escoriado')) return 0;
  if (nomeNorm.includes('machucado')) return 1;
  if (nomeNorm === 'ferido' || nomeNorm.startsWith('ferido ')) {
    if (nomeNorm.includes('gravemente')) return 3;
    return 2;
  }
  if (nomeNorm.includes('espancado')) return 4;
  if (nivel.penalidade === '-3' || nomeNorm.includes('-3')) return 5;
  if (nomeNorm.includes('aleijado') || nivel.penalidade === '-5') return 6;
  if (nomeNorm.includes('dispersado') || nivel.penalidade.toLowerCase() === 'dispersado') return 8;
  if (nomeNorm.includes('incapacitado') || nivel.penalidade.toLowerCase() === 'incapaz') return 7;
  if (nivel.penalidade === '0') return 0;
  if (nivel.penalidade === '-1') return 2;
  if (nivel.penalidade === '-2') return 4;
  return 7;
}

export const VitalidadeSelector: React.FC<VitalidadeSelectorProps> = ({
  niveis,
  onChange,
  readonly = false,
  permiteGerenciarNiveis = false,
  permiteRemoverQualquerNivel = false,
}) => {
  const [menuAdicionarAberto, setMenuAdicionarAberto] = useState(false);

  const proximoTipo = (atual: TipoDanoVitalidade): TipoDanoVitalidade => {
    switch (atual) {
      case 'nenhum':
        return 'contusao'; // /
      case 'contusao':
        return 'letal'; // X
      case 'letal':
        return 'agravado'; // *
      case 'agravado':
        return 'nenhum';
      default:
        return 'nenhum';
    }
  };

  const handleAlternarDano = (id: string) => {
    if (readonly || !onChange) return;
    const atualizados = niveis.map((n) => {
      if (n.id === id) {
        return { ...n, dano: proximoTipo(n.dano) };
      }
      return n;
    });
    onChange(atualizados);
  };

  const handleAdicionarNivel = (opcao: { nome: string; penalidade: string; ordem: number }) => {
    if (readonly || !onChange) return;
    const novoNivel: NivelVitalidade = {
      id: `vit_extra_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      nome: opcao.nome,
      penalidade: opcao.penalidade,
      dano: 'nenhum',
    };

    const copia = [...niveis];
    let indiceInsercao = copia.length;
    for (let i = 0; i < copia.length; i++) {
      if (obterOrdemNivel(copia[i]) > opcao.ordem) {
        indiceInsercao = i;
        break;
      }
    }
    copia.splice(indiceInsercao, 0, novoNivel);
    onChange(copia);
  };

  const handleRemoverNivel = (id: string) => {
    if (readonly || !onChange || niveis.length <= 1) return;
    onChange(niveis.filter((n) => n.id !== id));
  };

  const simboloDano = (dano: TipoDanoVitalidade) => {
    switch (dano) {
      case 'contusao':
        return '/';
      case 'letal':
        return 'X';
      case 'agravado':
        return '✱';
      default:
        return '';
    }
  };

  const corDano = (dano: TipoDanoVitalidade) => {
    switch (dano) {
      case 'contusao':
        return 'vda-vit-box vda-vit-contusao text-amber-500 border-amber-600 bg-amber-950/40';
      case 'letal':
        return 'vda-vit-box vda-vit-letal text-red-500 border-red-600 bg-red-950/40';
      case 'agravado':
        return 'vda-vit-box vda-vit-agravado text-purple-400 border-purple-500 bg-purple-950/60 font-black';
      default:
        return 'vda-vit-box vda-vit-empty text-transparent border-[#4a3f44] bg-[#161214]';
    }
  };

  // Calcula o pior status de penalidade atual
  const nivelAfetado = [...niveis].reverse().find((n) => n.dano !== 'nenhum');
  const penalidadeAtual = nivelAfetado ? nivelAfetado.penalidade : '0';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between border-b border-[#3b181b] pb-1 gap-2">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
            Nível de Vitalidade
          </span>
          {permiteGerenciarNiveis && !readonly && onChange && (
            <button
              type="button"
              onClick={() => setMenuAdicionarAberto((prev) => !prev)}
              title={menuAdicionarAberto ? 'Fechar opções de vitalidade' : 'Adicionar níveis de vitalidade'}
              className={`w-5 h-5 rounded-xs border flex items-center justify-center transition-colors cursor-pointer ${
                menuAdicionarAberto
                  ? 'bg-[#8b0000] text-white border-[#ef4444]'
                  : 'bg-[#241318] hover:bg-[#3b181b] text-[#d4af37] border-[#522228]'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
        <span className="text-[11px] font-mono text-red-400 shrink-0">
          Penalidade Atual: <strong className="text-white text-xs">{penalidadeAtual}</strong>
        </span>
      </div>

      {menuAdicionarAberto && permiteGerenciarNiveis && !readonly && (
        <div className="bg-[#180d12] border border-[#522228] rounded-xs p-2.5 space-y-2 animate-fadeIn">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
              Clique para adicionar quantos níveis quiser:
            </span>
            <button
              type="button"
              onClick={() => setMenuAdicionarAberto(false)}
              className="px-2 py-0.5 rounded-xs bg-[#26131a] hover:bg-[#3b181b] border border-[#522228] text-[10px] font-bold text-[#ded6cb] hover:text-white cursor-pointer flex items-center gap-1"
              title="Fechar seleção"
            >
              <X className="w-3 h-3" />
              <span>Fechar</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {OPCOES_NIVEIS_VITALIDADE.map((op) => (
              <button
                key={op.nome}
                type="button"
                onClick={() => handleAdicionarNivel(op)}
                className="px-2 py-1 text-[11px] rounded-xs bg-[#241318] hover:bg-[#8b0000] active:scale-95 border border-[#4a2228] hover:border-[#ef4444] text-[#ded6cb] hover:text-white transition-all cursor-pointer flex items-center gap-1"
              >
                <Plus className="w-3 h-3 text-[#d4af37]" />
                <span>{op.nome}</span>
                <span className="font-mono text-[10px] text-[#a89f91]">({op.penalidade})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-1">
        {niveis.map((n) => {
          const podeRemoverEsteNivel =
            permiteGerenciarNiveis &&
            !readonly &&
            onChange &&
            niveis.length > 1 &&
            (n.id.startsWith('vit_extra_') || permiteRemoverQualquerNivel);

          return (
            <div
              key={n.id}
              className="flex items-center justify-between py-0.5 px-2 rounded-xs hover:bg-white/5 transition-colors text-xs"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-[#ded6cb] font-medium truncate">{n.nome}</span>
                {n.id === '1_extra' && (
                  <span className="text-[9px] font-mono font-bold px-1 rounded bg-[#2a1318] text-[#d4af37] border border-[#4a2228] shrink-0">
                    Corpo Grande
                  </span>
                )}
                {n.id.startsWith('vit_extra_') && (
                  <span className="text-[9px] font-mono font-bold px-1 rounded bg-[#1b1526] text-purple-300 border border-purple-700/60 shrink-0">
                    Extra
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="w-20 text-right font-mono text-[11px] text-[#a89f91]">
                  {n.penalidade}
                </span>
                <button
                  type="button"
                  disabled={readonly}
                  onClick={() => handleAlternarDano(n.id)}
                  title={`Clique para alternar dano: ${n.dano} (Nenhum -> / Contusão -> X Letal -> ✱ Agravado)`}
                  className={`
                    w-5 h-5 rounded-xs border text-xs font-black flex items-center justify-center transition-all
                    ${corDano(n.dano)}
                    ${readonly ? 'cursor-default' : 'cursor-pointer hover:scale-115 active:scale-95'}
                  `}
                >
                  {simboloDano(n.dano)}
                </button>
                {podeRemoverEsteNivel && (
                  <button
                    type="button"
                    onClick={() => handleRemoverNivel(n.id)}
                    title={`Remover nível ${n.nome}`}
                    className="p-0.5 text-[#706456] hover:text-red-400 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[10px] text-muted pt-1 border-t border-white/5">
        <span>Legenda:</span>
        <div className="flex items-center gap-2">
          <span className="text-amber-400">/ Contusão</span>
          <span className="text-red-400">X Letal</span>
          <span className="text-purple-400">✱ Agravado</span>
        </div>
      </div>
    </div>
  );
};
