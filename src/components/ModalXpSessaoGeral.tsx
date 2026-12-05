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
  const [processando, setProcessando] = useState(false);

  const idsValidosPersonagens = useMemo(
    () => new Set(personagens.filter((p) => p.tipo === 'jogador').map((p) => p.id)),
    [personagens]
  );

  // Vem automaticamente marcado com os jogadores/personagens salvos em "Jogadores da Sessão"
  const [selecionadosIds, setSelecionadosIds] = useState<string[]>(() =>
    (config.personagensSessaoIds || []).filter((id) => idsValidosPersonagens.has(id))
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

  const deltaTotal = (Number(xpSessao) || 0) + (Number(xpMissao) || 0);

  const handleDistribuir = async () => {
    const valSessao = Number(xpSessao) || 0;
    const valMissao = Number(xpMissao) || 0;

    if (valSessao === 0 && valMissao === 0) {
      alert('Informe um valor diferente de zero em XP da Sessão ou XP da Missão.');
      return;
    }

    if (selecionadosIds.length === 0) {
      alert('Selecione pelo menos um jogador/personagem para receber o XP.');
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

      for (const p of personagens) {
        if (!selecionadosIds.includes(p.id)) continue;

        const saldoAnterior = Number(p.xp?.atual) || 0;
        const novoSaldo = Math.max(0, saldoAnterior + valSessao + valMissao);

        const novasLinhasHistorico: string[] = [];
        if (valSessao !== 0) {
          novasLinhasHistorico.push(
            `${formatarSinal(valSessao)} (Sessão): ${descSessao} (${dataHoraFormatada} por Mestre ${usuarioAtual.nome})`
          );
        }
        if (valMissao !== 0) {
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
        if (valSessao !== 0) partesLog.push(`Sessão (${formatarSinal(valSessao)}: ${descSessao})`);
        if (valMissao !== 0) partesLog.push(`Missão (${formatarSinal(valMissao)}: ${descMissao})`);

        storageService.registrarLogAlteracao({
          personagemId: p.id,
          personagemNome: p.nome,
          jogadorNome: p.jogador || p.usuarioNome || 'Jogador',
          tipo: 'xp',
          descricao: `Distribuição de XP: ${partesLog.join(' + ')}`,
          detalhes: `Saldo: ${saldoAnterior} XP -> ${novoSaldo} XP (Mestre: ${usuarioAtual.nome})`,
        });

        mapaAtualizados.set(p.id, atualizado);
      }

      const listaFinal = personagens.map((p) => mapaAtualizados.get(p.id) || p);
      onPersonagensAtualizados(listaFinal);

      alert(
        `✓ Sucesso!\nXP distribuído (${formatarSinal(valSessao + valMissao)}) para ${selecionadosIds.length} ficha(s) selecionada(s) e sincronizado no banco de dados!`
      );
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
                Exclusivo Mestre: entregue XP de Sessão e XP de Missão juntos para os jogadores marcados.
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

        {/* Aviso quando não houver presença prévia marcada em Jogadores da Sessão */}
        {(config.personagensSessaoIds || []).length === 0 && (
          <div className="p-2.5 bg-[#1b1216] border border-amber-700/60 rounded-xs flex items-center justify-between gap-2 text-[11px] text-amber-200">
            <span>
              Nenhum jogador está salvo em <strong>Jogadores da Sessão</strong> ainda. Você pode configurar lá ou marcar diretamente abaixo.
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

        {/* Listagem agrupada por Jogador (já vinda com Jogadores da Sessão marcados) */}
        <ListaSelecaoJogadores
          grupos={grupos}
          selecionadosIds={selecionadosIds}
          onAlterarSelecionados={setSelecionadosIds}
          deltaXPPreview={deltaTotal}
          mostrarSaldo
          titulo="Recebendo XP (Pré-selecionados da Sessão)"
        />

        {/* Rodapé de Ações */}
        <div className="flex items-center justify-between pt-3 border-t border-[#3b181b] gap-2 flex-wrap">
          <div className="text-[11px] text-[#a89f91]">
            <span>Total por ficha: </span>
            <strong className={deltaTotal >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {deltaTotal > 0 ? `+${deltaTotal} XP` : `${deltaTotal} XP`}
            </strong>
            <span> ({selecionadosIds.length} ficha(s))</span>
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
              disabled={processando || selecionadosIds.length === 0 || (xpSessao === 0 && xpMissao === 0)}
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
