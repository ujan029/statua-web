export default function Resultados({ resultado }) {
  if (!resultado) return null

  const { vencedor, jogadores } = resultado
  const eliminados = jogadores.filter(j => j.eliminado)

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-8 gap-8">
      <h1 className="text-4xl font-bold">🏆 Fim de jogo!</h1>

      {vencedor ? (
        <div className="text-center">
          <p className="text-gray-400 mb-2">Vencedor</p>
          <p className="text-3xl font-bold text-yellow-400">{vencedor.nome}</p>
        </div>
      ) : (
        <p className="text-gray-400 text-xl">Todos foram eliminados!</p>
      )}

      <div className="bg-gray-800 rounded-xl p-6 w-full max-w-sm">
        <h3 className="font-semibold mb-3 text-gray-400">Todos os jogadores</h3>
        {jogadores.map((j, i) => (
          <div key={j.id} className="flex items-center justify-between py-2 border-b border-gray-700 last:border-0">
            <span className={j.eliminado ? 'line-through text-gray-500' : 'text-white'}>
              {j.nome}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${
              j.eliminado ? 'bg-red-900 text-red-300' : 'bg-green-900 text-green-300'
            }`}>
              {j.eliminado ? 'Eliminado' : 'Venceu'}
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={() => window.location.reload()}
        className="bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3 rounded-xl transition"
      >
        Jogar novamente
      </button>
    </div>
  )
}