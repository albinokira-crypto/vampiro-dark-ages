import React, { useState, useEffect } from 'react';
import type { Personagem, User, ConfiguracaoMesa, AtalhoParadaDado } from '../types';
import { storageService } from '../services/storage';
import {
  Skull,
  Trash2,
  ExternalLink,
  RefreshCw,
  SlidersHorizontal,
  Castle,
  ScrollText,
  Wand2,
  BookOpen,
  Award,
  Users,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { CaveiraOssosX } from './CaveiraOssosX';
import { PainelAuditoriaMestre } from './PainelAuditoriaMestre';
import { PainelJogadoresMestre } from './PainelJogadoresMestre';
import { PainelElisio } from './PainelElisio';
import { PainelTestes } from './PainelTestes';
import { PainelLivros } from './PainelLivros';
import { PainelBestiario } from './PainelBestiario';
import { PainelCronica } from './PainelCronica';
import { SmoothReveal } from './SmoothReveal';
import { ModalConfigAtalhosPersonagem } from './ModalConfigAtalhosPersonagem';
import { ModalGeradorNpc } from './ModalGeradorNpc';
import { ModalXpSessaoGeral } from './ModalXpSessaoGeral';
import { ModalJogadoresSessao } from './ModalJogadoresSessao';
import trofeuCaveiraDiablerie from '../assets/trofeu-caveira-diablerie.jpg';
import carimboAltoRelevoVda from '../assets/carimbo-alto-relevo-vda.png';
import {
  calcularDetalhesAtalho,
  ATALHOS_CARD_PADRAO,
  getIconeAtalho,
  podeExibirAtalho,
  descreverFormulaAtalho,
} from '../data/atalhosCard';
import { temAlmaManchadaDiablerieVisivel } from '../data/diablerie';

interface DashboardProps {
  usuarioAtual: User;
  onAbrirFicha: (personagemId: string) => void;
  onCriarNovo: (tipo: 'jogador' | 'npc') => void;
  onAbrirConfigMestre?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  usuarioAtual,
  onAbrirFicha,
  onCriarNovo,
}) => {
  const [busca, setBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'meus' | 'jogadores' | 'npcs'>(() =>
    usuarioAtual.role === 'mestre' ? 'npcs' : 'meus'
  );
  const [abaMestre, setAbaMestre] = useState<'fichas' | 'auditoria' | 'jogadores'>('fichas');
  const [abaPrincipal, setAbaPrincipal] = useState<'fichas' | 'elisio' | 'testes' | 'livros' | 'tabela_xp' | 'bestiario' | 'cronica'>('fichas');
  const [sincronizando, setSincronizando] = useState(false);
  const [personagens, setPersonagens] = useState<Personagem[]>(() =>
    storageService.getPersonagensDoUsuario(usuarioAtual)
  );
  const [config, setConfig] = useState<ConfiguracaoMesa>(() =>
    storageService.getConfiguracaoMesa()
  );
  const [personagemConfigurandoAtalhos, setPersonagemConfigurandoAtalhos] = useState<Personagem | null>(null);
  const [modalGeradorNpcAberto, setModalGeradorNpcAberto] = useState(false);
  const [modalXpGeralAberto, setModalXpGeralAberto] = useState(false);
  const [modalJogadoresSessaoAberto, setModalJogadoresSessaoAberto] = useState(false);

  const handleSalvarAtalhosPersonagem = async (novosAtalhos: AtalhoParadaDado[] | undefined) => {
    if (!personagemConfigurandoAtalhos) return;
    const atualizado: Personagem = {
      ...personagemConfigurandoAtalhos,
      atalhosCard: novosAtalhos,
    };
    await storageService.salvarPersonagem(atualizado);
    setPersonagens((prev) =>
      prev.map((item) => (item.id === atualizado.id ? atualizado : item))
    );
    setPersonagemConfigurandoAtalhos(null);
  };

  const sincronizar = async (silencioso = false) => {
    if (!silencioso) setSincronizando(true);
    try {
      const remotos = await storageService.sincronizarPersonagensRemotos(usuarioAtual);
      setPersonagens(remotos);
      const confRemota = await storageService.carregarConfiguracaoMesaRemota();
      setConfig(confRemota);
    } finally {
      if (!silencioso) setSincronizando(false);
    }
  };

  useEffect(() => {
    setPersonagens(storageService.getPersonagensDoUsuario(usuarioAtual));
    setAbaMestre('fichas');
    setFiltroTipo(usuarioAtual.role === 'mestre' ? 'npcs' : 'meus');
    setAbaPrincipal((prev) => {
      if (usuarioAtual.role === 'jogador' && (prev === 'bestiario' || prev === 'cronica')) {
        return 'fichas';
      }
      if (usuarioAtual.role === 'mestre' && prev === 'tabela_xp') {
        return 'fichas';
      }
      return prev;
    });
  }, [usuarioAtual.role]);

  useEffect(() => {
    sincronizar();

    const intervalo = setInterval(() => sincronizar(true), 15000);
    const onFocus = () => sincronizar(true);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') sincronizar(true);
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      clearInterval(intervalo);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [usuarioAtual.id, usuarioAtual.role]);

  useEffect(() => {
    const onBackEvent = (e: Event) => {
      if (abaMestre !== 'fichas') {
        e.preventDefault();
        setAbaMestre('fichas');
        return;
      }
      if (abaPrincipal !== 'fichas') {
        e.preventDefault();
        setAbaPrincipal('fichas');
      }
    };
    window.addEventListener('vampiro-dashboard-back', onBackEvent);
    return () => window.removeEventListener('vampiro-dashboard-back', onBackEvent);
  }, [abaMestre, abaPrincipal]);

  const handleExcluir = async (e: React.MouseEvent, id: string, nome: string) => {
    e.stopPropagation();
    if (confirm(`Tem certeza que deseja destruir a ficha de "${nome}" nas chamas da Inquisição?`)) {
      await storageService.excluirPersonagem(id);
      setPersonagens((prev) => prev.filter((p) => p.id !== id));
    }
  };

  // Contagens para as abas
  const countMeus = personagens.filter((p) => {
    if (usuarioAtual.role === 'mestre') {
      return p.usuarioId === usuarioAtual.id && p.tipo === 'jogador';
    }
    return p.usuarioId === usuarioAtual.id;
  }).length;

  const countJogadores = personagens.filter(
    (p) => p.tipo === 'jogador' && p.usuarioId !== usuarioAtual.id
  ).length;

  const countNpcs = personagens.filter((p) => p.tipo === 'npc').length;

  const idsJogadoresValidos = new Set(
    personagens.filter((p) => p.tipo === 'jogador' && !p.morteFinalDiablerie).map((p) => p.id)
  );
  const countPresentesSessao = (config.personagensSessaoIds || []).filter((id) =>
    idsJogadoresValidos.has(id)
  ).length;

  const buscaAtivaMestre = usuarioAtual.role === 'mestre' && busca.trim().length > 0;

  const filtrados = personagens
    .filter((p) => {
      // Regra de Sigilo Absoluto: Jogador NUNCA vê fichas ou NPCs criados pelo Mestre
      if (usuarioAtual.role === 'jogador') {
        if (p.tipo === 'npc') {
          return false;
        }
      }
      return true;
    })
    .filter((p) => {
      // No perfil do Mestre, quando houver busca ativa, ignora a aba selecionada e busca em tudo
      if (buscaAtivaMestre) {
        return true;
      }
      if (filtroTipo === 'meus') {
        if (usuarioAtual.role === 'mestre') {
          return p.usuarioId === usuarioAtual.id && p.tipo === 'jogador';
        }
        return p.usuarioId === usuarioAtual.id;
      }
      if (filtroTipo === 'jogadores') {
        return p.tipo === 'jogador' && p.usuarioId !== usuarioAtual.id;
      }
      if (filtroTipo === 'npcs') {
        return p.tipo === 'npc';
      }
      return true;
    })
    .filter((p) => {
      const termo = busca.trim().toLowerCase();
      if (!termo) return true;
      return (
        (p.nome || '').toLowerCase().includes(termo) ||
        (p.cla || '').toLowerCase().includes(termo) ||
        (p.geracao || '').toLowerCase().includes(termo) ||
        (p.jogador || '').toLowerCase().includes(termo) ||
        (p.usuarioNome || '').toLowerCase().includes(termo)
      );
    });

  // Função auxiliar para calcular penalidade de vitalidade
  const getStatusVitalidade = (p: Personagem) => {
    const feridos = p.vitalidade.filter((v) => v.dano !== 'nenhum');
    if (feridos.length === 0)
      return { texto: 'Intacto', cor: 'text-green-400 bg-green-950/40 border-green-800' };
    const pior = feridos[feridos.length - 1];
    return {
      texto: `${pior.nome} (${pior.penalidade})`,
      cor:
        pior.penalidade === 'Incapaz'
          ? 'text-red-400 bg-red-950/80 border-red-700 animate-pulse'
          : 'text-amber-400 bg-amber-950/40 border-amber-800',
    };
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-6 sm:py-8 space-y-6">
      {/* Cabeçalho do Dashboard */}
      {usuarioAtual.role === 'mestre' ? (
        <div className="space-y-3 border-b border-[#3b181b] pb-4">
          {/* Linha superior: 5 botões sem ícones acima do título */}
          <div className="grid grid-cols-[minmax(0,0.86fr)_minmax(0,0.9fr)_minmax(0,1.24fr)_minmax(0,0.92fr)_minmax(0,1.08fr)] sm:flex sm:flex-nowrap gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'elisio' ? 'fichas' : 'elisio')}
              className={`sm:flex-1 min-w-0 px-1 sm:px-3 py-2 text-[10px] sm:text-xs font-gothic font-bold uppercase tracking-tight sm:tracking-wider rounded-xs transition-all cursor-pointer shadow-sm touch-manipulation border whitespace-nowrap overflow-hidden text-center ${
                abaPrincipal === 'elisio'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_12px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Acessar História e Hierarquia do Elísio"
            >
              Elísio
            </button>

            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'livros' ? 'fichas' : 'livros')}
              className={`sm:flex-1 min-w-0 px-1 sm:px-3 py-2 text-[10px] sm:text-xs font-gothic font-bold uppercase tracking-tight sm:tracking-wider rounded-xs transition-all cursor-pointer shadow-sm touch-manipulation border whitespace-nowrap overflow-hidden text-center ${
                abaPrincipal === 'livros'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_12px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Biblioteca: Obras Canônicas e E-Books (Idade das Trevas, A Máscara, Camarilla e Livro de Nod)"
            >
              Livros
            </button>

            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'bestiario' ? 'fichas' : 'bestiario')}
              className={`sm:flex-1 min-w-0 px-1 sm:px-3 py-2 text-[9px] sm:text-xs font-gothic font-bold uppercase tracking-tight sm:tracking-wider rounded-xs transition-all cursor-pointer shadow-sm touch-manipulation border whitespace-nowrap overflow-hidden text-center ${
                abaPrincipal === 'bestiario'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_12px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Bestiário Exclusivo do Mestre (Desafios e Antagonistas da 1ª Edição)"
            >
              Bestiário
            </button>

            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'testes' ? 'fichas' : 'testes')}
              className={`sm:flex-1 min-w-0 px-1 sm:px-3 py-2 text-[10px] sm:text-xs font-gothic font-bold uppercase tracking-tight sm:tracking-wider rounded-xs transition-all cursor-pointer shadow-sm touch-manipulation border whitespace-nowrap overflow-hidden text-center ${
                abaPrincipal === 'testes'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_12px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Consultar Tabelas de Testes, Combate, Frenesi e Sistemas"
            >
              Testes
            </button>

            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'cronica' ? 'fichas' : 'cronica')}
              className={`sm:flex-1 min-w-0 px-1 sm:px-3 py-2 text-[10px] sm:text-xs font-gothic font-bold uppercase tracking-tight sm:tracking-wider rounded-xs transition-all cursor-pointer shadow-sm touch-manipulation border whitespace-nowrap overflow-hidden text-center ${
                abaPrincipal === 'cronica'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_12px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Crônica Exclusiva do Mestre (Cenários, Edifícios e NPCs)"
            >
              Crônica
            </button>
          </div>

          {/* Linha do título + ações principais (Gerar NPC, Sessão, Distribuir XP na mesma linha) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-gothic font-black text-[#d4af37] tracking-wider">
                Crônicas do Mestre
              </h2>
              <button
                type="button"
                onClick={() => sincronizar(false)}
                disabled={sincronizando}
                title="Sincronizar com Cloudflare D1"
                className="p-1.5 bg-[#181115] hover:bg-[#251419] border border-[#3b181b] text-[#d4af37] rounded-xs cursor-pointer transition-transform active:rotate-180"
              >
                <RefreshCw className={`w-4 h-4 ${sincronizando ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 sm:flex sm:flex-nowrap sm:items-center sm:gap-2">
              <button
                type="button"
                onClick={() => setModalGeradorNpcAberto(true)}
                className="justify-center px-1.5 sm:px-3 py-2 text-[10px] sm:text-xs font-gothic font-bold uppercase tracking-tight sm:tracking-wider rounded-xs border border-purple-700 bg-purple-950/90 hover:bg-purple-900 text-purple-100 transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(168,85,247,0.35)] touch-manipulation whitespace-nowrap"
                title="Gerar NPC completo automaticamente por Geração, Clã e Arquétipo (Exclusivo Mestre)"
              >
                <Wand2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#d4af37] shrink-0" />
                <span>Gerar NPC</span>
              </button>

              <button
                type="button"
                onClick={() => setModalJogadoresSessaoAberto(true)}
                className="justify-center px-1.5 sm:px-3 py-2 text-[10px] sm:text-xs font-gothic font-bold uppercase tracking-tight sm:tracking-wider rounded-xs border border-amber-700 bg-[#27180d] hover:bg-[#3d2514] text-amber-200 transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(212,175,55,0.25)] touch-manipulation whitespace-nowrap"
                title="Marcar jogadores e personagens presentes na sessão/missão"
              >
                <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#d4af37] shrink-0" />
                <span>Sessão</span>
                {countPresentesSessao > 0 && (
                  <span className="px-1.5 py-0.2 bg-[#d4af37] text-black rounded-full text-[9px] sm:text-[10px] font-mono font-black shrink-0">
                    {countPresentesSessao}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setModalXpGeralAberto(true)}
                className="justify-center px-1.5 sm:px-3 py-2 text-[10px] sm:text-xs font-gothic font-bold uppercase tracking-tight sm:tracking-wider rounded-xs border border-emerald-800 bg-emerald-950/90 hover:bg-emerald-900 text-emerald-100 transition-all flex items-center gap-1 sm:gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(16,185,129,0.35)] touch-manipulation whitespace-nowrap"
                title="Distribuir XP da Sessão e/ou XP da Missão para os jogadores marcados"
              >
                <Award className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-300 shrink-0" />
                <span>Distribuir XP</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#3b181b] pb-5">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl sm:text-3xl font-gothic font-black text-[#d4af37] tracking-wider">
                Meus Personagens
              </h2>
              <button
                type="button"
                onClick={() => sincronizar(false)}
                disabled={sincronizando}
                title="Sincronizar com Cloudflare D1"
                className="p-1.5 bg-[#181115] hover:bg-[#251419] border border-[#3b181b] text-[#d4af37] rounded-xs cursor-pointer transition-transform active:rotate-180"
              >
                <RefreshCw className={`w-4 h-4 ${sincronizando ? 'animate-spin' : ''}`} />
              </button>
            </div>
            <p className="text-xs sm:text-sm text-[#a89f91] mt-1 font-serif">
              Gerenciando as linhagens pertencentes a {usuarioAtual.nome}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onCriarNovo('jogador')}
              className="px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs bg-[#8b0000] hover:bg-[#a30d12] text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.4)] touch-manipulation"
            >
              <Skull className="w-4 h-4" />
              <span>Criar Cainita</span>
            </button>

            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'elisio' ? 'fichas' : 'elisio')}
              className={`px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md touch-manipulation border ${
                abaPrincipal === 'elisio'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Acessar História e Hierarquia do Elísio"
            >
              <Castle className={`w-4 h-4 ${abaPrincipal === 'elisio' ? 'text-black' : 'text-[#ef4444]'}`} />
              <span>Elísio</span>
            </button>

            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'testes' ? 'fichas' : 'testes')}
              className={`px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md touch-manipulation border ${
                abaPrincipal === 'testes'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Consultar Tabelas de Testes, Combate, Frenesi e Sistemas"
            >
              <ScrollText className={`w-4 h-4 ${abaPrincipal === 'testes' ? 'text-black' : 'text-[#ef4444]'}`} />
              <span>Testes</span>
            </button>

            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'livros' ? 'fichas' : 'livros')}
              className={`px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md touch-manipulation border ${
                abaPrincipal === 'livros'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Biblioteca: Obras Canônicas e E-Books (Idade das Trevas, A Máscara, Camarilla e Livro de Nod)"
            >
              <BookOpen className={`w-4 h-4 ${abaPrincipal === 'livros' ? 'text-black' : 'text-[#ef4444]'}`} />
              <span>Livros</span>
            </button>

            <button
              type="button"
              onClick={() => setAbaPrincipal(abaPrincipal === 'tabela_xp' ? 'fichas' : 'tabela_xp')}
              className={`px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs transition-all flex items-center gap-1.5 cursor-pointer shadow-md touch-manipulation border ${
                abaPrincipal === 'tabela_xp'
                  ? 'bg-[#d4af37] text-black border-[#d4af37] shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                  : 'bg-[#241318] hover:bg-[#341820] text-[#d4af37] border-[#522228] hover:border-[#8b0000]'
              }`}
              title="Consultar Tabela de Experiência (XP) oficial da 1ª Edição"
            >
              <Award className={`w-4 h-4 ${abaPrincipal === 'tabela_xp' ? 'text-black' : 'text-[#ef4444]'}`} />
              <span>Tabela de XP</span>
            </button>
          </div>
        </div>
      )}

      <SmoothReveal triggerKey={abaPrincipal} variant="tab" animateOnMount={false}>
      {abaPrincipal === 'elisio' ? (
        <PainelElisio
          usuarioAtual={usuarioAtual}
          personagens={personagens}
          config={config}
          onConfigChange={setConfig}
          onVoltar={() => setAbaPrincipal('fichas')}
          onAbrirFicha={onAbrirFicha}
        />
      ) : abaPrincipal === 'testes' ? (
        <PainelTestes
          usuarioAtual={usuarioAtual}
          config={config}
          onConfigChange={setConfig}
          onVoltar={() => setAbaPrincipal('fichas')}
        />
      ) : abaPrincipal === 'tabela_xp' ? (
        <PainelTestes
          usuarioAtual={usuarioAtual}
          config={config}
          onConfigChange={setConfig}
          onVoltar={() => setAbaPrincipal('fichas')}
          apenasTabelaXP
        />
      ) : abaPrincipal === 'livros' ? (
        <PainelLivros
          usuarioAtual={usuarioAtual}
          onVoltar={() => setAbaPrincipal('fichas')}
        />
      ) : abaPrincipal === 'bestiario' && usuarioAtual.role === 'mestre' ? (
        <PainelBestiario
          config={config}
          onConfigChange={setConfig}
          onVoltar={() => setAbaPrincipal('fichas')}
        />
      ) : abaPrincipal === 'cronica' && usuarioAtual.role === 'mestre' ? (
        <PainelCronica
          usuarioAtual={usuarioAtual}
          personagens={personagens}
          onVoltar={() => setAbaPrincipal('fichas')}
          onAbrirFicha={onAbrirFicha}
          onNpcGeradoGlobal={(npc) => setPersonagens((prev) => [npc, ...prev])}
          onAtualizarPersonagemGlobal={(personagemAtualizado) =>
            setPersonagens((prev) =>
              prev.map((item) =>
                item.id === personagemAtualizado.id ? personagemAtualizado : item
              )
            )
          }
        />
      ) : (
        <>

      {/* ABAS DO MESTRE (Fichas vs Registros vs Jogadores na mesma linha sem rolagem lateral) */}
      {usuarioAtual.role === 'mestre' && (
        <div className="flex items-center gap-2 border-b border-[#3b181b] pb-3">
          <button
            type="button"
            onClick={() => setAbaMestre('fichas')}
            className={`flex-1 sm:flex-initial text-center px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs cursor-pointer transition-all touch-manipulation whitespace-nowrap ${
              abaMestre === 'fichas'
                ? 'bg-[#8b0000] text-white shadow-[0_0_12px_rgba(239,68,68,0.35)]'
                : 'bg-[#181115] text-[#a89f91] hover:text-white border border-[#3b181b]'
            }`}
          >
            Fichas
          </button>

          <button
            type="button"
            onClick={() => setAbaMestre('auditoria')}
            className={`flex-1 sm:flex-initial text-center px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs cursor-pointer transition-all touch-manipulation whitespace-nowrap ${
              abaMestre === 'auditoria'
                ? 'bg-[#8b0000] text-white shadow-[0_0_12px_rgba(239,68,68,0.35)]'
                : 'bg-[#181115] text-[#a89f91] hover:text-white border border-[#3b181b]'
            }`}
          >
            Registros
          </button>

          <button
            type="button"
            onClick={() => setAbaMestre('jogadores')}
            className={`flex-1 sm:flex-initial text-center px-4 py-2 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs cursor-pointer transition-all touch-manipulation whitespace-nowrap ${
              abaMestre === 'jogadores'
                ? 'bg-[#8b0000] text-white shadow-[0_0_12px_rgba(239,68,68,0.35)]'
                : 'bg-[#181115] text-[#a89f91] hover:text-white border border-[#3b181b]'
            }`}
          >
            Jogadores
          </button>
        </div>
      )}

      {/* CONTEÚDO DA ABA SELECIONADA */}
      <SmoothReveal triggerKey={abaMestre} variant="tab" animateOnMount={false}>
      {usuarioAtual.role === 'mestre' && abaMestre === 'auditoria' ? (
        <PainelAuditoriaMestre
          onAbrirFicha={onAbrirFicha}
        />
      ) : usuarioAtual.role === 'mestre' && abaMestre === 'jogadores' ? (
        <PainelJogadoresMestre />
      ) : (
        /* ABA DE FICHAS */
        <div className="space-y-6">
          {/* Barra de Busca e Filtros */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#120d10] p-3 rounded-xs border border-[#251419]">
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#706456]">
                <Skull className="w-4 h-4" />
              </span>
              <input
                type="search"
                placeholder="Buscar por nome, clã, geração ou jogador..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="w-full bg-[#1b1719] border border-[#3b181b] rounded-xs pl-9 pr-3 py-2 text-xs text-[#ded6cb] placeholder:text-[#6e645c] focus:outline-none focus:border-[#8b0000]"
              />
            </div>

            {/* Abas de Filtragem de Personagens */}
            <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 text-xs shrink-0">
              {usuarioAtual.role === 'mestre' ? (
                <button
                  type="button"
                  onClick={() => setFiltroTipo('npcs')}
                  className={`px-3 py-1.5 rounded-xs uppercase font-bold text-[10px] tracking-wider transition-colors cursor-pointer touch-manipulation whitespace-nowrap ${
                    filtroTipo === 'npcs'
                      ? 'bg-[#8b0000] text-white shadow-xs'
                      : 'bg-[#1b1719] text-[#a89f91] hover:text-white border border-[#3b181b]'
                  }`}
                >
                  NPCs ({countNpcs})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setFiltroTipo('meus')}
                  className={`px-3 py-1.5 rounded-xs uppercase font-bold text-[10px] tracking-wider transition-colors cursor-pointer touch-manipulation whitespace-nowrap ${
                    filtroTipo === 'meus'
                      ? 'bg-[#8b0000] text-white shadow-xs'
                      : 'bg-[#1b1719] text-[#a89f91] hover:text-white border border-[#3b181b]'
                  }`}
                >
                  Meus Personagens ({countMeus})
                </button>
              )}

              <button
                type="button"
                onClick={() => setFiltroTipo('jogadores')}
                className={`px-3 py-1.5 rounded-xs uppercase font-bold text-[10px] tracking-wider transition-colors cursor-pointer touch-manipulation whitespace-nowrap ${
                  filtroTipo === 'jogadores'
                    ? 'bg-[#8b0000] text-white shadow-xs'
                    : 'bg-[#1b1719] text-[#a89f91] hover:text-white border border-[#3b181b]'
                }`}
              >
                Jogadores ({countJogadores})
              </button>
            </div>
          </div>

          {buscaAtivaMestre && (
            <div className="px-3 py-1.5 -mt-3 bg-[#1a1014] border border-[#522228] rounded-xs flex items-center justify-between gap-2 text-[11px] text-[#d4af37]">
              <span>
                Buscando em <strong>todas as abas</strong> (NPCs e Jogadores):{' '}
                <strong className="text-white">{filtrados.length}</strong> resultado(s)
              </span>
              <button
                type="button"
                onClick={() => setBusca('')}
                className="text-[10px] font-bold uppercase text-[#a89f91] hover:text-white cursor-pointer underline decoration-dotted"
              >
                Limpar
              </button>
            </div>
          )}

          {/* Grid de Personagens */}
          <SmoothReveal triggerKey={filtroTipo} variant="subpanel" animateOnMount={false}>
          {filtrados.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-[#3b181b] rounded-sm bg-[#120d10] p-6 space-y-4">
              <Skull className="w-12 h-12 text-[#5a242c] mx-auto animate-pulse" />
              <h3 className="text-lg font-gothic text-[#d4af37]">Nenhum cainita encontrado</h3>
              <p className="text-xs text-[#8e8273] max-w-sm mx-auto">
                {busca
                  ? 'Nenhum registro corresponde aos filtros de busca aplicados.'
                  : filtroTipo === 'npcs'
                  ? 'Nenhum NPC registrado pelo Narrador nesta crônica ainda.'
                  : filtroTipo === 'jogadores'
                  ? 'Nenhum outro jogador registrou personagens na crônica ainda.'
                  : 'Nenhuma ficha foi forjada nas sombras ainda. Comece criando seu primeiro personagem.'}
              </p>
              {filtroTipo === 'npcs' && usuarioAtual.role === 'mestre' ? (
                <button
                  type="button"
                  onClick={() => setModalGeradorNpcAberto(true)}
                  className="px-5 py-2.5 bg-purple-950 hover:bg-purple-900 text-purple-100 font-gothic font-bold text-xs uppercase tracking-wider rounded-xs cursor-pointer shadow-lg touch-manipulation border border-purple-700"
                >
                  Gerar Primeiro NPC
                </button>
              ) : (
                filtroTipo === 'meus' && usuarioAtual.role !== 'mestre' && (
                  <button
                    type="button"
                    onClick={() => onCriarNovo('jogador')}
                    className="px-5 py-2.5 bg-[#8b0000] hover:bg-[#a10e14] text-white font-gothic font-bold text-xs uppercase tracking-wider rounded-xs cursor-pointer shadow-lg touch-manipulation"
                  >
                    Criar Novo Personagem
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {filtrados.map((p) => {
                if (p.morteFinalDiablerie) {
                  return (
                    <div
                      key={p.id}
                      className="relative bg-gradient-to-b from-[#17060b] via-[#0c0507] to-[#060304] border-2 border-[#7f1d1d] rounded-sm p-5 shadow-[0_6px_30px_rgba(127,29,29,0.35)] flex flex-col justify-between overflow-hidden min-h-[270px]"
                    >
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-red-600 to-transparent opacity-80" />

                      {/* Caveira com Ossos em X no fundo */}
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-25">
                        <CaveiraOssosX className="w-52 h-52 text-red-600 drop-shadow-[0_0_24px_rgba(220,38,38,0.45)]" />
                      </div>

                      <div className="relative z-10 flex-1 flex flex-col justify-center items-center text-center space-y-3 py-2">
                        <span className="px-2.5 py-0.5 rounded-xs text-[10px] font-gothic font-bold uppercase tracking-[0.28em] bg-red-950/90 text-red-300 border border-red-700/80">
                          Morte Eterna
                        </span>

                        <div>
                          <h3 className="text-2xl sm:text-3xl font-gothic font-black text-white uppercase tracking-wider leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] break-words">
                            {p.nome || 'Cainita Sem Nome'}
                          </h3>
                          <p className="text-xs text-[#b9afa2] italic mt-1">
                            {p.cla || 'Sem Clã'} • {p.geracao || 'Geração Indefinida'}
                          </p>
                        </div>

                        <div className="w-full bg-black/75 border border-red-800/80 rounded-xs px-3.5 py-2.5 text-center backdrop-blur-[1px] shadow-inner">
                          <span className="block text-[10px] font-gothic font-bold uppercase tracking-[0.22em] text-red-400">
                            Diablerizado Por
                          </span>
                          <span className="block text-lg sm:text-xl font-gothic font-black text-amber-300 uppercase tracking-wide mt-0.5 break-words">
                            {p.morteFinalDiablerie.diableristaNome}
                          </span>
                          {p.morteFinalDiablerie.diableristaCla && (
                            <span className="block text-[10px] text-[#b9afa2] mt-0.5">
                              {p.morteFinalDiablerie.diableristaCla}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="relative z-10 flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-red-950/80">
                        <span className="text-[10px] text-[#8e8273]">
                          Consumido em{' '}
                          {new Date(
                            p.morteFinalDiablerie.data || p.updatedAt
                          ).toLocaleDateString('pt-BR')}
                        </span>

                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-xs text-[9px] font-gothic font-bold uppercase tracking-wider bg-black/70 text-red-400 border border-red-900/70">
                            Ficha Encerrada
                          </span>
                          {(usuarioAtual.role === 'mestre' || p.usuarioId === usuarioAtual.id) && (
                            <button
                              type="button"
                              onClick={(e) => handleExcluir(e, p.id, p.nome)}
                              title="Remover registro de Morte Eterna"
                              className="p-1.5 text-[#8e8273] hover:text-[#ef4444] hover:bg-[#251419] rounded-xs transition-colors cursor-pointer touch-manipulation"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                const vit = getStatusVitalidade(p);
                const sangueDisp = p.pontosDeSangueAtual;
                const sangueMax = p.pontosDeSangueMax;
                const atalhos = (
                  p.atalhosCard && p.atalhosCard.length > 0
                    ? p.atalhosCard
                    : config.atalhosCard && config.atalhosCard.length > 0
                    ? config.atalhosCard
                    : ATALHOS_CARD_PADRAO
                ).filter((a) => podeExibirAtalho(p, a));
                const forcaVontadeAtual =
                  (p.forcaDeVontade || 1) - (p.forcaDeVontadeGasta || 0);
                const nomeExibido = p.nome || 'Sem Nome';
                const trilhaNome = (p.caminho || 'Humanidade').trim() || 'Humanidade';
                const almaManchada = temAlmaManchadaDiablerieVisivel(p);

                const tamanhoFonteNome =
                  nomeExibido.length <= 13
                    ? '15px'
                    : nomeExibido.length <= 17
                    ? '13px'
                    : nomeExibido.length <= 22
                    ? '11px'
                    : nomeExibido.length <= 28
                    ? '9.5px'
                    : '8.5px';

                const tamanhoFonteTrilhaPx = Math.max(
                  5.4,
                  Math.min(9.5, 108 / Math.max(trilhaNome.length, 1))
                );

                return (
                  <div
                    key={p.id}
                    onClick={() => onAbrirFicha(p.id)}
                    className="group relative bg-[#130d10] border border-[#2b1418] hover:border-[#8b0000] transition-all duration-300 rounded-sm shadow-lg hover:shadow-[0_4px_25px_rgba(139,0,0,0.3)] flex flex-col justify-between cursor-pointer overflow-hidden touch-manipulation"
                  >
                    {/* Linha de Sangue Decorativa no Topo */}
                    <div className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#8b0000] to-transparent opacity-50 group-hover:opacity-100 transition-opacity z-10" />

                    <div className="flex flex-col">
                      {/* Área Superior: Foto grande sem sobras nem divisória + Identificação e Sangue/Vontade/Trilha colados */}
                      <div className="flex items-stretch min-h-[168px] sm:min-h-[178px]">
                        {/* Foto flush de cima até o limite dos atalhos (sem borda clara divisória) */}
                        <div
                          title={almaManchada ? 'Alma manchada pela Diablerie' : undefined}
                          className={`relative w-[118px] sm:w-[132px] shrink-0 overflow-hidden bg-[#140e11] flex items-center justify-center ${
                            almaManchada
                              ? 'shadow-[inset_0_0_0_3px_#000000,inset_0_0_16px_6px_rgba(0,0,0,0.9)]'
                              : ''
                          }`}
                        >
                          {p.foto ? (
                            <img
                              src={p.foto}
                              alt={nomeExibido}
                              className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-[#706456] p-2 text-center">
                              <UserIcon className="w-10 h-10 text-[#522228] mb-1" />
                              <span className="text-[9px] font-gothic uppercase tracking-wider text-[#a89f91]">
                                Sem Retrato
                              </span>
                            </div>
                          )}
                          {almaManchada && (
                            <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_14px_5px_rgba(0,0,0,0.88)] ring-1 ring-inset ring-black z-[5]" />
                          )}
                        </div>

                        {/* Coluna Direita: Identificação + Selo Diablerie Ativa + Bloco Sangue/Vontade/Trilha colado da foto à borda direita */}
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div className="relative overflow-hidden px-2.5 sm:px-3 pt-2.5 pb-1.5 space-y-0.5 min-w-0 flex-1 flex flex-col justify-center">
                            {/* Estampa reta em alto-relevo monocromático Vampire: The Dark Ages */}
                            <img
                              src={carimboAltoRelevoVda}
                              alt=""
                              aria-hidden="true"
                              className="pointer-events-none select-none absolute right-1.5 top-1/2 -translate-y-1/2 w-[112px] sm:w-[132px] h-auto opacity-95"
                            />

                            <h3
                              className="relative z-10 font-gothic font-bold text-[#d4af37] group-hover:text-white transition-colors whitespace-nowrap overflow-hidden leading-tight tracking-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]"
                              style={{ fontSize: tamanhoFonteNome }}
                              title={nomeExibido}
                            >
                              {nomeExibido}
                            </h3>

                            <p className="relative z-10 text-[11px] sm:text-xs text-[#a89f91] italic truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                              {p.cla || 'Sem Clã'}
                            </p>

                            <p className="relative z-10 text-[11px] sm:text-xs text-[#8e8273] truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                              {p.geracao || 'Geração Indefinida'}
                            </p>

                            <p className="relative z-10 text-[10px] sm:text-[11px] text-[#706456] truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                              Jogador:{' '}
                              <strong className="text-[#ded6cb]">{p.jogador || p.usuarioNome}</strong>
                            </p>

                            {p.diablerieAtiva && (usuarioAtual.role === 'mestre' || p.usuarioId === usuarioAtual.id) && (
                              <div className="relative z-10 pt-1">
                                <span
                                  className="block w-full px-1.5 py-0.5 rounded-xs text-[9px] font-bold uppercase bg-purple-950/90 text-purple-200 border border-purple-500 truncate text-center"
                                  title={`Diablerie Ativa (${p.diablerieAtiva.alvoNome})`}
                                >
                                  🩸 Diablerie Ativa ({p.diablerieAtiva.alvoNome})
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Resumo Vital: Sangue, Vontade e Trilha por extenso, 3 colunas iguais coladas da foto à borda direita */}
                          <div className="grid grid-cols-3 border-t border-[#2b1418] bg-[#0b0809] divide-x divide-[#251419] text-center">
                            <div className="py-2 px-0.5 min-w-0 flex flex-col items-center justify-center">
                              <span className="font-gothic uppercase text-[#ef4444] font-bold leading-none whitespace-nowrap tracking-tight text-[9px] sm:text-[9.5px]">
                                Sangue
                              </span>
                              <span className="text-xs font-mono font-bold text-[#fca5a5] mt-1 leading-none">
                                {sangueDisp}/{sangueMax}
                              </span>
                            </div>

                            <div className="py-2 px-0.5 min-w-0 flex flex-col items-center justify-center">
                              <span className="font-gothic uppercase text-[#d4af37] font-bold leading-none whitespace-nowrap tracking-tight text-[9px] sm:text-[9.5px]">
                                Vontade
                              </span>
                              <span className="text-xs font-mono font-bold text-[#fef08a] mt-1 leading-none">
                                {forcaVontadeAtual}/{p.forcaDeVontade || 1}
                              </span>
                            </div>

                            <div className="py-2 px-0.5 min-w-0 flex flex-col items-center justify-center">
                              <span
                                className="font-gothic uppercase text-[#a89f91] font-bold leading-none whitespace-nowrap tracking-tight"
                                style={{ fontSize: `${tamanhoFonteTrilhaPx.toFixed(2)}px` }}
                                title={trilhaNome}
                              >
                                {trilhaNome}
                              </span>
                              <span className="text-xs font-mono font-bold text-[#ded6cb] mt-1 leading-none">
                                Nv. {p.caminhoNivel || 1}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Resumo Numérico das Características Mais Usadas em Testes (Área de Atalhos Inalterada) */}
                      <div className="space-y-1.5 px-4 sm:px-5 pt-3 border-t border-[#251419]">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-gothic uppercase tracking-wider text-[#706456] block">
                            Paradas de Dados {p.atalhosCard && p.atalhosCard.length > 0 ? '(Personalizadas)' : ''}
                          </span>
                          {(usuarioAtual.role === 'mestre' || p.usuarioId === usuarioAtual.id) && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPersonagemConfigurandoAtalhos(p);
                              }}
                              title="Configurar os atalhos exibidos neste card"
                              className="text-[10px] text-[#a89f91] hover:text-[#d4af37] flex items-center gap-1 cursor-pointer transition-colors px-1.5 py-0.5 rounded bg-[#181115] hover:bg-[#251419] border border-[#3b181b]"
                            >
                              <SlidersHorizontal className="w-2.5 h-2.5 text-[#d4af37]" />
                              <span>Configurar</span>
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-xs">
                          {atalhos.map((atalho) => {
                            const detalhes = calcularDetalhesAtalho(p, atalho);
                            const IconeComp = getIconeAtalho(atalho.icone);
                            const formulaDesc = descreverFormulaAtalho(atalho, detalhes);

                            return (
                              <div
                                key={atalho.id}
                                className={`rounded-xs px-2 py-1 flex items-center justify-between gap-1 border transition-colors ${
                                  detalhes.temOnus
                                    ? 'bg-[#1a1014] border-amber-900/60 hover:border-amber-700'
                                    : detalhes.temBonus
                                    ? 'bg-[#101713] border-green-900/60 hover:border-green-700'
                                    : 'bg-[#181115] border-[#3b181b]'
                                }`}
                                title={`${atalho.nome} (${formulaDesc})`}
                              >
                                <span className="text-[10px] text-[#a89f91] flex items-center gap-1 truncate pr-1">
                                  <IconeComp
                                    className={`w-3 h-3 shrink-0 ${
                                      detalhes.temOnus
                                        ? 'text-amber-400'
                                        : detalhes.temBonus
                                        ? 'text-green-400'
                                        : 'text-[#d4af37]'
                                    }`}
                                  />
                                  <span className="truncate">{atalho.nome}:</span>
                                </span>
                                <div className="flex items-center gap-1 shrink-0 whitespace-nowrap">
                                  {detalhes.isAtalhoDano ? (
                                    <>
                                      <span className="font-mono text-xs font-bold text-[#d4af37]">
                                        {detalhes.dadosDanoTexto}
                                      </span>
                                      {detalhes.potenciaAuto && detalhes.potenciaAuto > 0 ? (
                                        <span className="font-mono text-[10px] font-bold text-red-300 bg-red-950/60 border border-red-800/70 px-1 rounded-xs">
                                          +{detalhes.potenciaAuto} aut.
                                        </span>
                                      ) : null}
                                    </>
                                  ) : (
                                    <span
                                      className={`font-mono text-xs font-bold ${
                                        detalhes.temOnus
                                          ? 'text-amber-300'
                                          : detalhes.temBonus
                                          ? 'text-green-300'
                                          : detalhes.tipoExibicao === 'total'
                                          ? 'text-white'
                                          : 'text-[#d4af37]'
                                      }`}
                                    >
                                      {detalhes.textoExibicao}
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}

                          {/* Vitalidade */}
                          <div className="bg-[#181115] border border-[#3b181b] rounded-xs px-2 py-1 flex items-center justify-between truncate">
                            <span className="text-[10px] text-[#a89f91]">Saúde:</span>
                            <span className={`text-[10px] font-bold ${vit.cor} truncate px-1 rounded`}>
                              {vit.texto}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Troféus de Diablerie (5 lado a lado, sem quadrado/borda, arte Nano Banana flutuando) */}
                      {(p.trofeusDiablerie?.length || 0) > 0 &&
                        (usuarioAtual.role === 'mestre' || p.usuarioId === usuarioAtual.id) && (
                          <div className="px-3 sm:px-4 pt-3 space-y-1.5">
                            <div className="flex items-center justify-between gap-2 pb-1 border-b border-[#251419]">
                              <span className="text-[9px] font-gothic font-bold uppercase tracking-wider text-amber-300/90 flex items-center gap-1">
                                <Trophy className="w-3 h-3 text-[#d4af37] shrink-0" />
                                <span>Troféus de Diablerie</span>
                              </span>
                              <span className="text-[9px] font-mono text-red-200 bg-red-950/70 border border-red-900/70 px-1.5 py-0.2 rounded-xs">
                                {p.trofeusDiablerie?.length}
                              </span>
                            </div>
                            <div className="grid grid-cols-5 gap-1 pt-0.5">
                              {p.trofeusDiablerie?.map((trf) => {
                                const vitimaNome = (trf.alvoNome || 'Cainita').trim();
                                const primeiroNome = vitimaNome.split(/\s+/)[0] || 'Cainita';
                                const claTexto = (trf.alvoCla || '').trim();
                                const gerTexto = (trf.alvoGeracao || '')
                                  .replace(/\s*Gera[cç][aã]o/i, ' Ger.')
                                  .trim();
                                const detalhes = [trf.alvoCla, trf.alvoGeracao]
                                  .filter(Boolean)
                                  .join(' • ');
                                const fontePrimeiroNome =
                                  primeiroNome.length <= 7
                                    ? '9.5px'
                                    : primeiroNome.length <= 10
                                    ? '8.5px'
                                    : '7.5px';
                                const fonteCla = claTexto.length > 10 ? '6.8px' : '7.5px';

                                return (
                                  <div
                                    key={trf.id}
                                    title={`Diablerizou: ${vitimaNome}${detalhes ? ` (${detalhes})` : ''}`}
                                    className="flex flex-col items-center justify-between text-center gap-0.5 min-w-0 py-0.5"
                                  >
                                    <span
                                      className="w-full font-gothic font-black uppercase text-amber-100 whitespace-nowrap overflow-hidden leading-none tracking-tight"
                                      style={{ fontSize: fontePrimeiroNome }}
                                    >
                                      {primeiroNome}
                                    </span>

                                    <img
                                      src={trofeuCaveiraDiablerie}
                                      alt=""
                                      aria-hidden="true"
                                      className="pointer-events-none select-none w-11 h-11 sm:w-12 sm:h-12 object-contain mix-blend-lighten shrink-0"
                                    />

                                    <div className="w-full leading-tight min-w-0">
                                      {claTexto && (
                                        <div
                                          className="text-[#b9afa2] whitespace-nowrap overflow-hidden"
                                          style={{ fontSize: fonteCla }}
                                        >
                                          {claTexto}
                                        </div>
                                      )}
                                      {gerTexto && (
                                        <div className="text-[7px] sm:text-[7.5px] font-mono font-bold text-[#d4af37] whitespace-nowrap overflow-hidden">
                                          {gerTexto}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}
                    </div>

                    {/* Rodapé do Card com Ações */}
                    <div className="flex items-center justify-between gap-2 mt-4 px-4 sm:px-5 pt-3 pb-4 border-t border-[#251419]">
                      <span className="text-[10px] text-[#706456]">
                        Atualizado em {new Date(p.updatedAt).toLocaleDateString('pt-BR')}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {/* Botão Excluir (somente mestre ou dono) */}
                        {(usuarioAtual.role === 'mestre' || p.usuarioId === usuarioAtual.id) && (
                          <button
                            type="button"
                            onClick={(e) => handleExcluir(e, p.id, p.nome)}
                            title="Destruir Personagem"
                            className="p-2 text-[#8e8273] hover:text-[#ef4444] hover:bg-[#251419] rounded-xs transition-colors cursor-pointer touch-manipulation"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}

                        {/* Botão Abrir Ficha */}
                        <button
                          type="button"
                          onClick={() => onAbrirFicha(p.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#241318] hover:bg-[#8b0000] text-[#d4af37] hover:text-white border border-[#522228] hover:border-[#8b0000] rounded-xs text-xs font-gothic font-bold uppercase tracking-wider transition-all cursor-pointer shadow-sm touch-manipulation"
                        >
                          <span>Abrir</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          </SmoothReveal>
        </div>
      )}
      </SmoothReveal>
        </>
      )}
      </SmoothReveal>

      {/* Modal de Configuração de Atalhos do Personagem */}
      {personagemConfigurandoAtalhos && (
        <ModalConfigAtalhosPersonagem
          personagem={personagemConfigurandoAtalhos}
          configMesa={config}
          onSalvar={handleSalvarAtalhosPersonagem}
          onFechar={() => setPersonagemConfigurandoAtalhos(null)}
        />
      )}

      {/* Modal Gerador Inteligente de NPCs (Exclusivo Mestre) */}
      {modalGeradorNpcAberto && usuarioAtual.role === 'mestre' && (
        <ModalGeradorNpc
          usuarioAtual={usuarioAtual}
          onFechar={() => setModalGeradorNpcAberto(false)}
          onNpcCriado={(npc) => {
            setPersonagens((prev) => [npc, ...prev]);
            setModalGeradorNpcAberto(false);
            onAbrirFicha(npc.id);
          }}
        />
      )}

      {/* Modal Marcar Jogadores e Personagens Presentes na Sessão (Exclusivo Mestre) */}
      {modalJogadoresSessaoAberto && usuarioAtual.role === 'mestre' && (
        <ModalJogadoresSessao
          usuarioAtual={usuarioAtual}
          personagens={personagens}
          config={config}
          onFechar={() => setModalJogadoresSessaoAberto(false)}
          onConfigAtualizada={(novaConfig) => {
            setConfig(novaConfig);
          }}
        />
      )}

      {/* Modal Distribuir XP de Sessão e Missão (Exclusivo Mestre) */}
      {modalXpGeralAberto && usuarioAtual.role === 'mestre' && (
        <ModalXpSessaoGeral
          usuarioAtual={usuarioAtual}
          personagens={personagens}
          config={config}
          onFechar={() => setModalXpGeralAberto(false)}
          onPersonagensAtualizados={(atualizados) => {
            setPersonagens(atualizados);
          }}
          onAbrirJogadoresSessao={() => {
            setModalXpGeralAberto(false);
            setModalJogadoresSessaoAberto(true);
          }}
        />
      )}
    </div>
  );
};
