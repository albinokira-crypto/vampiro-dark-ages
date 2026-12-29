import React from 'react';

interface QuadradosStatusProps {
  total: number;
  gastos: number; // quantos estão marcados com 'X' (gastos)
  onChange?: (novosGastos: number) => void;
  readonly?: boolean;
  label?: string;
  limiteAtivo?: number; // Quando definido, exibe todos os quadrados (`total`), mas mantém apenas até `limiteAtivo` clicáveis/disponíveis
}

export const QuadradosStatus: React.FC<QuadradosStatusProps> = ({
  total,
  gastos,
  onChange,
  readonly = false,
  label,
  limiteAtivo,
}) => {
  const caixas = Array.from({ length: total }, (_, i) => i + 1);
  const tetoDisponivel = limiteAtivo !== undefined ? limiteAtivo : total;

  const handleClick = (idx: number) => {
    if (readonly || !onChange || idx > tetoDisponivel) return;
    // Se clicar numa caixa já gasta: se for a última, desmarca uma; senão marca até ela
    if (idx === gastos) {
      onChange(gastos - 1);
    } else {
      onChange(idx);
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <div className="flex justify-between items-center text-xs font-semibold text-[#a89f91]">
          <span>{label}</span>
          <span className="font-mono text-[11px] text-[#ef4444]">
            Disponível: {Math.max(0, tetoDisponivel - gastos)} / {tetoDisponivel}
          </span>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5 select-none">
        {caixas.map((n) => {
          const desabilitadoPorLimite = n > tetoDisponivel;
          const gasto = !desabilitadoPorLimite && n <= gastos;
          const desabilitado = readonly || desabilitadoPorLimite;
          return (
            <button
              key={n}
              type="button"
              disabled={desabilitado}
              onClick={() => handleClick(n)}
              title={
                desabilitadoPorLimite
                  ? `Ponto ${n}: Acima do nível permanente (${tetoDisponivel})`
                  : gasto
                    ? `Ponto ${n}: Gasto (clique para recuperar)`
                    : `Ponto ${n}: Disponível (clique para gastar)`
              }
              className={`
                w-4 h-4 sm:w-5 sm:h-5 vda-box rounded-xs border text-xs font-black flex items-center justify-center transition-all duration-150
                ${
                  desabilitadoPorLimite
                    ? 'border-[#2f272b] bg-[#100d0f] text-transparent opacity-45 cursor-not-allowed'
                    : gasto
                      ? 'vda-box-used border-[#991b1b] bg-[#3b0d10] text-[#ef4444]'
                      : 'vda-box-empty border-[#4a3f44] bg-[#161214] text-transparent hover:border-[#8b262d]'
                }
                ${desabilitado ? 'cursor-default' : 'cursor-pointer hover:scale-110 active:scale-95'}
              `}
            >
              {gasto ? '✕' : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
};
