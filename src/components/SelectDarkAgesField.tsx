import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown } from 'lucide-react';

export interface OpcaoSelect {
  valor: string;
  label: string;
  grupo?: string;
  subtexto?: string;
}

interface SelectDarkAgesFieldProps {
  label: string;
  value: string;
  opcoes: (string | OpcaoSelect)[];
  onChange: (novoValor: string) => void;
  placeholder?: string;
  permitirPersonalizado?: boolean;
  readonly?: boolean;
  className?: string;
  badge?: string;
  dica?: string;
  ocultarBotaoDigitarTopo?: boolean;
  ocultarSeta?: boolean;
  semCaixa?: boolean;
  labelCls?: string;
  valueCls?: string;
  naoTruncarValor?: boolean;
}

export const SelectDarkAgesField: React.FC<SelectDarkAgesFieldProps> = ({
  label,
  value,
  opcoes,
  onChange,
  placeholder = 'Selecione...',
  permitirPersonalizado = true,
  readonly = false,
  className = '',
  badge,
  dica,
  ocultarBotaoDigitarTopo = false,
  ocultarSeta = false,
  semCaixa = false,
  labelCls = '',
  valueCls = '',
  naoTruncarValor = false,
}) => {
  // Normalizar opções
  const opcoesNormalizadas: OpcaoSelect[] = opcoes.map((op) => {
    if (typeof op === 'string') {
      return { valor: op, label: op };
    }
    return op;
  });

  const ehOpcaoConhecida = opcoesNormalizadas.some(
    (op) => op.valor.toLowerCase() === (value || '').toLowerCase()
  );

  const [modoCustom, setModoCustom] = useState<boolean>(
    !ehOpcaoConhecida && Boolean(value) && value.trim() !== ''
  );
  const customInputRef = useRef<HTMLInputElement>(null);
  const [customTexto, setCustomTexto] = useState<string>(
    !ehOpcaoConhecida ? value || '' : ''
  );

  useEffect(() => {
    const conhecida = opcoesNormalizadas.some(
      (op) => op.valor.toLowerCase() === (value || '').toLowerCase()
    );
    if (!conhecida && Boolean(value) && value.trim() !== '') {
      setModoCustom(true);
      setCustomTexto(value);
    }
  }, [value, opcoesNormalizadas]);

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === '__custom__') {
      setModoCustom(true);
      setCustomTexto(value || '');
      setTimeout(() => customInputRef.current?.focus(), 0);
    } else {
      setModoCustom(false);
      setCustomTexto('');
      onChange(val);
    }
  };

  const handleCustomBlur = () => {
    if (customTexto.trim() !== value) {
      onChange(customTexto.trim());
    }
  };

  const grupos = Array.from(
    new Set(opcoesNormalizadas.map((op) => op.grupo).filter(Boolean))
  ) as string[];

  const mostrarBotaoDigitarTopo = permitirPersonalizado && !readonly && !ocultarBotaoDigitarTopo;
  const clsLabel =
    labelCls ||
    'text-[9.5px] sm:text-[11px] font-bold uppercase tracking-normal sm:tracking-wider truncate';
  const clsValorCaixa =
    valueCls ||
    `text-[11px] sm:text-xs font-semibold pl-1.5 sm:pl-2.5 ${
      ocultarSeta ? 'pr-1.5 sm:pr-2.5' : 'pr-5 sm:pr-7'
    } py-1 sm:py-1.5 min-h-[28px] sm:min-h-[30px]`;
  const clsValorSemCaixa = valueCls || 'text-[11px] sm:text-sm px-0.5 py-0.5 sm:px-1 leading-tight sm:leading-relaxed';
  const clsDisplayFechado = semCaixa
    ? `w-full bg-transparent hover:bg-white/5 border-b border-[#3b181b] hover:border-[#8b0000] rounded-xs ${clsValorSemCaixa} flex items-center transition-colors pointer-events-none`
    : `w-full bg-[#1e1317] hover:bg-[#251419] border border-[#522228] ${clsValorCaixa} text-[#ded6cb] rounded-xs flex items-center transition-colors pointer-events-none truncate`;
  const clsReadonly = semCaixa
    ? `w-full bg-transparent border-b border-white/15 ${clsValorSemCaixa} text-[#ded6cb] font-medium`
    : `w-full bg-[#140e11] border border-[#2d1217] px-2 py-1 text-xs text-[#ded6cb] font-semibold rounded-xs`;

  return (
    <div className={`relative flex flex-col ${className}`}>
      {label &&
        (mostrarBotaoDigitarTopo || badge ? (
          <div className="flex items-center justify-between mb-0.5 gap-1">
            <span className={`font-gothic text-[#a89f91] ${clsLabel}`}>{label}</span>
            <div className="flex items-center gap-1 shrink-0">
              {mostrarBotaoDigitarTopo && (
                <button
                  type="button"
                  onClick={() => {
                    const prox = !modoCustom;
                    setModoCustom(prox);
                    if (prox) {
                      setCustomTexto(value || '');
                      setTimeout(() => customInputRef.current?.focus(), 0);
                    }
                  }}
                  title={
                    modoCustom
                      ? 'Voltar para lista de seleção'
                      : 'Digitar manualmente (outro livro ou personalizado)'
                  }
                  className="text-[8.5px] sm:text-[9.5px] font-sans text-[#d4af37] hover:text-white bg-[#2b1016] hover:bg-[#3d1620] border border-[#5a1e26] px-1 sm:px-1.5 py-0.2 rounded-xs transition-colors cursor-pointer flex items-center gap-0.5"
                >
                  <span>{modoCustom ? '📋 Lista' : '✍️ Digitar'}</span>
                </button>
              )}
              {badge && (
                <span className="text-[9px] font-sans text-[#d4af37] bg-[#2b1016] border border-[#5a1e26] px-1 rounded-xs">
                  {badge}
                </span>
              )}
            </div>
          </div>
        ) : (
          <span className={`font-gothic text-[#a89f91] ${labelCls ? clsLabel : `${clsLabel} mb-0.5`}`}>
            {label}
          </span>
        ))}

      {readonly ? (
        <div className={`${clsReadonly} ${naoTruncarValor ? 'whitespace-nowrap' : 'truncate'}`}>
          {value || placeholder}
        </div>
      ) : (
        <div className="space-y-1">
          {modoCustom ? (
            <div className={`flex items-center ${semCaixa ? 'gap-0.5' : 'gap-1.5'} animate-fadeIn`}>
              <input
                ref={customInputRef}
                type="text"
                value={customTexto}
                onChange={(e) => {
                  setCustomTexto(e.target.value);
                  onChange(e.target.value);
                }}
                onBlur={handleCustomBlur}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCustomBlur();
                }}
                placeholder={placeholder || 'Digite personalizado...'}
                className={
                  semCaixa
                    ? `w-full min-w-0 bg-[#1b1719] border-b border-[#d4af37] ${clsValorSemCaixa} text-[#ded6cb] focus:outline-hidden`
                    : 'w-full bg-[#1e1317] border border-[#d4af37]/60 focus:border-[#d4af37] text-[11px] sm:text-xs text-[#ded6cb] font-semibold px-2 py-1 rounded-xs focus:outline-hidden min-h-[28px] sm:min-h-[30px]'
                }
              />
              <button
                type="button"
                onClick={() => setModoCustom(false)}
                className={
                  semCaixa
                    ? 'px-1 py-0.5 text-[#d4af37] hover:text-white text-[10px] leading-tight cursor-pointer shrink-0'
                    : 'px-2 py-1 bg-[#251419] hover:bg-[#3d1620] border border-[#522228] text-[#d4af37] text-[10px] font-semibold rounded-xs cursor-pointer shrink-0 min-h-[28px] sm:min-h-[30px] flex items-center gap-1'
                }
                title="Voltar para a lista suspensa"
              >
                <span>{semCaixa ? '📋' : '📋 Lista'}</span>
              </button>
            </div>
          ) : (
            <div className="relative">
              {/* Caixa visual: mostra apenas o nome limpo (ex: Brujah) quando fechada */}
              <div className={clsDisplayFechado}>
                <span
                  className={`${naoTruncarValor ? 'whitespace-nowrap' : 'truncate'} w-full text-left ${
                    value ? 'text-[#ded6cb]' : 'text-[#706456]'
                  }`}
                >
                  {value || placeholder}
                </span>
              </div>

              {/* Select real invisível sobreposto para acionar as opções nativas completas */}
              <select
                value={value || ''}
                onChange={handleSelectChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              >
                <option value="" disabled className="bg-[#120a0e] text-[#706456]">
                  {placeholder}
                </option>

              {grupos.length > 0 ? (
                <>
                  {grupos.map((grupo) => (
                    <optgroup
                      key={grupo}
                      label={`─── ${grupo.toUpperCase()} ───`}
                      className="bg-[#181115] text-[#d4af37] font-gothic font-bold"
                    >
                      {opcoesNormalizadas
                        .filter((op) => op.grupo === grupo)
                        .map((op) => (
                          <option
                            key={op.valor}
                            value={op.valor}
                            className="bg-[#120a0e] text-[#ded6cb] font-sans font-normal py-1"
                          >
                            {op.label}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                  {/* Opções sem grupo */}
                  {opcoesNormalizadas
                    .filter((op) => !op.grupo)
                    .map((op) => (
                      <option
                        key={op.valor}
                        value={op.valor}
                        className="bg-[#120a0e] text-[#ded6cb] font-sans font-normal py-1"
                      >
                        {op.label}
                      </option>
                    ))}
                </>
              ) : (
                opcoesNormalizadas.map((op) => (
                  <option
                    key={op.valor}
                    value={op.valor}
                    className="bg-[#120a0e] text-[#ded6cb] font-sans font-normal py-1"
                  >
                    {op.label}
                  </option>
                ))
              )}

              {permitirPersonalizado && (
                <option
                  value="__custom__"
                  className="bg-[#241318] text-[#ef4444] font-bold py-1"
                >
                  ✍️ Outro (Digitar personalizado...)
                </option>
              )}
            </select>
            {!ocultarSeta && (
              <ChevronDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#d4af37] absolute right-1.5 sm:right-2 top-1/2 -translate-y-1/2 pointer-events-none shrink-0" />
            )}
          </div>
        )}

        {dica && <p className="text-[10px] text-[#8e8273] italic">{dica}</p>}
      </div>
    )}
  </div>
);
};
