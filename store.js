const fs = require('fs');

const DB_FILE = './dump.json';
const store = new Map();
const suscriptores = new Map();

// Cargar datos previos si existen
if (fs.existsSync(DB_FILE)) {
  try {
    const rawData = fs.readFileSync(DB_FILE, 'utf-8');
    const parsedData = JSON.parse(rawData);
    Object.entries(parsedData).forEach(([key, val]) => store.set(key, val));
    console.log('📂 Datos cargados desde el archivo de persistencia.');
  } catch (err) {
    console.error('Error al cargar la base de datos previa:', err.message);
  }
}

function guardarEnDisco() {
  const objData = Object.fromEntries(store);
  fs.writeFile(DB_FILE, JSON.stringify(objData, null, 2), (err) => {
    if (err) console.error('Error al guardar datos:', err.message);
  });
}

module.exports = {
  store,
  suscriptores,
  guardarEnDisco
};