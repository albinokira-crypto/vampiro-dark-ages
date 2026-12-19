import React, { useRef, useState } from 'react';
import {
  Building2,
  Camera,
  Castle,
  Church,
  Crown,
  HeartPulse,
  Home,
  Loader2,
  MapPin,
  Save,
  Shield,
  Skull,
  Store,
  Trash2,
  Trees,
  Users,
  Wine,
  X,
} from 'lucide-react';
import type {
  CategoriaEstruturaCronica,
  CenarioCronica,
  EstruturaCronica,
  NpcCronica,
  Personagem,
} from '../types';
import {
  CATEGORIAS_ESTRUTURA_LISTA,
  MAPA_CATEGORIAS_ESTRUTURA,
  STATUS_ESTRUTURA_INFO,
  STATUS_NPC_CRONICA_INFO,
  TIPOS_NPC_CRONICA_INFO,
  criarCenarioCronicaBase,
  criarEstruturaCronicaBase,
  criarNpcCronicaBase,
} from '../data/cronica1E';
import { comprimirImagem } from '../utils/imageCompressor';

const ICONES_CATEGORIA_ESTRUTURA: Record<
  CategoriaEstruturaCronica,
  React.FC<{ className?: string }>
> = {
  elisio: Crown,
  taverna: Wine,
  igreja: Church,
  hospital: HeartPulse,
  castelo: Castle,
  casa: Home,
  mercado: Store,
  quartel: Shield,
  cemiterio: Skull,
  ermos: Trees,
  outro: Building2,
};

/** Renderiza o ícone correspondente à categoria da estrutura. */
export const IconeEstruturaCronica: React.FC<{
  categoria: CategoriaEstruturaCronica;
  className?: string;
}> = ({ categoria, className = 'w-4 h-4' }) => {
  const Icone = ICONES_CATEGORIA_ESTRUTURA[categoria] || Building2;
  return <Icone className={className} />;
};

interface ModalCenarioProps {
  cenarioInicial: CenarioCronica | null;
  onSalvar: (cenario: CenarioCronica) => void;
  onFechar: () => void;
}

