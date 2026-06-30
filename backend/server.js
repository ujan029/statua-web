const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')

// ─── Configuração inicial ─────────────────────────────────────────────────────

const app = express()
app.use(cors())
app.use(express.json())

const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: '*' }
})

// ─── Estado do jogo em memória ────────────────────────────────────────────────

// Cada sala tem: { host, jogadores, status, rodada, timerId }
const salas = new Map()

// ─── Utilitários ──────────────────────────────────────────────────────────────

function gerarCodigo() {
  // Gera um código de 4 letras maiúsculas, ex: "K7BF"
  return Math.random().toString(36).substring(2, 6).toUpperCase()
}

function agendarParada(codigoSala) {
  const sala = salas.get(codigoSala)
  if (!sala) return

  // Para a música em algum momento entre 5 e 15 segundos
  const tempoAleatorio = Math.floor(Math.random() * 10000) + 5000

  sala.timerId = setTimeout(() => {
    const salaAtual = salas.get(codigoSala)
    if (!salaAtual || salaAtual.status !== 'tocando') return

    salaAtual.status = 'parado'

    // Avisa todos que a música parou — jogadores devem congelar
    io.to(codigoSala).emit('musica-parou')

    // Após 3 segundos fecha a janela de detecção e avisa o host
    setTimeout(() => {
      const s = salas.get(codigoSala)
      if (s && s.status === 'parado') {
        io.to(codigoSala).emit('tempo-expirou')
      }
    }, 3000)
  }, tempoAleatorio)
}

// ─── Eventos Socket.io ────────────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log('Novo cliente conectado:', socket.id)

  // Host cria uma sala nova
  socket.on('criar-sala', (callback) => {
    const codigo = gerarCodigo()
    salas.set(codigo, {
      host: socket.id,
      jogadores: [],
      status: 'aguardando',
      rodada: 0,
      timerId: null
    })
    socket.join(codigo)
    socket.data.codigoSala = codigo

    console.log(`Sala criada: ${codigo}`)
    callback({ codigo })
  })

  // Jogador entra em uma sala existente
  socket.on('entrar-sala', ({ codigo, nome }, callback) => {
    const sala = salas.get(codigo)

    if (!sala) {
      return callback({ erro: 'Sala não encontrada. Verifique o código.' })
    }
    if (sala.status !== 'aguardando') {
      return callback({ erro: 'Este jogo já começou.' })
    }

    const jogador = { id: socket.id, nome, eliminado: false }
    sala.jogadores.push(jogador)
    socket.join(codigo)
    socket.data.codigoSala = codigo

    // Avisa todos na sala sobre o novo jogador
    io.to(codigo).emit('jogadores-atualizados', sala.jogadores)
    callback({ sucesso: true, jogadores: sala.jogadores })
  })

  // Host inicia o jogo
  socket.on('iniciar-jogo', ({ codigo }) => {
    const sala = salas.get(codigo)
    if (!sala || sala.host !== socket.id) return
    if (sala.jogadores.length === 0) return

    sala.status = 'tocando'
    sala.rodada = 1

    io.to(codigo).emit('jogo-iniciado', { rodada: sala.rodada })
    agendarParada(codigo)
  })

  // Jogador (mobile) detectou movimento enquanto a música estava parada
  socket.on('movimento-detectado', ({ codigo }) => {
    const sala = salas.get(codigo)
    if (!sala || sala.status !== 'parado') return

    const jogador = sala.jogadores.find(j => j.id === socket.id)
    if (!jogador || jogador.eliminado) return

    jogador.eliminado = true
    io.to(codigo).emit('jogador-eliminado', {
      id: socket.id,
      nome: jogador.nome,
      jogadores: sala.jogadores
    })
  })

  // Host avança para a próxima rodada (ou encerra o jogo)
  socket.on('proxima-rodada', ({ codigo }) => {
    const sala = salas.get(codigo)
    if (!sala || sala.host !== socket.id) return

    const ativos = sala.jogadores.filter(j => !j.eliminado)

    if (ativos.length <= 1) {
      // Apenas um jogador sobrou — fim de jogo
      io.to(codigo).emit('fim-de-jogo', {
        vencedor: ativos[0] || null,
        jogadores: sala.jogadores
      })
      salas.delete(codigo)
    } else {
      // Continua o jogo com nova rodada
      sala.status = 'tocando'
      sala.rodada++
      io.to(codigo).emit('proxima-rodada', {
        rodada: sala.rodada,
        jogadores: sala.jogadores
      })
      agendarParada(codigo)
    }
  })

  // Trata desconexão de qualquer cliente
  socket.on('disconnect', () => {
    const codigo = socket.data.codigoSala
    if (!codigo) return

    const sala = salas.get(codigo)
    if (!sala) return

    if (sala.host === socket.id) {
      // Host saiu — encerra a sala
      clearTimeout(sala.timerId)
      io.to(codigo).emit('host-desconectou')
      salas.delete(codigo)
    } else {
      // Jogador saiu — remove da lista
      sala.jogadores = sala.jogadores.filter(j => j.id !== socket.id)
      io.to(codigo).emit('jogadores-atualizados', sala.jogadores)
    }
  })
})

// ─── Rota de saúde (útil para o Railway saber que o servidor está vivo) ────────

app.get('/', (req, res) => {
  res.json({ status: 'ok', salas: salas.size })
})

// ─── Inicializa o servidor ─────────────────────────────────────────────────────

const PORTA = process.env.PORT || 3001
server.listen(PORTA, () => {
  console.log(`🎵 Servidor Statua rodando na porta ${PORTA}`)
})