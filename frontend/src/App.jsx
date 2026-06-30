import { useState, useEffect } from 'react'
import { socket } from './socket'
import Lobby from './components/Lobby'
import Playlist from './components/Playlist'
import Resultados from './components/Resultados'

export default function App() {
  const [tela, setTela] = useState('lobby')      // lobby | playlist | jogo | resultados
  const [codigoSala, setCodigoSala] = useState('')
  const [jogadores, setJogadores] = useState([])
  const [rodada, setRodada] = useState(0)
  const [statusMusica, setStatusMusica] = useState('parado') // tocando | parado
  const [resultado, setResultado] = useState(null)

  useEffect(() => {
    socket.connect()

    socket.on('jogadores-atualizados', setJogadores)

    socket.on('jogo-iniciado', ({ rodada }) => {
      setRodada(rodada)
      setStatusMusica('tocando')
      setTela('jogo')
    })

    socket.on('musica-parou', () => setStatusMusica('parado'))

    socket.on('proxima-rodada', ({ rodada, jogadores }) => {
      setRodada(rodada)
      setJogadores(jogadores)
      setStatusMusica('tocando')
    })

    socket.on('jogador-eliminado', ({ jogadores }) => setJogadores(jogadores))

    socket.on('tempo-expirou', () => {
      // Servidor sinaliza que o tempo de detecção acabou — host pode avançar
    })

    socket.on('fim-de-jogo', (dados) => {
      setResultado(dados)
      setTela('resultados')
    })

    return () => socket.disconnect()
  }, [])

  function criarSala() {
    socket.emit('criar-sala', ({ codigo }) => {
      setCodigoSala(codigo)
      setTela('playlist')
    })
  }

  function iniciarJogo() {
    socket.emit('iniciar-jogo', { codigo: codigoSala })
  }

  function proximaRodada() {
    socket.emit('proxima-rodada', { codigo: codigoSala })
  }

  if (tela === 'lobby') {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center gap-6">
        <h1 className="text-5xl font-bold tracking-tight">🗿 Statua</h1>
        <p className="text-gray-400 text-lg">O jogo das estátuas em tempo real</p>
        <button
          onClick={criarSala}
          className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3 rounded-xl text-lg transition"
        >
          Criar nova sala
        </button>
      </div>
    )
  }

  if (tela === 'playlist') {
    return (
      <Playlist
        codigoSala={codigoSala}
        jogadores={jogadores}
        onIniciar={iniciarJogo}
      />
    )
  }

  if (tela === 'jogo') {
    const ativos = jogadores.filter(j => !j.eliminado)
    const eliminados = jogadores.filter(j => j.eliminado)

    return (
      <div className="min-h-screen bg-gray-950 text-white p-6 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Rodada {rodada}</h2>
          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
            statusMusica === 'tocando'
              ? 'bg-green-600 text-white'
              : 'bg-red-600 text-white animate-pulse'
          }`}>
            {statusMusica === 'tocando' ? '▶ Tocando' : '⏸ PAROU! Congele!'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-800 rounded-xl p-4">
            <h3 className="text-green-400 font-semibold mb-3">
              Na disputa ({ativos.length})
            </h3>
            {ativos.map(j => (
              <div key={j.id} className="py-1 text-sm">{j.nome}</div>
            ))}
          </div>
          <div className="bg-gray-800 rounded-xl p-4">
            <h3 className="text-red-400 font-semibold mb-3">
              Eliminados ({eliminados.length})
            </h3>
            {eliminados.map(j => (
              <div key={j.id} className="py-1 text-sm line-through text-gray-500">
                {j.nome}
              </div>
            ))}
          </div>
        </div>

        {statusMusica === 'parado' && (
          <button
            onClick={proximaRodada}
            className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-6 py-3 rounded-xl transition"
          >
            Próxima rodada →
          </button>
        )}
      </div>
    )
  }

  if (tela === 'resultados') {
    return <Resultados resultado={resultado} />
  }
}