/** Modal de criação e edição de um Cenário da Crônica. */
export const ModalCenarioCronica: React.FC<ModalCenarioProps> = ({
  cenarioInicial,
  onSalvar,
  onFechar,
}) => {
  const [form, setForm] = useState<CenarioCronica>(() =>
    cenarioInicial ? { ...cenarioInicial } : criarCenarioCronicaBase({ nome: '' })
  );
  const [carregandoImg, setCarregandoImg] = useState(false);
  const inputImgRef = useRef<HTMLInputElement>(null);

  const handleUploadMapa = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCarregandoImg(true);
    try {
      const { base64 } = await comprimirImagem(file, 900, 600, 0.72);
      setForm((prev) => ({ ...prev, imagemMapa: base64 }));
    } catch {
      alert('Não foi possível processar a imagem selecionada.');
    } finally {
      setCarregandoImg(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) {
      alert('Informe o nome do cenário.');
      return;
    }
    onSalvar({
      ...form,
      nome: form.nome.trim(),
      epocaOuRegiao: (form.epocaOuRegiao || '').trim(),
      suseranoOuPrincipe: (form.suseranoOuPrincipe || '').trim(),
      resumoSituacao: (form.resumoSituacao || '').trim(),
      boatosAtuais: (form.boatosAtuais || '').trim(),
      notasGerais: (form.notasGerais || '').trim(),
      atualizadoEm: new Date().toISOString(),
    });
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[92vh] bg-[#120b0f] border border-[#d4af37]/70 rounded-sm shadow-2xl flex flex-col overflow-hidden text-[#ded6cb]"
      >
        <div className="bg-[#180e13] px-5 py-3.5 border-b border-[#3b181b] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#d4af37]" />
            <h3 className="text-base font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
              {cenarioInicial ? 'Editar Cenário da Crônica' : 'Novo Cenário da Crônica'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="text-[#8e8273] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Nome do Cenário *
            </label>
            <input
              type="text"
              required
              placeholder="Ex: Praga Noturna (1205), Feudo da Valáquia, Paris Medieval..."
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
              className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-white rounded-xs focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Ano / Época / Região
              </label>
              <input
                type="text"
                placeholder="Ex: Inverno de 1198 • Transilvânia"
                value={form.epocaOuRegiao || ''}
                onChange={(e) => setForm({ ...form, epocaOuRegiao: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Príncipe / Suserano / Governante
              </label>
              <input
                type="text"
                placeholder="Ex: Príncipe Vladislaus (Ventrue)"
                value={form.suseranoOuPrincipe || ''}
                onChange={(e) => setForm({ ...form, suseranoOuPrincipe: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Resumo e Clima do Cenário
            </label>
            <textarea
              rows={3}
              placeholder="Descreva a atmosfera, facções disputando domínio, conflitos noturnos..."
              value={form.resumoSituacao || ''}
              onChange={(e) => setForm({ ...form, resumoSituacao: e.target.value })}
              className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-white rounded-xs focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Boatos e Ganchos Atuais
              </label>
              <textarea
                rows={3}
                placeholder="Rumores nas tavernas, desaparecimentos, caçadores na cidade..."
                value={form.boatosAtuais || ''}
                onChange={(e) => setForm({ ...form, boatosAtuais: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Anotações Secretas do Mestre
              </label>
              <textarea
                rows={3}
                placeholder="Segredos da trama, planos dos anciões, traições..."
                value={form.notasGerais || ''}
                onChange={(e) => setForm({ ...form, notasGerais: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>
          </div>

          {/* Imagem / Mapa opcional */}
          <div className="bg-[#160d11] border border-[#2d1217] p-3 rounded-xs space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-semibold uppercase text-[#d4af37]">
                Mapa ou Ilustração do Cenário (Opcional)
              </span>
              <div className="flex items-center gap-2">
                {form.imagemMapa && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, imagemMapa: '' })}
                    className="px-2 py-1 text-[10px] bg-red-950/70 hover:bg-red-900 border border-red-800/80 text-red-200 rounded-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Remover
                  </button>
                )}
                <button
                  type="button"
                  disabled={carregandoImg}
                  onClick={() => inputImgRef.current?.click()}
                  className="px-2.5 py-1 text-[10px] bg-[#241318] hover:bg-[#381c23] border border-[#522228] text-[#d4af37] rounded-xs flex items-center gap-1 cursor-pointer"
                >
                  {carregandoImg ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Camera className="w-3 h-3" />
                  )}
                  <span>{form.imagemMapa ? 'Trocar Mapa' : 'Enviar Mapa / Arte'}</span>
                </button>
                <input
                  ref={inputImgRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadMapa}
                  className="hidden"
                />
              </div>
            </div>
            {form.imagemMapa && (
              <img
                src={form.imagemMapa}
                alt={form.nome || 'Mapa'}
                className="w-full max-h-44 object-cover rounded-xs border border-[#3b181b]"
              />
            )}
          </div>
        </div>

        <div className="bg-[#180e13] px-5 py-3 border-t border-[#3b181b] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onFechar}
            className="px-4 py-1.5 text-xs text-[#a89f91] hover:text-white bg-[#1a1114] border border-[#3b181b] rounded-xs cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-1.5 bg-[#8b0000] hover:bg-[#a30d12] text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Salvar Cenário</span>
          </button>
        </div>
      </form>
    </div>
  );
};

interface ModalEstruturaProps {
  estruturaInicial: EstruturaCronica | null;
  categoriaPreSelecionada?: CategoriaEstruturaCronica;
  onSalvar: (estrutura: EstruturaCronica) => void;
  onFechar: () => void;
}

/** Modal de criação e edição de um Edifício ou Estrutura dentro do Cenário. */
export const ModalEstruturaCronica: React.FC<ModalEstruturaProps> = ({
  estruturaInicial,
  categoriaPreSelecionada,
  onSalvar,
  onFechar,
}) => {
  const [form, setForm] = useState<EstruturaCronica>(() =>
    estruturaInicial
      ? { ...estruturaInicial }
      : criarEstruturaCronicaBase({ categoria: categoriaPreSelecionada || 'casa' })
  );
  const [carregandoImg, setCarregandoImg] = useState(false);
  const inputImgRef = useRef<HTMLInputElement>(null);

  const infoCat = MAPA_CATEGORIAS_ESTRUTURA[form.categoria] || MAPA_CATEGORIAS_ESTRUTURA.outro;

  const handleUploadImagem = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCarregandoImg(true);
    try {
      const { base64 } = await comprimirImagem(file, 640, 420, 0.7);
      setForm((prev) => ({ ...prev, imagem: base64 }));
    } catch {
      alert('Não foi possível processar a imagem selecionada.');
    } finally {
      setCarregandoImg(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) {
      alert('Informe o nome do edifício ou estrutura.');
      return;
    }
    onSalvar({
      ...form,
      nome: form.nome.trim(),
      categoriaCustom: (form.categoriaCustom || '').trim(),
      bairroOuRegiao: (form.bairroOuRegiao || '').trim(),
      controlador: (form.controlador || '').trim(),
      descricao: (form.descricao || '').trim(),
      segredosMestre: (form.segredosMestre || '').trim(),
      atualizadoEm: new Date().toISOString(),
    });
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[92vh] bg-[#120b0f] border border-[#d4af37]/70 rounded-sm shadow-2xl flex flex-col overflow-hidden text-[#ded6cb]"
      >
        <div className="bg-[#180e13] px-5 py-3.5 border-b border-[#3b181b] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <IconeEstruturaCronica categoria={form.categoria} className="w-5 h-5 text-[#d4af37]" />
            <h3 className="text-base font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
              {estruturaInicial ? 'Editar Edifício / Estrutura' : 'Novo Edifício / Estrutura'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="text-[#8e8273] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Nome da Estrutura / Local *
              </label>
              <input
                type="text"
                required
                placeholder={`Ex: ${infoCat.sugestaoNome}`}
                value={form.nome}
                onChange={(e) => setForm({ ...form, nome: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Tipo de Estrutura
              </label>
              <select
                value={form.categoria}
                onChange={(e) =>
                  setForm({
                    ...form,
                    categoria: e.target.value as CategoriaEstruturaCronica,
                  })
                }
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-2.5 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              >
                {CATEGORIAS_ESTRUTURA_LISTA.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {form.categoria === 'outro' && (
              <div className="sm:col-span-2">
                <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                  Nome do Tipo Personalizado
                </label>
                <input
                  type="text"
                  placeholder="Ex: Porto Fluvial, Moinho, Laboratório Alquímico..."
                  value={form.categoriaCustom || ''}
                  onChange={(e) => setForm({ ...form, categoriaCustom: e.target.value })}
                  className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Bairro / Localização
              </label>
              <input
                type="text"
                placeholder="Ex: Bairro Baixo, Praça Central..."
                value={form.bairroOuRegiao || ''}
                onChange={(e) => setForm({ ...form, bairroOuRegiao: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Quem Controla / Domínio
              </label>
              <input
                type="text"
                placeholder="Ex: Clã Toreador, Guilda dos Mercadores, Igreja..."
                value={form.controlador || ''}
                onChange={(e) => setForm({ ...form, controlador: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Estado Atual do Local
              </label>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(STATUS_ESTRUTURA_INFO).map(([chave, info]) => (
                  <button
                    key={chave}
                    type="button"
                    onClick={() =>
                      setForm({ ...form, status: chave as EstruturaCronica['status'] })
                    }
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-xs border cursor-pointer transition-all ${
                      form.status === chave
                        ? info.badgeClass + ' ring-1 ring-[#d4af37]'
                        : 'bg-[#181014] text-[#8e8273] border-[#3b181b] hover:text-white'
                    }`}
                  >
                    {info.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Descrição do Edifício / Ambiente
            </label>
            <textarea
              rows={3}
              placeholder="Aparência externa, movimento de mortais, arquitetura, iluminação..."
              value={form.descricao || ''}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-white rounded-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Segredos &amp; Detalhes Ocultos do Mestre
            </label>
            <textarea
              rows={3}
              placeholder="Passagens subterrâneas, armadilhas, guardas ocultos, Fé Verdadeira, pistas..."
              value={form.segredosMestre || ''}
              onChange={(e) => setForm({ ...form, segredosMestre: e.target.value })}
              className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-white rounded-xs focus:outline-none"
            />
          </div>

          <div className="bg-[#160d11] border border-[#2d1217] p-3 rounded-xs space-y-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[10px] font-semibold uppercase text-[#d4af37]">
                Imagem / Planta do Local (Opcional)
              </span>
              <div className="flex items-center gap-2">
                {form.imagem && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, imagem: '' })}
                    className="px-2 py-1 text-[10px] bg-red-950/70 hover:bg-red-900 border border-red-800/80 text-red-200 rounded-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" /> Remover
                  </button>
                )}
                <button
                  type="button"
                  disabled={carregandoImg}
                  onClick={() => inputImgRef.current?.click()}
                  className="px-2.5 py-1 text-[10px] bg-[#241318] hover:bg-[#381c23] border border-[#522228] text-[#d4af37] rounded-xs flex items-center gap-1 cursor-pointer"
                >
                  {carregandoImg ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Camera className="w-3 h-3" />
                  )}
                  <span>{form.imagem ? 'Trocar Imagem' : 'Enviar Imagem'}</span>
                </button>
                <input
                  ref={inputImgRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadImagem}
                  className="hidden"
                />
              </div>
            </div>
            {form.imagem && (
              <img
                src={form.imagem}
                alt={form.nome || 'Estrutura'}
                className="w-full max-h-40 object-cover rounded-xs border border-[#3b181b]"
              />
            )}
          </div>
        </div>

        <div className="bg-[#180e13] px-5 py-3 border-t border-[#3b181b] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onFechar}
            className="px-4 py-1.5 text-xs text-[#a89f91] hover:text-white bg-[#1a1114] border border-[#3b181b] rounded-xs cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-1.5 bg-[#8b0000] hover:bg-[#a30d12] text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Salvar Estrutura</span>
          </button>
        </div>
      </form>
    </div>
  );
};

interface ModalNpcProps {
  npcInicial: NpcCronica | null;
  estruturaPadraoId?: string;
  estruturas: EstruturaCronica[];
  personagensDisponiveis: Personagem[];
  onSalvar: (npc: NpcCronica) => void;
  onFechar: () => void;
}

/** Modal de criação e edição de um NPC dentro de um Cenário da Crônica. */
export const ModalNpcCronica: React.FC<ModalNpcProps> = ({
  npcInicial,
  estruturaPadraoId,
  estruturas,
  personagensDisponiveis,
  onSalvar,
  onFechar,
}) => {
  const [form, setForm] = useState<NpcCronica>(() =>
    npcInicial
      ? { ...npcInicial }
      : criarNpcCronicaBase({ estruturaId: estruturaPadraoId || '' })
  );
  const [carregandoFoto, setCarregandoFoto] = useState(false);
  const inputFotoRef = useRef<HTMLInputElement>(null);

  const npcsFichas = personagensDisponiveis.filter((p) => p.tipo === 'npc');
  const jogadoresFichas = personagensDisponiveis.filter((p) => p.tipo !== 'npc');

  const handleUploadFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCarregandoFoto(true);
    try {
      const { base64 } = await comprimirImagem(file, 360, 360, 0.72);
      setForm((prev) => ({ ...prev, foto: base64 }));
    } catch {
      alert('Não foi possível processar a foto selecionada.');
    } finally {
      setCarregandoFoto(false);
    }
  };

  const handleSelecionarFichaVinculada = (personagemId: string) => {
    const encontrado = personagensDisponiveis.find((p) => p.id === personagemId);
    if (!encontrado) {
      setForm((prev) => ({ ...prev, personagemId: '' }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      personagemId,
      nome: prev.nome.trim() ? prev.nome : encontrado.nome,
      claOuAfiliacao:
        (prev.claOuAfiliacao || '').trim() || encontrado.cla || prev.claOuAfiliacao,
      tituloOuFuncao:
        (prev.tituloOuFuncao || '').trim() || encontrado.conceito || prev.tituloOuFuncao,
      tipo: encontrado.tipo === 'npc' && !prev.nome.trim() ? 'cainita' : prev.tipo,
      foto: prev.foto || encontrado.foto || '',
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nome.trim()) {
      alert('Informe o nome do NPC.');
      return;
    }
    onSalvar({
      ...form,
      nome: form.nome.trim(),
      tituloOuFuncao: (form.tituloOuFuncao || '').trim(),
      claOuAfiliacao: (form.claOuAfiliacao || '').trim(),
      aparencia: (form.aparencia || '').trim(),
      personalidade: (form.personalidade || '').trim(),
      objetivoOuSegredo: (form.objetivoOuSegredo || '').trim(),
      anotacoesCombate: (form.anotacoesCombate || '').trim(),
      atualizadoEm: new Date().toISOString(),
    });
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl max-h-[92vh] bg-[#120b0f] border border-[#d4af37]/70 rounded-sm shadow-2xl flex flex-col overflow-hidden text-[#ded6cb]"
      >
        <div className="bg-[#180e13] px-5 py-3.5 border-b border-[#3b181b] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#ef4444]" />
            <h3 className="text-base font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
              {npcInicial ? 'Editar NPC do Cenário' : 'Novo NPC do Cenário'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="text-[#8e8273] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Vincular ficha completa opcional */}
          {personagensDisponiveis.length > 0 && (
            <div className="bg-[#180f14] border border-[#3b181b] rounded-xs p-3 space-y-1.5">
              <label className="block text-[10px] text-[#d4af37] font-semibold uppercase">
                Vincular a uma Ficha Completa Existente (Opcional)
              </label>
              <select
                value={form.personagemId || ''}
                onChange={(e) => handleSelecionarFichaVinculada(e.target.value)}
                className="w-full bg-[#120a0e] border border-[#3b181b] focus:border-[#d4af37] px-2.5 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              >
                <option value="">-- NPC Rápido sem ficha vinculada --</option>
                {npcsFichas.length > 0 && (
                  <optgroup label="Fichas de NPCs do Mestre">
                    {npcsFichas.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} ({p.cla || 'Cainita'} • {p.geracao})
                      </option>
                    ))}
                  </optgroup>
                )}
                {jogadoresFichas.length > 0 && (
                  <optgroup label="Personagens dos Jogadores">
                    {jogadoresFichas.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nome} ({p.cla || 'Cainita'} • {p.geracao})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          )}

          {/* Foto + Campos principais */}
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="flex flex-col items-center gap-1.5 shrink-0 self-center sm:self-start">
              <div className="w-20 h-20 rounded-sm bg-[#1b1015] border border-[#4a2228] overflow-hidden flex items-center justify-center">
                {form.foto ? (
                  <img
                    src={form.foto}
                    alt={form.nome || 'NPC'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Users className="w-8 h-8 text-[#522228]" />
                )}
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={carregandoFoto}
                  onClick={() => inputFotoRef.current?.click()}
                  className="px-2 py-0.5 text-[10px] bg-[#241318] hover:bg-[#341a22] border border-[#522228] text-[#d4af37] rounded-xs cursor-pointer flex items-center gap-1"
                >
                  {carregandoFoto ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Camera className="w-3 h-3" />
                  )}
                  <span>Foto</span>
                </button>
                {form.foto && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, foto: '' })}
                    className="p-1 text-[10px] bg-red-950/70 border border-red-800/70 text-red-300 rounded-xs cursor-pointer"
                    title="Remover foto"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
              <input
                ref={inputFotoRef}
                type="file"
                accept="image/*"
                onChange={handleUploadFoto}
                className="hidden"
              />
            </div>

            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                  Nome do NPC *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Irmão Anselmo, Greta da Taverna..."
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                  Função / Título
                </label>
                <input
                  type="text"
                  placeholder="Ex: Taverneiro, Cirurgião-Barbeiro, Algoz..."
                  value={form.tituloOuFuncao || ''}
                  onChange={(e) => setForm({ ...form, tituloOuFuncao: e.target.value })}
                  className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                  Natureza / Tipo
                </label>
                <select
                  value={form.tipo}
                  onChange={(e) =>
                    setForm({ ...form, tipo: e.target.value as NpcCronica['tipo'] })
                  }
                  className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-2.5 py-1.5 text-xs text-white rounded-xs focus:outline-none"
                >
                  {Object.entries(TIPOS_NPC_CRONICA_INFO).map(([k, info]) => (
                    <option key={k} value={k}>
                      {info.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                  Clã / Guilda / Afiliação
                </label>
                <input
                  type="text"
                  placeholder="Ex: Nosferatu, Ordem Teutônica, Camponês..."
                  value={form.claOuAfiliacao || ''}
                  onChange={(e) => setForm({ ...form, claOuAfiliacao: e.target.value })}
                  className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                  Edifício / Estrutura onde se encontra
                </label>
                <select
                  value={form.estruturaId || ''}
                  onChange={(e) => setForm({ ...form, estruturaId: e.target.value })}
                  className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-2.5 py-1.5 text-xs text-white rounded-xs focus:outline-none"
                >
                  <option value="">Sem local fixo (Itinerante no cenário)</option>
                  {estruturas.map((est) => (
                    <option key={est.id} value={est.id}>
                      {est.nome} ({MAPA_CATEGORIAS_ESTRUTURA[est.categoria]?.label || 'Local'})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Status Atual
            </label>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(STATUS_NPC_CRONICA_INFO).map(([k, info]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setForm({ ...form, status: k as NpcCronica['status'] })}
                  className={`px-2.5 py-1 text-[11px] font-bold rounded-xs border cursor-pointer transition-all ${
                    form.status === k
                      ? info.badgeClass + ' ring-1 ring-[#d4af37]'
                      : 'bg-[#181014] text-[#8e8273] border-[#3b181b] hover:text-white'
                  }`}
                >
                  {info.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Aparência / Traços Marcantes
              </label>
              <textarea
                rows={2}
                placeholder="Cicatriz no rosto, hábito monástico, voz grave..."
                value={form.aparencia || ''}
                onChange={(e) => setForm({ ...form, aparencia: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
                Personalidade / Comportamento
              </label>
              <textarea
                rows={2}
                placeholder="Desconfiado, ambicioso, devoto, bajulador..."
                value={form.personalidade || ''}
                onChange={(e) => setForm({ ...form, personalidade: e.target.value })}
                className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Objetivo, Segredo ou Gancho de Cena (Mestre)
            </label>
            <textarea
              rows={2}
              placeholder="O que este NPC sabe, esconde ou deseja dos personagens..."
              value={form.objetivoOuSegredo || ''}
              onChange={(e) => setForm({ ...form, objetivoOuSegredo: e.target.value })}
              className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[10px] text-[#a89f91] mb-1 font-semibold uppercase">
              Paradas Rápidas / Notas de Combate (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ex: For 3, Briga 5d10, Espada 7d10, Absorção 4d10, FV 6"
              value={form.anotacoesCombate || ''}
              onChange={(e) => setForm({ ...form, anotacoesCombate: e.target.value })}
              className="w-full bg-[#180f14] border border-[#3b181b] focus:border-[#d4af37] px-3 py-1.5 text-xs text-white rounded-xs focus:outline-none"
            />
          </div>
        </div>

        <div className="bg-[#180e13] px-5 py-3 border-t border-[#3b181b] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onFechar}
            className="px-4 py-1.5 text-xs text-[#a89f91] hover:text-white bg-[#1a1114] border border-[#3b181b] rounded-xs cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="px-5 py-1.5 bg-[#8b0000] hover:bg-[#a30d12] text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs flex items-center gap-1.5 cursor-pointer shadow-md"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Salvar NPC</span>
          </button>
        </div>
      </form>
    </div>
  );
};
