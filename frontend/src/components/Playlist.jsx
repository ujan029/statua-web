import { useState, useRef } from 'react'
import Lobby from './Lobby'

export default function Playlist({ codigoSala, jogadores, onIniciar }) {
  const [musicas, setMusicas] = useState([])
  const [tocandoIndex, setTocandoIndex] = useState(null)
  const audioRef = useRef(null)

  function carregarArquivos(e) {
    const arquivos = Array.from(e.target.files)
    const novas = arquivos.map(f => ({
      nome: f.name.replace(/\\.[^/.]+$/, ''), // remove extensão
      url: URL.createObjectURL(f)
    }))
    setMusicas(prev => [...prev, ...novas])
  }

  function tocarMusica(index) {
    setTocandoIndex(index)
    if (audioRef.current) {
      audioRef.current.src = musicas[index].url
      audioRef.current.play()
    }
  }

  function pararMusica() {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
    }
    setTocandoIndex(null)
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6 max-w-lg mx-auto flex flex-col gap-6">
      <audio ref={audioRef} />

      <div className="bg-gray-800 rounded-xl p-4 text-center">
        <p className="text-gray-400 text-sm mb-1">Código da sala</p>
        <p className="text-3xl font-mono font-bold text-violet-400">{codigoSala}</p>
      </div>

      <div>
        <h2 className="text-xl font-bold mb-3">Playlist</h2>
        <label className="block bg-violet-600 hover:bg-violet-500 text-white text-center font-semibold py-3 rounded-xl cursor-pointer transition">
          + Adicionar músicas
          <input
            type="file"
            accept="audio/*"
            multiple
            onChange={carregarArquivos}
            className="hidden"
          />
        </label>
      </div>

      {musicas.length > 0 && (
        <div className="bg-gray-800 rounded-xl overflow-hidden">
          {musicas.map((m, i) => (
            <div
              key={i}
              className={`flex items-center justify-between p-3 border-b border-gray-700 last:border-0 ${
                tocandoIndex === i ? 'bg-violet-900/40' : ''
              }`}
            >
              <span className="text-sm truncate flex-1">
                {tocandoIndex === i ? '▶ ' : ''}{m.nome}
              </span>
              <button
                onClick={() => tocandoIndex === i ? pararMusica() : tocarMusica(i)}
                className="text-xs text-violet-400 hover:text-violet-300 ml-3"
              >
                {tocandoIndex === i ? 'Parar' : 'Tocar'}
              </button>
            </div>
          ))}
        </div>
      )}

      <Lobby codigoSala={codigoSala} jogadores={jogadores} onIniciar={onIniciar} />
    </div>
  )
}