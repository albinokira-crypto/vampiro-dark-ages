import React, { useState, useEffect, useRef } from 'react';

interface InlineFieldProps {
  label?: string;
  value: string | number;
  onChange: (newValue: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  type?: 'text' | 'number';
  readonly?: boolean;
  className?: string;
  labelCls?: string;
  valueCls?: string;
  naoTruncarValor?: boolean;
  commitAoDigitar?: boolean;
}

export const InlineField: React.FC<InlineFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = '—',
  multiline = false,
  rows = 3,
  type = 'text',
  readonly = false,
  className = '',
  labelCls = '',
  valueCls = '',
  naoTruncarValor = false,
  commitAoDigitar = false,
}) => {
  const [editing, setEditing] = useState(false);
  const [tempValue, setTempValue] = useState(String(value ?? ''));
  const valorOriginalRef = useRef(String(value ?? ''));
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const autoResize = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(rows * 24, textareaRef.current.scrollHeight)}px`;
    }
  };

  useEffect(() => {
    if (editing && multiline && textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(rows * 24, textareaRef.current.scrollHeight)}px`;
    }
  }, [editing, multiline, rows, tempValue]);

  const handleBlur = () => {
    setEditing(false);
    if (tempValue !== String(value ?? '')) {
      onChange(tempValue);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!multiline && e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      const original = valorOriginalRef.current;
      setTempValue(original);
      setEditing(false);
      if (commitAoDigitar && original !== String(value ?? '')) {
        onChange(original);
      }
    }
  };

  const clsTexto = valueCls || 'py-1 px-1.5 text-xs sm:text-sm leading-relaxed';
  const clsReadonly = valueCls || 'py-0.5 text-xs sm:text-sm leading-relaxed';
  const clsInput = valueCls || 'px-1.5 py-0.5 text-xs sm:text-sm leading-relaxed';

  return (
    <div className={`relative flex flex-col ${className}`}>
      {label && (
        <span
          className={
            labelCls
              ? `font-gothic text-[#a89f91] ${labelCls}`
              : 'text-[9.5px] sm:text-[11px] font-gothic font-bold uppercase tracking-normal sm:tracking-wider text-[#a89f91] mb-0.5 truncate'
          }
        >
          {label}
        </span>
      )}

      {readonly ? (
        <div
          className={`${clsReadonly} font-medium text-[#ded6cb] border-b border-white/5 ${
            multiline ? 'whitespace-pre-wrap' : naoTruncarValor ? 'whitespace-nowrap' : 'truncate'
          }`}
        >
          {value || placeholder}
        </div>
      ) : editing ? (
        multiline ? (
          <textarea
            ref={textareaRef}
            autoFocus
            rows={rows}
            value={tempValue}
            onChange={(e) => {
              const novo = e.target.value;
              setTempValue(novo);
              autoResize();
              if (commitAoDigitar) onChange(novo);
            }}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="w-full bg-[#1b1719] text-[#ded6cb] text-xs sm:text-sm p-2.5 rounded-xs border border-[#8b0000] focus:outline-none focus:ring-1 focus:ring-[#8b0000] resize-y leading-relaxed transition-[height] duration-75"
          />
        ) : (
          <input
            autoFocus
            type={type}
            value={tempValue}
            onChange={(e) => {
              const novo = e.target.value;
              setTempValue(novo);
              if (commitAoDigitar) onChange(novo);
            }}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`w-full bg-[#1b1719] text-[#ded6cb] ${clsInput} rounded-xs border-b-2 border-[#8b0000] focus:outline-none focus:bg-[#241e21]`}
          />
        )
      ) : (
        <div
          onClick={() => {
            valorOriginalRef.current = String(value ?? '');
            setTempValue(valorOriginalRef.current);
            setEditing(true);
          }}
          title="Clique para editar este campo diretamente"
          className={`
            cursor-pointer ${clsTexto} rounded-xs border-b border-[#3b181b] hover:border-[#8b0000] hover:bg-white/5 transition-all
            ${value ? 'text-[#ded6cb] font-normal' : 'text-[#6e645c] italic'}
            ${multiline ? 'whitespace-pre-wrap min-h-[3rem]' : naoTruncarValor ? 'whitespace-nowrap' : 'truncate'}
          `}
        >
          {value || placeholder}
        </div>
      )}
    </div>
  );
};
