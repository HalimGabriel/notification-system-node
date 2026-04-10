const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const Redis = require('ioredis');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Conecta no Redis
const redis = new Redis({
    host: 'localhost',
    port: 6379
});

// Inscreve no canal "notifications" do Redis
redis.subscribe('notifications', (err) => {
    if (err) {
        console.error('Erro ao conectar no Redis:', err);
    } else {
        console.log('Inscrito no canal notifications do Redis');
    }
});

// Quando chegar mensagem do Redis, manda pra todos os clientes conectados
redis.on('message', (channel, message) => {
    console.log('Mensagem recebida do Redis:', message);
    io.emit('notification', JSON.parse(message));
});

// Quando conectar via WebSocket
io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    socket.on('disconnect', () => {
        console.log('Cliente desconectado:', socket.id);
    });
});

// Sobe o servidor na porta 3000
server.listen(3000, () => {
    console.log('Gateway rodando na porta 3000');
});