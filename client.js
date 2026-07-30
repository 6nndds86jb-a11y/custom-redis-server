const net = require('net');

// Nos conectamos a nuestro servidor Redis en el puerto 6379
const client = net.connect({ port: 6379, host: '127.0.0.1' }, () => {
  console.log('⚡ Conectado al servidor Redis');

  // Enviamos varios comandos de prueba en formato RESP
  client.write('*3\r\n$3\r\nSET\r\n$7\r\nusuario\r\n$5\r\nJahja\r\n');
  
  setTimeout(() => {
    client.write('*2\r\n$3\r\nGET\r\n$7\r\nusuario\r\n');
  }, 500);

  setTimeout(() => {
    client.write('*1\r\n$4\r\nPING\r\n');
  }, 1000);
});

// Escuchamos la respuesta que nos devuelve el servidor
client.on('data', (data) => {
  console.log('📩 Respuesta del servidor:\n' + data.toString());
});

client.on('end', () => {
  console.log('🔌 Desconectado del servidor');
});