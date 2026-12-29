import React, { useEffect, useMemo, useState } from 'react';
import type { ConfiguracaoMesa, Personagem, User } from '../types';
import { storageService } from '../services/storage';
import {
  agruparPersonagensPorJogador,
  carregarUsuariosJogadores,
  type UsuarioBasico,
} from '../utils/agruparJogadores';
import { ListaSelecaoJogadores } from './ListaSelecaoJogadores';
import { Award, Check, Users, X } from 'lucide-react';

interface ModalXpSessaoGeralProps {
  usuarioAtual: User;
  personagens: Personagem[];
  config: ConfiguracaoMesa;
  onFechar: () => void;
  onPersonagensAtualizados: (personagensAtualizados: Personagem[]) => void;
  onAbrirJogadoresSessao?: () => void;
}

export const ModalXpSessaoGeral: React.FC<ModalXpSessaoGeralProps> = ({
  usuarioAtual,
  personagens,
  config,
  onFechar,
  onPersonagensAtualizados,
  onAbrirJogadoresSessao,
}) => {
  const [usuarios, setUsuarios] = useState<UsuarioBasico[]>([]);
  // XP da Sessão pré-carregado com 2 pontos; XP da Missão inicia em 0 para distribuir juntos ou separados
  const [xpSessao, setXpSessao] = useState<number>(2);
  const [motivoSessao, setMotivoSessao] = useState<string>('');
  const [xpMissao, setXpMissao] = useState<number>(0);
  const [motivoMissao, setMotivoMissao] = useState<string>('');
  const [abaLista, setAbaLista] = useState<'sessao' | 'missao'>('sessao');
  const [processando, setProcessando] = useState(false);

  const idsValidosPersonagens = useMemo(
    () => new Set(personagens.filter((p) => p.tipo === 'jogador').map((p) => p.id)),
    [personagens]
  );

  // Listas independentes pré-carregadas de "Jogadores da Sessão" (abas Sessão e Missão)
  const [sessaoIds, setSessaoIds] = useState<string[]>(() =>
    (config.personagensSessaoIds || []).filter((id) => idsValidosPersonagens.has(id))
  );
  const [missaoIds, setMissaoIds] = useState<string[]>(() =>
    (config.personagensMissaoIds || []).filter((id) => idsValidosPersonagens.has(id))
  );

  useEffect(() => {
    let ativo = true;
    carregarUsuariosJogadores(usuarioAtual.id).then((lista) => {
      if (ativo) setUsuarios(lista);
    });
    return () => {
      ativo = false;
    };
  }, [usuarioAtual.id]);

  const grupos = useMemo(
    () => agruparPersonagensPorJogador(personagens, usuarios),
    [personagens, usuarios]
  );

  const valSessao = Number(xpSessao) || 0;
  const valMissao = Number(xpMissao) || 0;
  const sessaoSet = useMemo(() => new Set(sessaoIds), [sessaoIds]);
  const missaoSet = useMemo(() => new Set(missaoIds), [missaoIds]);

  const ambosPreenchidos = valSessao !== 0 && valMissao !== 0;

  // Regra exata do Mestre:
  // - Só Sessão: apenas quem está em Sessão recebe XP da Sessão.
  // - Só Missão: apenas quem está em Missão recebe XP da Missão.
  // - Sessão + Missão: quem está em Sessão recebe Sessão + Missão automaticamente;
  //   quem está em Missão mas NÃO está em Sessão recebe apenas o XP da Missão.
  const calcularDeltaPersonagem = (personagemId: string) => {
    const naSessao = sessaoSet.has(personagemId);
    const naMissao = missaoSet.has(personagemId);
    const recebeSessao = valSessao !== 0 && naSessao;
    const recebeMissao = valMissao !== 0 && (naMissao || (ambosPreenchidos && naSessao));
    return (recebeSessao ? valSessao : 0) + (recebeMissao ? valMissao : 0);
  };

  const bloqueadosMissaoIds = ambosPreenchidos ? sessaoIds : [];

  const resumoDestinatarios = useMemo(() => {
    let ambos = 0;
    let soSessao = 0;
    let soMissao = 0;
    for (const p of personagens) {
      if (p.tipo !== 'jogador') continue;
      const naSessao = sessaoSet.has(p.id);
      const naMissao = missaoSet.has(p.id);
      const recebeSessao = valSessao !== 0 && naSessao;
      const recebeMissao = valMissao !== 0 && (naMissao || (ambosPreenchidos && naSessao));
      if (recebeSessao && recebeMissao) ambos += 1;
      else if (recebeSessao) soSessao += 1;
      else if (recebeMissao) soMissao += 1;
    }
    return { ambos, soSessao, soMissao, total: ambos + soSessao + soMissao };
  }, [personagens, sessaoSet, missaoSet, valSessao, valMissao, ambosPreenchidos]);

  const missaoTotalVisivel = useMemo(() => {
    const conjunto = new Set(missaoIds);
    if (ambosPreenchidos) {
      sessaoIds.forEach((id) => conjunto.add(id));
    }
    return conjunto.size;
  }, [missaoIds, sessaoIds, ambosPreenchidos]);

  const handleDistribuir = async () => {
    if (valSessao === 0 && valMissao === 0) {
      alert('Informe um valor diferente de zero em XP da Sessão ou XP da Missão.');
      return;
    }

    if (resumoDestinatarios.total === 0) {
      alert('Selecione pelo menos um jogador/personagem na lista correspondente para receber o XP.');
      return;
    }

    const agora = new Date();
    const dataHoraFormatada = `${agora.toLocaleDateString('pt-BR')} às ${agora.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    const descSessao = motivoSessao.trim() || 'XP da Sessão';
    const descMissao = motivoMissao.trim() || 'XP da Missão';

    const formatarSinal = (valor: number) =>
      valor > 0 ? `+ ${valor} XP` : `- ${Math.abs(valor)} XP`;

    setProcessando(true);
    try {
      const mapaAtualizados = new Map<string, Personagem>();
      let qtdAmbos = 0;
      let qtdSoSessao = 0;
      let qtdSoMissao = 0;

      for (const p of personagens) {
        if (p.tipo !== 'jogador') continue;
        const naSessao = sessaoSet.has(p.id);
        const naMissao = missaoSet.has(p.id);
        const recebeSessao = valSessao !== 0 && naSessao;
        const recebeMissao = valMissao !== 0 && (naMissao || (ambosPreenchidos && naSessao));

        if (!recebeSessao && !recebeMissao) continue;

        const delta = (recebeSessao ? valSessao : 0) + (recebeMissao ? valMissao : 0);
        if (delta === 0) continue;

        const saldoAnterior = Number(p.xp?.atual) || 0;
        const novoSaldo = Math.max(0, saldoAnterior + delta);

        const novasLinhasHistorico: string[] = [];
        if (recebeSessao) {
          novasLinhasHistorico.push(
            `${formatarSinal(valSessao)} (Sessão): ${descSessao} (${dataHoraFormatada} por Mestre ${usuarioAtual.nome})`
          );
        }
        if (recebeMissao) {
          novasLinhasHistorico.push(
            `${formatarSinal(valMissao)} (Missão): ${descMissao} (${dataHoraFormatada} por Mestre ${usuarioAtual.nome})`
          );
        }

        const atualizado: Personagem = {
          ...p,
          xp: {
            ...p.xp,
            atual: novoSaldo,
            historico:
              novasLinhasHistorico.join('\n') +
              (p.xp?.historico ? '\n' + p.xp.historico : ''),
          },
          updatedAt: agora.toISOString(),
        };

        await storageService.salvarPersonagem(atualizado);

        const partesLog: string[] = [];
        if (recebeSessao) partesLog.push(`Sessão (${formatarSinal(valSessao)}: ${descSessao})`);
        if (recebeMissao) partesLog.push(`Missão (${formatarSinal(valMissao)}: ${descMissao})`);

        storageService.registrarLogAlteracao({
          personagemId: p.id,
          personagemNome: p.nome,
          jogadorNome: p.jogador || p.usuarioNome || 'Jogador',
          tipo: 'xp',
          descricao: `Distribuição de XP: ${partesLog.join(' + ')}`,
          detalhes: `Saldo: ${saldoAnterior} XP -> ${novoSaldo} XP (Mestre: ${usuarioAtual.nome})`,
        });

        if (recebeSessao && recebeMissao) qtdAmbos += 1;
        else if (recebeSessao) qtdSoSessao += 1;
        else qtdSoMissao += 1;

        mapaAtualizados.set(p.id, atualizado);
      }

      const listaFinal = personagens.map((p) => mapaAtualizados.get(p.id) || p);
      onPersonagensAtualizados(listaFinal);

      const linhasResumo: string[] = [];
      if (qtdAmbos > 0) linhasResumo.push(`• Sessão + Missão (${formatarSinal(valSessao + valMissao)}): ${qtdAmbos} ficha(s)`);
      if (qtdSoSessao > 0) linhasResumo.push(`• Só Sessão (${formatarSinal(valSessao)}): ${qtdSoSessao} ficha(s)`);
      if (qtdSoMissao > 0) linhasResumo.push(`• Só Missão (${formatarSinal(valMissao)}): ${qtdSoMissao} ficha(s)`);

      alert(`✓ Sucesso!\nXP distribuído e sincronizado no banco de dados:\n${linhasResumo.join('\n')}`);
      onFechar();
    } finally {
      setProcessando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-[#120a0e] border border-[#8b0000] w-full max-w-xl rounded-sm shadow-2xl p-5 space-y-4 text-[#ded6cb] relative max-h-[92vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between border-b border-[#3b181b] pb-3">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#d4af37]" />
            <div>
              <h3 className="text-base sm:text-lg font-gothic font-bold text-[#d4af37] uppercase tracking-wider">
                Distribuir XP (Sessão &amp; Missão)
              </h3>
              <p className="text-xs text-[#a89f91] font-serif">
                Quem está na Sessão recebe Sessão (e Missão quando preenchida); quem está só na Missão recebe apenas XP da Missão.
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

        {/* Bloco 1: XP da Sessão (pré-carregado com 2 pontos) */}
        <div className="space-y-2.5 bg-[#180f14] border border-[#2d1217] p-3.5 rounded-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-gothic font-bold uppercase tracking-wider text-emerald-300">
              1. XP da Sessão
            </span>
            <span className="text-[10px] text-[#8e8273]">Pré-carregado: 2 pts</span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="w-full sm:w-32">
              <input
                type="number"
                value={xpSessao}
                onChange={(e) => setXpSessao(parseInt(e.target.value) || 0)}
                placeholder="Ex: 2"
                className="w-full bg-[#120a0e] border border-[#522228] focus:border-[#d4af37] px-3 py-1.5 text-base font-mono font-bold text-[#d4af37] rounded-xs focus:outline-hidden"
              />
            </div>
            <div className="flex-1">
              <input
                type="text"
                value={motivoSessao}
                onChange={(e) => setMotivoSessao(e.target.value)}
                placeholder="Identificação da sessão (opcional)"
                className="w-full bg-[#120a0e] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-[#ded6cb] rounded-xs focus:outline-hidden"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#251015]">
            <span className="text-[10px] uppercase font-bold text-[#8e8273] mr-1">Atalhos:</span>
            {[0, 1, 2, 3, 4, 5].map((num) => (
              <button
                key={`s_p_${num}`}
                type="button"
                onClick={() => setXpSessao(num)}
                className={`px-2 py-0.5 border text-xs font-mono font-bold rounded-xs cursor-pointer transition-colors ${
                  xpSessao === num
                    ? 'bg-emerald-800 border-emerald-400 text-white'
                    : 'bg-emerald-950/70 hover:bg-emerald-900 border-emerald-700/80 text-emerald-200'
                }`}
              >
                {num > 0 ? `+${num}` : '0'}
              </button>
            ))}
            <span className="text-zinc-600">|</span>
            {[-1, -2, -3].map((num) => (
              <button
                key={`s_m_${num}`}
                type="button"
                onClick={() => setXpSessao(num)}
                className={`px-2 py-0.5 border text-xs font-mono font-bold rounded-xs cursor-pointer transition-colors ${
                  xpSessao === num
                    ? 'bg-rose-800 border-rose-400 text-white'
                    : 'bg-rose-950/70 hover:bg-rose-900 border-rose-700/80 text-rose-200'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Bloco 2: XP da Missão */}
        <div className="space-y-2.5 bg-[#180f14] border border-[#2d1217] p-3.5 rounded-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-gothic font-bold uppercase tracking-wider text-[#d4af37]">
              2. XP da Missão
            </span>
            <span className="text-[10px] text-[#8e8273]">Deixe 0 se não houver bônus de missão</span>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="w-full sm:w-32">
              <input
                type="number"
                value={xpMissao}
                onChange={(e) => setXpMissao(parseInt(e.target.value) || 0)}
                placeholder="Ex: 3"
                className="w-full bg-[#120a0e] border border-[#522228] focus:border-[#d4af37] px-3 py-1.5 text-base font-mono font-bold text-[#d4af37] rounded-xs focus:outline-hidden"
              />
            </div>
            <div className="flex-1">
              <input
                type="text"
                value={motivoMissao}
                onChange={(e) => setMotivoMissao(e.target.value)}
                placeholder="Nome ou objetivo da missão (opcional)"
                className="w-full bg-[#120a0e] border border-[#3b181b] focus:border-[#d4af37] px-3 py-2 text-xs text-[#ded6cb] rounded-xs focus:outline-hidden"
              />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[#251015]">
            <span className="text-[10px] uppercase font-bold text-[#8e8273] mr-1">Atalhos:</span>
            {[0, 1, 2, 3, 4, 5, 8, 10].map((num) => (
              <button
                key={`m_p_${num}`}
                type="button"
                onClick={() => setXpMissao(num)}
                className={`px-2 py-0.5 border text-xs font-mono font-bold rounded-xs cursor-pointer transition-colors ${
                  xpMissao === num
                    ? 'bg-amber-700 border-amber-300 text-white'
                    : 'bg-[#251a0d] hover:bg-[#3a2812] border-amber-700/70 text-amber-200'
                }`}
              >
                {num > 0 ? `+${num}` : '0'}
              </button>
            ))}
            <span className="text-zinc-600">|</span>
            {[-1, -2, -3, -5].map((num) => (
              <button
                key={`m_m_${num}`}
                type="button"
                onClick={() => setXpMissao(num)}
                className={`px-2 py-0.5 border text-xs font-mono font-bold rounded-xs cursor-pointer transition-colors ${
                  xpMissao === num
                    ? 'bg-rose-800 border-rose-400 text-white'
                    : 'bg-rose-950/70 hover:bg-rose-900 border-rose-700/80 text-rose-200'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Aviso quando nenhuma presença prévia foi salva */}
        {(config.personagensSessaoIds || []).length === 0 &&
          (config.personagensMissaoIds || []).length === 0 && (
            <div className="p-2.5 bg-[#1b1216] border border-amber-700/60 rounded-xs flex items-center justify-between gap-2 text-[11px] text-amber-200">
              <span>
                Nenhum jogador está salvo em <strong>Jogadores da Sessão</strong> ainda. Você pode configurar as abas Sessão e Missão lá ou marcar abaixo.
              </span>
              {onAbrirJogadoresSessao && (
                <button
                  type="button"
                  onClick={onAbrirJogadoresSessao}
                  className="px-2 py-1 bg-amber-900/70 hover:bg-amber-800 border border-amber-600 rounded-xs text-[10px] font-bold uppercase shrink-0 flex items-center gap-1 cursor-pointer"
                >
                  <Users className="w-3 h-3" />
                  <span>Configurar</span>
                </button>
              )}
            </div>
          )}

        {/* Abas Sessão / Missão dos destinatários */}
        <div className="grid grid-cols-2 gap-1.5 bg-[#180f14] p-1 rounded-xs border border-[#3b181b]">
          <button
            type="button"
            onClick={() => setAbaLista('sessao')}
            className={`py-2 px-2 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              abaLista === 'sessao'
                ? 'bg-[#183823] text-emerald-200 border border-emerald-500/80'
                : 'text-[#a89f91] hover:text-white border border-transparent'
            }`}
          >
            <span>Sessão</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/40 text-emerald-300">
              {sessaoIds.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setAbaLista('missao')}
            className={`py-2 px-2 rounded-xs text-xs font-gothic font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              abaLista === 'missao'
                ? 'bg-[#3b280d] text-amber-200 border border-amber-500/80'
                : 'text-[#a89f91] hover:text-white border border-transparent'
            }`}
          >
            <span>Missão</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono bg-black/40 text-amber-300">
              {missaoTotalVisivel}
            </span>
          </button>
        </div>

        {abaLista === 'sessao' ? (
          <ListaSelecaoJogadores
            grupos={grupos}
            selecionadosIds={sessaoIds}
            onAlterarSelecionados={setSessaoIds}
            getDeltaXPPreview={calcularDeltaPersonagem}
            getBadgePersonagem={(id) => {
              if (!sessaoSet.has(id)) return null;
              if (ambosPreenchidos) return 'Sessão + Missão';
              return valSessao !== 0 ? 'Só Sessão' : null;
            }}
            mostrarSaldo
            titulo="Recebendo XP da Sessão"
          />
        ) : (
          <ListaSelecaoJogadores
            grupos={grupos}
            selecionadosIds={missaoIds}
            onAlterarSelecionados={setMissaoIds}
            bloqueadosIds={bloqueadosMissaoIds}
            getDeltaXPPreview={calcularDeltaPersonagem}
            getBadgePersonagem={(id) => {
              if (ambosPreenchidos && sessaoSet.has(id)) return 'Sessão + Missão';
              if (valMissao !== 0 && missaoSet.has(id)) return 'Só Missão';
              return null;
            }}
            mostrarSaldo
            titulo="Recebendo XP da Missão"
          />
        )}

        {/* Rodapé de Ações */}
        <div className="flex items-center justify-between pt-3 border-t border-[#3b181b] gap-2 flex-wrap">
          <div className="text-[11px] text-[#a89f91] flex flex-wrap items-center gap-x-2 gap-y-0.5">
            {resumoDestinatarios.ambos > 0 && (
              <span>
                <strong className="text-emerald-300">{resumoDestinatarios.ambos}</strong> Sessão + Missão ({valSessao + valMissao > 0 ? `+${valSessao + valMissao}` : valSessao + valMissao})
              </span>
            )}
            {resumoDestinatarios.soSessao > 0 && (
              <span>
                <strong className="text-emerald-400">{resumoDestinatarios.soSessao}</strong> Só Sessão ({valSessao > 0 ? `+${valSessao}` : valSessao})
              </span>
            )}
            {resumoDestinatarios.soMissao > 0 && (
              <span>
                <strong className="text-amber-300">{resumoDestinatarios.soMissao}</strong> Só Missão ({valMissao > 0 ? `+${valMissao}` : valMissao})
              </span>
            )}
            {resumoDestinatarios.total === 0 && (
              <span>Nenhuma ficha selecionada</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onFechar}
              disabled={processando}
              className="px-3 py-1.5 bg-[#1b1216] hover:bg-[#29161d] border border-[#3b181b] text-xs font-semibold text-[#a89f91] hover:text-white rounded-xs cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleDistribuir}
              disabled={processando || resumoDestinatarios.total === 0 || (valSessao === 0 && valMissao === 0)}
              className="px-4 py-1.5 bg-[#8b0000] hover:bg-[#a30d12] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-gothic font-bold uppercase tracking-wider rounded-xs flex items-center gap-1.5 cursor-pointer shadow-[0_0_10px_rgba(239,68,68,0.4)]"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{processando ? 'Aplicando...' : 'Aplicar XP'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
