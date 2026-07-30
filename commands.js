const { store, suscriptores, guardarEnDisco } = require('./store');

// --- Helper Funciones de Formato RESP ---
function toSimpleString(str) {
  return `+${str}\r\n`;
}

function toError(str) {
  return `-${str}\r\n`;
}

function toInteger(num) {
  return `:${num}\r\n`;
}

function toBulkString(str) {
  if (str === null || str === undefined) return '$-1\r\n';
  return `$${Buffer.byteLength(str)}\r\n${str}\r\n`;
}

// --- Parser del Protocolo RESP ---
function parseRESP(bufferStr) {
  // Si el cliente envía texto plano tradicional (ej: PowerShell), lo aceptamos
  if (!bufferStr.startsWith('*')) {
    return bufferStr.trim().split(/\s+/);
  }

  // Si es un Array RESP (*num_elementos)
  const lineas = bufferStr.split('\r\n');
  const partes = [];

  for (let i = 1; i < lineas.length; i++) {
    // Si la línea empieza por $ es la longitud de la cadena, la siguiente es el valor
    if (lineas[i].startsWith('$')) {
      if (lineas[i + 1] !== undefined) {
        partes.push(lineas[i + 1]);
        i++; // Saltar la línea del valor
      }
    }
  }

  return partes;
}

function procesarComando(socket, rawData) {
  const partes = parseRESP(rawData);
  if (partes.length === 0) return;

  const comando = partes[0].toUpperCase();

  switch (comando) {
    case 'PING':
      socket.write(toSimpleString('PONG'));
      break;

    case 'SET':
      if (partes.length < 3) {
        socket.write(toError('ERR wrong number of arguments for \'set\' command'));
      } else {
        const clave = partes[1];
        const valor = partes.slice(2).join(' ');
        store.set(clave, valor);
        guardarEnDisco();
        socket.write(toSimpleString('OK'));
      }
      break;

    case 'GET':
      if (partes.length < 2) {
        socket.write(toError('ERR wrong number of arguments for \'get\' command'));
      } else {
        const clave = partes[1];
        if (store.has(clave)) {
          socket.write(toBulkString(store.get(clave)));
        } else {
          socket.write(toBulkString(null)); // RESP Null Bulk String ($-1)
        }
      }
      break;

    case 'DEL':
      if (partes.length < 2) {
        socket.write(toError('ERR wrong number of arguments for \'del\' command'));
      } else {
        const clave = partes[1];
        const borrado = store.delete(clave);
        if (borrado) guardarEnDisco();
        socket.write(toInteger(borrado ? 1 : 0));
      }
      break;

    case 'EXISTS':
      if (partes.length < 2) {
        socket.write(toError('ERR wrong number of arguments for \'exists\' command'));
      } else {
        const clave = partes[1];
        const existe = store.has(clave);
        socket.write(toInteger(existe ? 1 : 0));
      }
      break;

    case 'EXPIRE':
      if (partes.length < 3) {
        socket.write(toError('ERR wrong number of arguments for \'expire\' command'));
      } else {
        const clave = partes[1];
        const segundos = parseInt(partes[2], 10);

        if (isNaN(segundos)) {
          socket.write(toError('ERR value is not an integer or out of range'));
        } else if (!store.has(clave)) {
          socket.write(toInteger(0));
        } else {
          setTimeout(() => {
            store.delete(clave);
            guardarEnDisco();
            console.log(`⏱️ Clave "${clave}" ha caducado.`);
          }, segundos * 1000);

          socket.write(toInteger(1));
        }
      }
      break;

    case 'SUBSCRIBE':
      if (partes.length < 2) {
        socket.write(toError('ERR wrong number of arguments for \'subscribe\' command'));
      } else {
        const canal = partes[1];
        if (!suscriptores.has(canal)) {
          suscriptores.set(canal, new Set());
        }
        suscriptores.get(canal).add(socket);
        socket.write(toSimpleString(`SUBSCRIBED to ${canal}`));
      }
      break;

    case 'PUBLISH':
      if (partes.length < 3) {
        socket.write(toError('ERR wrong number of arguments for \'publish\' command'));
      } else {
        const canal = partes[1];
        const contenido = partes.slice(2).join(' ');

        if (suscriptores.has(canal)) {
          const listaClientes = suscriptores.get(canal);
          listaClientes.forEach((clienteSocket) => {
            clienteSocket.write(toSimpleString(`[${canal}]: ${contenido}`));
          });
          socket.write(toInteger(listaClientes.size));
        } else {
          socket.write(toInteger(0));
        }
      }
      break;

    default:
      socket.write(toError(`ERR unknown command '${comando}'`));
      break;
  }
}

module.exports = { procesarComando };