# 🚀 Custom Redis Server in Node.js (RESP Protocol)

Un servidor TCP in-memory compatible con el protocolo oficial de **Redis (RESP)**, construido desde cero en Node.js sin dependencias externas.

## 🛠️ Características

* **Protocolo RESP:** Compatible con el estándar de comunicación oficial de Redis.
* **Persistencia Async:** Carga y guardado en disco (`dump.json`) sin bloquear el Event Loop.
* **Pub/Sub System:** Mensajería en tiempo real mediante patrones de suscripción por canales.
* **Arquitectura Modular:** Separación clara entre socket TCP, parser de comandos y capa de almacenamiento.

## 💻 Comandos Soportados

| Comando | Descripción |
| :--- | :--- |
| `PING` | Comprueba la conectividad con el servidor (`PONG`). |
| `SET key val` | Guarda un par clave-valor en memoria y en disco. |
| `GET key` | Recupera el valor asignado a una clave. |
| `DEL key` | Elimina una clave de la base de datos. |
| `EXISTS key` | Verifica la existencia de una clave. |
| `EXPIRE key sec` | Establece un tiempo de vida (TTL) para una clave. |
| `SUBSCRIBE channel` | Suscribe al cliente a un canal de mensajes. |
| `PUBLISH channel msg` | Publica un mensaje a todos los suscriptores del canal. |

## 🚀 Instalación y Uso

1. Clonar el repositorio:
   ```bash
   git clone <tu-repositorio-url>
   cd redis-clone