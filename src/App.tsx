import { useState, useEffect, useRef } from 'react';
import type { Personagem, User } from './types';
import { storageService } from './services/storage';
import {
  verificarAtualizacaoVersao,
  forcarAtualizacaoCompleta,
  podeRecarregarAutomaticamente,
} from './services/autoUpdate';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { FichaPersonagem } from './components/FichaPersonagem';
import { TelaLogin } from './components/TelaLogin';
import { PainelConfigMestre } from './components/PainelConfigMestre';
import { ModalPaletaCores } from './components/ModalPaletaCores';
import { SplashScreen } from './components/SplashScreen';
import { SmoothReveal } from './components/SmoothReveal';
import {
  pushVampiroHistoryEntry,
  restoreVampiroAppEntry,
  useModalSmoothReveal,
} from './utils/smoothReveal';

export function App() {
  const [splashAtivo, setSplashAtivo] = useState(true);
  const [usuarioAtual, setUsuarioAtual] = useState<User | null>(() =>
    storageService.getUsuarioAtual()
  );
  const [personagemAtivoId, setPersonagemAtivoId] = useState<string | null>(null);
  const [modoVisaoJogador, setModoVisaoJogador] = useState(false);
  const [simularComoDono, setSimularComoDono] = useState(true);
  const [modalConfigMestreAberto, setModalConfigMestreAberto] = useState(false);
  const [modalPaletaAberto, setModalPaletaAberto] = useState(false);
  const [modalSairAberto, setModalSairAberto] = useState(false);
  const [novaVersaoDisponivel, setNovaVersaoDisponivel] = useState<string | null>(null);

  const personagemAtivoIdRef = useRef<string | null>(personagemAtivoId);
  const modalSairAbertoRef = useRef(modalSairAberto);
  useEffect(() => {
    personagemAtivoIdRef.current = personagemAtivoId;
    modalSairAbertoRef.current = modalSairAberto;
  }, [personagemAtivoId, modalSairAberto]);

  useModalSmoothReveal({
    onExitModalClose: () => {
      if (!modalSairAbertoRef.current) return false;
      setModalSairAberto(false);
      return true;
    },
    onAppBack: () => {
      if (personagemAtivoIdRef.current) {
        setPersonagemAtivoId(null);
        return true;
      }
      const ev = new CustomEvent('vampiro-dashboard-back', { cancelable: true });
      window.dispatchEvent(ev);
      return ev.defaultPrevented;
    },
    onRequestExit: () => setModalSairAberto(true),
  });

  useEffect(() => {
    storageService.carregarConfiguracaoMesaRemota();
    storageService.checarStatusMestre();
    storageService.validarSessaoAtual().then((res) => {
      if (!res.valida) {
        setUsuarioAtual(null);
        setPersonagemAtivoId(null);
      } else if (res.usuario) {
        setUsuarioAtual(res.usuario);
      }
    });
  }, []);

  // Sistema de Auto-Atualização Instantânea (padrão version.json + limpeza de cache)
  useEffect(() => {
    let ativo = true;

    const checarVersao = async () => {
      const info = await verificarAtualizacaoVersao();
      if (!ativo || !info.temAtualizacao || !info.versaoServidor) return;

      setNovaVersaoDisponivel(info.versaoServidor);

      // Se não estiver editando uma ficha, atualiza automaticamente sem interromper trabalho
      if (!personagemAtivoIdRef.current && podeRecarregarAutomaticamente()) {
        await forcarAtualizacaoCompleta();
      }
    };

    const timerInicial = setTimeout(checarVersao, 3000);
    const intervalo = setInterval(checarVersao, 60000);
    const onFocus = () => checarVersao();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') checarVersao();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      ativo = false;
      clearTimeout(timerInicial);
      clearInterval(intervalo);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const handleLogout = () => {
    storageService.logout();
    setUsuarioAtual(null);
    setPersonagemAtivoId(null);
    setModoVisaoJogador(false);
    setSimularComoDono(true);
  };

  const forcarScrollTopo = () => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  useEffect(() => {
    forcarScrollTopo();
    const raf = requestAnimationFrame(forcarScrollTopo);
    const timer = setTimeout(forcarScrollTopo, 60);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [personagemAtivoId]);

  const isMestreReal = usuarioAtual?.role === 'mestre';
  const visaoJogadorAtiva = Boolean(isMestreReal && modoVisaoJogador);
  const usuarioEfetivo: User | null = usuarioAtual
    ? visaoJogadorAtiva
      ? { ...usuarioAtual, role: 'jogador' }
      : usuarioAtual
    : null;

  const handleAlternarVisao = () => {
    if (!usuarioAtual || usuarioAtual.role !== 'mestre') return;
    setModalConfigMestreAberto(false);
    const indoParaJogador = !modoVisaoJogador;
    if (indoParaJogador && personagemAtivoId) {
      const alvo = storageService.getPersonagem(personagemAtivoId, usuarioAtual);
      const visaoJogador: User = { ...usuarioAtual, role: 'jogador' };
      if (!alvo || storageService.isFichaRestritaAoMestre(alvo, visaoJogador)) {
        setPersonagemAtivoId(null);
      }
    }
    setModoVisaoJogador(indoParaJogador);
  };

  const handleAbrirFicha = (id: string) => {
    const p = storageService.getPersonagem(id, usuarioEfetivo);
    if (!p) {
      alert('Acesso restrito: Esta ficha é exclusiva do Narrador ou não foi encontrada.');
      return;
    }
    pushVampiroHistoryEntry();
    setPersonagemAtivoId(id);
    forcarScrollTopo();
  };

  const handleCriarNovo = (tipo: 'jogador' | 'npc') => {
    if (!usuarioAtual || !usuarioEfetivo) return;
    if (tipo === 'npc' && usuarioEfetivo.role !== 'mestre') return;
    if (visaoJogadorAtiva) {
      setModoVisaoJogador(false);
    }
    const novo = storageService.criarNovoPersonagem(usuarioAtual, tipo);
    pushVampiroHistoryEntry();
    setPersonagemAtivoId(novo.id);
    forcarScrollTopo();
  };

  const handleSalvarFicha = (personagemAtualizado: Personagem) => {
    storageService.salvarPersonagem(personagemAtualizado);
  };

  const handleVoltarDashboard = () => {
    setPersonagemAtivoId(null);
    forcarScrollTopo();
  };

  const modalConfirmacaoSaida = modalSairAberto ? (
    <div
      data-exit-confirm="true"
      className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => {
        setModalSairAberto(false);
        restoreVampiroAppEntry();
      }}
    >
      <div
        className="w-full max-w-sm bg-[#120a0e] border border-[#8b0000] rounded-sm shadow-2xl p-6 text-center space-y-4 text-[#ded6cb]"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-lg font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
          Sair do Aplicativo?
        </h3>
        <p className="text-sm text-[#c7bdb1] font-serif leading-relaxed">
          Você está na tela inicial. Deseja realmente sair de Vampiro: A Idade das Trevas?
        </p>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setModalSairAberto(false);
              restoreVampiroAppEntry();
            }}
            className="px-4 py-2.5 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs border border-[#522228] bg-[#1c1015] hover:bg-[#2a151e] text-[#ded6cb] cursor-pointer"
          >
            Ficar
          </button>
          <button
            type="button"
            onClick={() => {
              (window as Window & { __vampiroAllowExit?: boolean }).__vampiroAllowExit = true;
              setModalSairAberto(false);
              try {
                window.history.back();
                window.setTimeout(() => {
                  try {
                    window.close();
                  } catch {
                    // ignore
                  }
                }, 120);
              } catch {
                // ignore
              }
            }}
            className="px-4 py-2.5 text-xs font-gothic font-bold uppercase tracking-wider rounded-xs bg-[#8b0000] hover:bg-[#a30d12] text-white cursor-pointer"
          >
            Sair
          </button>
        </div>
      </div>
    </div>
  ) : null;

  // Splash Screen de abertura: NADA do sistema é renderizado enquanto o splash estiver ativo
  if (splashAtivo) {
    return <SplashScreen onComplete={() => setSplashAtivo(false)} />;
  }

  // Se não estiver logado, exibe a Tela de Login e Cadastro
  if (!usuarioAtual) {
    return (
      <>
        <TelaLogin
          onLoginSucesso={(user) => setUsuarioAtual(user)}
          onAbrirPaletaCores={() => setModalPaletaAberto(true)}
        />
        {modalPaletaAberto && (
          <ModalPaletaCores onFechar={() => setModalPaletaAberto(false)} />
        )}
        {modalConfirmacaoSaida}
      </>
    );
  }

  const personagemAtivo = personagemAtivoId
    ? storageService.getPersonagem(personagemAtivoId, usuarioEfetivo)
    : null;

  const usuarioFicha: User | null = usuarioEfetivo
    ? visaoJogadorAtiva &&
      simularComoDono &&
      personagemAtivo &&
      personagemAtivo.tipo === 'jogador'
      ? {
          ...usuarioEfetivo,
          id: personagemAtivo.usuarioId,
          nome:
            personagemAtivo.usuarioNome ||
            personagemAtivo.jogador ||
            usuarioEfetivo.nome,
          role: 'jogador',
        }
      : usuarioEfetivo
    : null;

  return (
    <div className="min-h-screen bg-[#070506] text-[#ded6cb] selection:bg-[#8b0000] selection:text-white flex flex-col font-body">
      <Navbar
        usuarioAtual={usuarioEfetivo!}
        onVoltarDashboard={handleVoltarDashboard}
        onAbrirConfigMestre={() => setModalConfigMestreAberto(true)}
        onAbrirPaletaCores={() => setModalPaletaAberto(true)}
        onLogout={handleLogout}
        emFicha={!!personagemAtivoId}
        novaVersaoDisponivel={novaVersaoDisponivel}
        podeAlternarVisao={isMestreReal}
        visaoJogadorAtiva={visaoJogadorAtiva}
        onAlternarVisao={handleAlternarVisao}
        podeSimularDono={Boolean(
          visaoJogadorAtiva &&
            personagemAtivo &&
            personagemAtivo.tipo === 'jogador'
        )}
        simularComoDono={simularComoDono}
        onAlternarSimularDono={() => setSimularComoDono((prev) => !prev)}
      />

      <main className="flex-1" style={{ overflowX: 'clip' }}>
        <SmoothReveal
          triggerKey={personagemAtivo ? personagemAtivo.id : 'dashboard'}
          variant="tab"
        >
          {personagemAtivo && usuarioFicha ? (
            <FichaPersonagem
              key={personagemAtivo.id}
              personagem={personagemAtivo}
              usuarioAtual={usuarioFicha}
              onSalvar={handleSalvarFicha}
              onVoltar={handleVoltarDashboard}
            />
          ) : (
            <Dashboard
              usuarioAtual={usuarioEfetivo!}
              onAbrirFicha={handleAbrirFicha}
              onCriarNovo={handleCriarNovo}
              onAbrirConfigMestre={() => setModalConfigMestreAberto(true)}
            />
          )}
        </SmoothReveal>
      </main>

      {/* Modal de Configurações da Crônica e Equipamentos (Exclusivo do Mestre) */}
      {modalConfigMestreAberto && isMestreReal && !visaoJogadorAtiva && (
        <PainelConfigMestre onFechar={() => setModalConfigMestreAberto(false)} />
      )}

      {/* Modal de Paleta de Cores / Acessibilidade Visual (Visível para Jogadores e Mestre) */}
      {modalPaletaAberto && (
        <ModalPaletaCores onFechar={() => setModalPaletaAberto(false)} />
      )}

      {modalConfirmacaoSaida}
    </div>
  );
}

export default App;
