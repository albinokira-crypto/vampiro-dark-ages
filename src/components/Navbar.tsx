import React, { useState } from 'react';
import type { User } from '../types';
import { storageService } from '../services/storage';
import {
  Settings,
  Share2,
  Download,
  Upload,
  LogOut,
  Check,
  RefreshCw,
  Palette,
  Eye,
  Crown,
} from 'lucide-react';
import { InstaladorPWA } from './InstaladorPWA';
import { APP_VERSION } from '../config/version';
import { forcarAtualizacaoCompleta } from '../services/autoUpdate';
import logoDarkAges from '../assets/vampire-dark-ages-logo.png';

interface NavbarProps {
  usuarioAtual: User;
  onVoltarDashboard?: () => void;
  onAbrirConfigMestre?: () => void;
  onAbrirPaletaCores?: () => void;
  onLogout?: () => void;
  emFicha?: boolean;
  novaVersaoDisponivel?: string | null;
  podeAlternarVisao?: boolean;
  visaoJogadorAtiva?: boolean;
  onAlternarVisao?: () => void;
  podeSimularDono?: boolean;
  simularComoDono?: boolean;
  onAlternarSimularDono?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  usuarioAtual,
  onVoltarDashboard,
  onAbrirConfigMestre,
  onAbrirPaletaCores,
  onLogout,
  emFicha = false,
  novaVersaoDisponivel = null,
  podeAlternarVisao = false,
  visaoJogadorAtiva = false,
  onAlternarVisao,
  podeSimularDono = false,
  simularComoDono = true,
  onAlternarSimularDono,
}) => {
  const [menuAberto, setMenuAberto] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [atualizandoApp, setAtualizandoApp] = useState(false);

  const handleForcarAtualizacao = async () => {
    setAtualizandoApp(true);
    await forcarAtualizacaoCompleta();
  };

  const handleCopiarConvite = async () => {
    const url = `${window.location.origin}${window.location.pathname}?convite=dark-ages`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Vampiro: A Idade das Trevas — Fichas & Crônicas',
          text: 'Você foi convidado para a nossa Crônica de RPG medieval! Crie ou acesse sua ficha cainita aqui:',
          url,
        });
        return;
      } catch {
        // Se usuário cancelar o share nativo, copia para a área de transferência
      }
    }

    navigator.clipboard.writeText(url);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2500);
  };

  const handleExportar = () => {
    const json = storageService.exportarBackup(usuarioAtual);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vampiro-dark-ages-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const conteudo = ev.target?.result as string;
      if (storageService.importarBackup(conteudo)) {
        alert('Backup importado com sucesso!');
        window.location.reload();
      } else {
        alert('Arquivo de backup inválido.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0f0c0e]/95 border-b border-[#3b181b] backdrop-blur-md shadow-lg px-4 py-3">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Logo / Título */}
        <div className="flex items-center gap-3">
          {emFicha && onVoltarDashboard && (
            <button
              type="button"
              onClick={onVoltarDashboard}
              className="px-2.5 py-1 text-xs font-bold uppercase rounded-xs border border-[#3b181b] bg-[#1a1417] text-[#d4af37] hover:border-[#8b0000] hover:bg-[#2e1215] transition-colors cursor-pointer"
            >
              ← Painel
            </button>
          )}

          <div
            onClick={onVoltarDashboard}
            className="flex items-center cursor-pointer select-none group py-0.5"
            title="Vampire: The Dark Ages"
          >
            <img
              src={logoDarkAges}
              alt="Vampire: The Dark Ages"
              className="vda-logo-img h-9 sm:h-11 w-auto max-w-[210px] sm:max-w-[270px] object-contain drop-shadow-[0_2px_10px_rgba(255,255,255,0.2)] group-hover:brightness-110 transition-all"
            />
          </div>
        </div>

        {/* Ações e Perfil do Usuário */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Badge de Versão e Auto-Atualização Instantânea */}
          <button
            type="button"
            onClick={handleForcarAtualizacao}
            disabled={atualizandoApp}
            title={
              novaVersaoDisponivel
                ? `Nova versão ${novaVersaoDisponivel} disponível! Toque para atualizar agora.`
                : `Versão ${APP_VERSION}. Toque para limpar cache e forçar atualização.`
            }
            className={`inline-flex items-center gap-1 px-2 py-1 text-[10px] font-mono font-bold rounded-xs border cursor-pointer transition-all ${novaVersaoDisponivel
                ? 'bg-[#d4af37] text-black border-[#f5d76e] animate-pulse shadow-[0_0_12px_rgba(212,175,55,0.6)]'
                : 'bg-[#160f13] hover:bg-[#251419] text-[#a89f91] hover:text-[#d4af37] border-[#3b181b]'
              }`}
          >
            <RefreshCw className={`w-3 h-3 ${atualizandoApp ? 'animate-spin' : ''}`} />
            <span>{novaVersaoDisponivel ? `Atualizar ${novaVersaoDisponivel}` : APP_VERSION}</span>
          </button>

          {/* Botão de Instalar Atalho PWA */}
          <InstaladorPWA />

          {/* Botão de Copiar Link de Convite */}
          <button
            type="button"
            onClick={handleCopiarConvite}
            title="Copiar link de convite para novos jogadores"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#1e1317] hover:bg-[#2e1c22] border border-[#522228] text-xs font-semibold text-[#ded6cb] rounded-xs cursor-pointer transition-colors"
          >
            {copiado ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-400" />
                <span className="hidden sm:inline text-green-400">Link Copiado!</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-[#ef4444]" />
                <span className="hidden sm:inline">Convidar Jogador</span>
              </>
            )}
          </button>

          {/* Paleta de Cores & Conforto Visual (Visível para Jogadores e Mestre) */}
          {onAbrirPaletaCores && (
            <button
              type="button"
              onClick={onAbrirPaletaCores}
              title="Alterar paleta de cores da tela (Preto & Branco, Sépia, Azul Noturno, Padrão)"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#1e1317] hover:bg-[#2e1c22] border border-[#522228] text-xs font-semibold text-[#d4af37] hover:text-white rounded-xs cursor-pointer transition-colors"
            >
              <Palette className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Cores</span>
            </button>
          )}

          {/* Configurações da Crônica, Equipamentos, Qualidades e Defeitos (Exclusivo Mestre) */}
          {usuarioAtual.role === 'mestre' && onAbrirConfigMestre && (
            <button
              type="button"
              onClick={onAbrirConfigMestre}
              title="Configurações da crônica: pontuação inicial, armas, armaduras, qualidades e defeitos"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#251016] hover:bg-[#3d1820] border border-[#8b0000] text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37] rounded-xs cursor-pointer transition-all shadow-[0_0_10px_rgba(212,175,55,0.2)]"
            >
              <Settings className="w-3.5 h-3.5 text-[#d4af37]" />
              <span className="hidden md:inline">Configurações</span>
            </button>
          )}

          {/* Backup */}
          <button
            type="button"
            onClick={handleExportar}
            title="Exportar todas as fichas para arquivo JSON"
            className="p-1.5 bg-[#181115] hover:bg-[#251419] border border-[#3b181b] rounded-xs text-[#a89f91] hover:text-[#d4af37] transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <label
            title="Importar backup de fichas (JSON)"
            className="p-1.5 bg-[#181115] hover:bg-[#251419] border border-[#3b181b] rounded-xs text-[#a89f91] hover:text-[#d4af37] transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <input
              type="file"
              accept=".json"
              onChange={handleImportar}
              className="hidden"
            />
          </label>

          {/* Botão rápido para alternar visão (EXCLUSIVO do perfil Mestre) */}
          {podeAlternarVisao && onAlternarVisao && !visaoJogadorAtiva && (
            <button
              type="button"
              onClick={onAlternarVisao}
              title="Alternar para visão de Jogador"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#1e1317] hover:bg-[#2e1c22] border border-[#d4af37]/60 text-xs font-semibold text-[#d4af37] hover:text-white rounded-xs cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5 text-[#d4af37]" />
              <span className="hidden lg:inline">Ver Jogador</span>
            </button>
          )}

          {/* Dropdown de Troca de Usuário / Perfil */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuAberto(!menuAberto)}
              className="flex items-center gap-2 px-3 py-1 bg-[#181115] hover:bg-[#251419] border border-[#3b181b] rounded-xs text-xs cursor-pointer transition-colors"
            >
              <span
                className={`w-2 h-2 rounded-full ${usuarioAtual.role === 'mestre' ? 'bg-[#d4af37]' : 'bg-[#ef4444]'
                  }`}
              />
              <span className="font-semibold text-white max-w-[120px] truncate">
                {usuarioAtual.nome}
              </span>
              <span className="text-[10px] text-[#8e8273] uppercase hidden sm:inline">
                ({usuarioAtual.role === 'mestre' ? 'Mestre' : 'Jogador'})
              </span>
            </button>

            {menuAberto && (
              <div className="absolute right-0 mt-2 w-56 bg-[#120c10] border border-[#522228] rounded-xs shadow-2xl py-1 z-50">
                <div className="px-3 py-2 border-b border-[#251419]">
                  <p className="text-[11px] font-bold text-[#d4af37] truncate">
                    {usuarioAtual.nome}
                  </p>
                  <p className="text-[10px] text-[#a89f91] font-mono truncate">
                    @{usuarioAtual.nick || usuarioAtual.nome.toLowerCase().replace(/\s+/g, '')} •{' '}
                    {usuarioAtual.role === 'mestre' ? 'Mestre' : 'Jogador'}
                  </p>
                </div>

                {podeAlternarVisao && onAlternarVisao && (
                  <div className="p-1 border-b border-[#251419]">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuAberto(false);
                        onAlternarVisao();
                      }}
                      className={`w-full text-left px-2 py-1.5 text-xs rounded-xs flex items-center gap-1.5 cursor-pointer transition-colors ${
                        visaoJogadorAtiva
                          ? 'text-[#d4af37] bg-[#241a0a] hover:bg-[#33240d] font-bold'
                          : 'text-[#d4af37] hover:bg-[#251419]'
                      }`}
                    >
                      {visaoJogadorAtiva ? (
                        <>
                          <Crown className="w-3.5 h-3.5 text-[#d4af37]" />
                          <span>Voltar ao Mestre</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3.5 h-3.5 text-[#d4af37]" />
                          <span>Ver como Jogador</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {onLogout && (
                  <div className="p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuAberto(false);
                        onLogout();
                      }}
                      className="w-full text-left px-2 py-1.5 text-xs text-red-400 hover:bg-red-950/40 rounded-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Desconectar-se</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Faixa de retorno rápido quando o Mestre está pré-visualizando como Jogador */}
      {podeAlternarVisao && visaoJogadorAtiva && onAlternarVisao && (
        <div className="max-w-7xl mx-auto mt-2 pt-2 border-t border-[#d4af37]/40 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[11px] text-[#f3d87c] font-semibold">
            <Eye className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
            <span className="hidden sm:inline">Pré-visualização ativa: você está vendo como Jogador</span>
            <span className="sm:hidden">Visão: Jogador</span>
          </div>

          <div className="flex items-center gap-1.5">
            {podeSimularDono && onAlternarSimularDono && (
              <div className="inline-flex rounded-xs border border-[#522228] overflow-hidden text-[10px] font-bold uppercase tracking-wider">
                <button
                  type="button"
                  onClick={() => {
                    if (!simularComoDono) onAlternarSimularDono();
                  }}
                  title="Ver a ficha como o jogador dono vê (pode editar e salvar)"
                  className={`px-2 py-1 cursor-pointer transition-colors ${
                    simularComoDono
                      ? 'bg-[#8b0000] text-white'
                      : 'bg-[#181115] text-[#a89f91] hover:text-white'
                  }`}
                >
                  Dono
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (simularComoDono) onAlternarSimularDono();
                  }}
                  title="Ver a ficha como outro jogador vê (somente leitura)"
                  className={`px-2 py-1 cursor-pointer transition-colors ${
                    !simularComoDono
                      ? 'bg-[#8b0000] text-white'
                      : 'bg-[#181115] text-[#a89f91] hover:text-white'
                  }`}
                >
                  Visitante
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onAlternarVisao}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#d4af37] hover:bg-[#e8c552] text-black text-[10px] font-gothic font-bold uppercase tracking-wider rounded-xs cursor-pointer transition-colors"
            >
              <Crown className="w-3 h-3" />
              <span>Voltar ao Mestre</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
