import { io } from 'socket.io-client'

// Em produção, troque pela URL do seu servidor no Railway
const URL = import.meta.env.VITE_SERVER_URL || '<http://localhost:3001>'

export const socket = io(URL, { autoConnect: false })