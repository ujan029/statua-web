export default function Lobby({ codigoSala, jogadores, onIniciar }) {
  return (
    <div className="min-h-screen bg-gray-950 text-white p-8 flex flex-col gap-6 max-w-md mx-auto">
      <h2 className="text-2xl font-bold">Sala criada!</h2>

      <div className="bg-gray-800 rounded-xl p-6 text-center">
        <p className="text-gray-400 mb-2 text-sm">Código da sala</p>
        <p className="text-5xl font-mono font-bold tracking-widest text-violet-400">
          {codigoSala}
        </p>
        <p className="text-gray-500 text-xs mt-2">
          Compartilhe este código com os jogadores
        </p>
      </div>

      <div className="bg-gray-800 rounded-xl p-4">
        <h3 className="font-semibold mb-3">
          Jogadores ({jogadores.length})
        </h3>
        {jogadores.length === 0 ? (
          <p className="text-gray-500 text-sm">Aguardando jogadores...</p>
        ) : (
          jogadores.map(j => (
            <div key={j.id} className="py-1 text-sm text-gray-300">
              • {j.nome}
            </div>
          ))
        )}
      </div>

      <button
        onClick={onIniciar}
        disabled={jogadores.length === 0}
        className="bg-violet-600 hover:bg-violet-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-xl transition"
      >
        Iniciar jogo
      </button>
    </div>
  )
}