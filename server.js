const net = require('net');
const { procesarComando } = require('./commands');
const { suscriptores } = require('./store');

const server = net.createServer((socket) => {
  console.log('¡Cliente conectado!');

  socket.on('data', (data) => {
    const mensaje = data.toString();
    procesarComando(socket, mensaje);
  });

  socket.on('end', () => {
    suscriptores.forEach((listaClientes) => listaClientes.delete(socket));
    console.log('Cliente desconectado');
  });

  socket.on('error', (err) => {
    if (err.code !== 'ECONNRESET') {
      console.error('Error en el socket:', err.message);
    }
  });
});

const PUERTO = 6379;
server.listen(PUERTO, () => {
  console.log(`🚀 Servidor Redis compatible con RESP escuchando en el puerto ${PUERTO}`);
});