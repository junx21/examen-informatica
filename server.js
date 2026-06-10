import express from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'parcelas.json');

const transitions = {
  arar: {
    from: 'sin cultivar',
    to: 'arada',
    success: (name) => `La parcela ${name} ha sido arada.`,
    error: 'No se puede arar una parcela que no esta sin cultivar.'
  },
  sembrar: {
    from: 'arada',
    to: 'sembrada',
    success: (name) => `La parcela ${name} ha sido sembrada.`,
    error: 'No se puede sembrar una parcela que no ha sido arada.'
  },
  cultivar: {
    from: 'sembrada',
    to: 'cultivada',
    success: (name) => `La parcela ${name} ha sido cultivada.`,
    error: 'No se puede cultivar una parcela que no ha sido sembrada.'
  }
};

async function readParcels() {
  const content = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(content);
}

async function writeParcels(parcelas) {
  await fs.writeFile(DATA_FILE, JSON.stringify(parcelas, null, 2), 'utf8');
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/parcelas', async (_req, res) => {
  try {
    const parcelas = await readParcels();
    res.json(parcelas);
  } catch (_error) {
    res.status(500).json({ error: 'No se pudieron cargar las parcelas.' });
  }
});

app.post('/actividad', async (req, res) => {
  try {
    const { id, actividad } = req.body;
    const rule = transitions[actividad];

    if (!Number.isInteger(id) || !rule) {
      return res.status(400).json({ error: 'Datos de actividad no validos.' });
    }

    const parcelas = await readParcels();
    const parcela = parcelas.find((item) => item.id === id);

    if (!parcela) {
      return res.status(404).json({ error: 'Parcela no encontrada.' });
    }

    if (parcela.estado !== rule.from) {
      return res.status(400).json({ error: rule.error });
    }

    parcela.estado = rule.to;
    parcela.historial.push({
      actividad,
      fecha: new Date().toISOString(),
      estadoResultante: rule.to
    });

    await writeParcels(parcelas);
    res.json({
      mensaje: rule.success(parcela.nombre),
      parcelas
    });
  } catch (_error) {
    res.status(500).json({ error: 'No se pudo registrar la actividad.' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
