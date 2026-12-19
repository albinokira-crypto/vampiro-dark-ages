import React, { useState } from 'react';
import { Pencil, RotateCcw, Save, X } from 'lucide-react';
import type { OverrideTestePoderDisciplina } from '../types';
import type { TesteDisciplinaPoder } from '../data/testesDisciplinas1E';

export interface AlvoEdicaoPoderDisciplina {
  disciplinaId: string;
  disciplinaNome: string;
  poder: TesteDisciplinaPoder;
}

interface ModalEditarTestePoderProps {
  alvo: AlvoEdicaoPoderDisciplina;
  temOverride: boolean;
  onSalvar: (dados: OverrideTestePoderDisciplina) => Promise<void> | void;
  onRestaurarPadrao?: () => Promise<void> | void;
  onFechar: () => void;
}

export const ModalEditarTestePoder: React.FC<ModalEditarTestePoderProps> = ({
  alvo,
  temOverride,
  onSalvar,
  onRestaurarPadrao,
  onFechar,
}) => {
  const nomePoderOriginal = alvo.poder.nomePoderBase || alvo.poder.nomePoder;
  const [nomePoder, setNomePoder] = useState(alvo.poder.nomePoder);
  const [paradaDados, setParadaDados] = useState(alvo.poder.paradaDados);
  const [dificuldade, setDificuldade] = useState(alvo.poder.dificuldade);
  const [custo, setCusto] = useState(alvo.poder.custo || 'Nenhum');
  const [duracao, setDuracao] = useState(alvo.poder.duracao || '');
  const [efeito, setEfeito] = useState(alvo.poder.efeito || '');
  const [salvando, setSalvando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nomePoder.trim() || !paradaDados.trim()) {
      alert('Informe o nome do poder e o teste (parada de dados).');
      return;
    }
    setSalvando(true);
    try {
      await onSalvar({
        disciplinaId: alvo.disciplinaId,
        nivel: alvo.poder.nivel,
        nomePoderOriginal,
        nomePoder: nomePoder.trim(),
        paradaDados: paradaDados.trim(),
        dificuldade: dificuldade.trim() || '6',
        custo: custo.trim() || 'Nenhum',
        duracao: duracao.trim() || 'Instantânea',
        efeito: efeito.trim(),
        variacao: alvo.poder.variacao,
        livroFonte: alvo.poder.livroFonte,
      });
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl max-h-[92vh] bg-[#120b0f] border border-[#d4af37]/80 rounded-sm shadow-2xl flex flex-col overflow-hidden text-[#ded6cb]"
      >
        {/* Cabeçalho */}
        <div className="bg-[#180e13] px-5 py-3.5 border-b border-[#3b181b] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Pencil className="w-4 h-4 text-[#d4af37] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-gothic font-bold uppercase tracking-wider text-[#d4af37] truncate">
                Editar Teste de Disciplina
              </h3>
              <p className="text-[11px] text-[#a89f91] truncate">
                {alvo.disciplinaNome} • Nível {alvo.poder.nivel}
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

        {/* Formulário */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3.5">
          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Nome do Poder *
            </label>
            <input
              type="text"
              required
              value={nomePoder}
              onChange={(e) => setNomePoder(e.target.value)}
              className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Teste / Parada de Dados *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Percepção + Empatia"
                value={paradaDados}
                onChange={(e) => setParadaDados(e.target.value)}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Dificuldade
              </label>
              <input
                type="text"
                placeholder="Ex: 6 ou Força de Vontade do alvo"
                value={dificuldade}
                onChange={(e) => setDificuldade(e.target.value)}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Custo
              </label>
              <input
                type="text"
                placeholder="Ex: Nenhum ou 1 Ponto de Sangue"
                value={custo}
                onChange={(e) => setCusto(e.target.value)}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Duração
              </label>
              <input
                type="text"
                placeholder="Ex: Uma cena"
                value={duracao}
                onChange={(e) => setDuracao(e.target.value)}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Efeito / Descrição Mecânica
            </label>
            <textarea
              rows={4}
              value={efeito}
              onChange={(e) => setEfeito(e.target.value)}
              className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-white rounded-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Rodapé */}
        <div className="bg-[#180e13] px-5 py-3 border-t border-[#3b181b] flex items-center justify-between gap-2 flex-wrap">
          {temOverride && onRestaurarPadrao ? (
            <button
              type="button"
              disabled={salvando}
              onClick={async () => {
                setSalvando(true);
                try {
                  await onRestaurarPadrao();
                } finally {
                  setSalvando(false);
                }
              }}
              className="px-3 py-1.5 text-xs text-amber-300 hover:text-white bg-[#1e140e] hover:bg-[#2c1c12] border border-amber-700/70 rounded-xs flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar Padrão</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onFechar}
              className="px-4 py-1.5 text-xs text-[#a89f91] hover:text-white bg-[#1a1114] border border-[#3b181b] rounded-xs cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={salvando}
              className="px-4 py-1.5 bg-[#8b0000] hover:bg-[#a30d12] text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{salvando ? 'Salvando...' : 'Salvar Teste'}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
