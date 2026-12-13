import { createHash, randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { isBookableSlot } from '../src/services/appointmentRules.mjs';

const catalog = JSON.parse(readFileSync(new URL('../src/services/catalog.json', import.meta.url), 'utf8'));
const limits = { body: 2048, petName: 60 };
const defaultOrigins = 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173';

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function send(response, status, value) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(value));
}

async function readDraft(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers['content-type'] ?? '')) {
    throw new RequestError(415, 'Envía los datos en formato JSON.');
  }
  if (Number(request.headers['content-length']) > limits.body) {
    throw new RequestError(413, 'La solicitud es demasiado grande.');
  }
  let body = '';
  request.setEncoding('utf8');
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > limits.body) throw new RequestError(413, 'La solicitud es demasiado grande.');
  }
  try {
    return JSON.parse(body);
  } catch {
    throw new RequestError(400, 'Los datos de la solicitud no son válidos.');
  }
}

function validate(value) {
  const provider = catalog.find(({ id }) => id === value?.providerId);
  const petName = typeof value?.petName === 'string' ? value.petName.trim() : '';
  const { species, date, time } = value ?? {};
  if (!provider || !petName || petName.length > limits.petName || !['perro', 'gato'].includes(species)) {
    throw new RequestError(400, 'Revisa el proveedor, la mascota y la especie.');
  }
  if (!isBookableSlot(date, time)) {
    throw new RequestError(400, 'Selecciona un horario futuro de lunes a sábado.');
  }
  return { provider, date, time, petName, species };
}

export function createAppointmentServer({
  databasePath = process.env.APPOINTMENTS_DB || 'data/appointments.sqlite',
  origins = process.env.CORS_ORIGINS || defaultOrigins,
} = {}) {
  if (databasePath !== ':memory:') mkdirSync(dirname(resolve(databasePath)), { recursive: true });
  const database = new DatabaseSync(databasePath);
  database.exec(`
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS appointments (
      id TEXT PRIMARY KEY, owner TEXT NOT NULL, providerId TEXT NOT NULL, providerName TEXT NOT NULL,
      date TEXT NOT NULL, time TEXT NOT NULL, petName TEXT NOT NULL, species TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pendiente',
      UNIQUE (providerId, date, time)
    );
    CREATE INDEX IF NOT EXISTS appointments_owner ON appointments (owner);
  `);
  const fields = 'id, providerId, providerName, date, time, petName, species, status';
  const list = database.prepare(`SELECT ${fields} FROM appointments WHERE owner = ? ORDER BY rowid DESC`);
  const ownSlot = database.prepare(`SELECT ${fields} FROM appointments WHERE owner = ? AND providerId = ? AND date = ? AND time = ?`);
  const insert = database.prepare(`
    INSERT INTO appointments (id, owner, providerId, providerName, date, time, petName, species)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (providerId, date, time) DO NOTHING
  `);
  const allowedOrigins = new Set(origins.split(',').map((origin) => origin.trim()).filter(Boolean));

  const server = createServer(async (request, response) => {
    try {
      const origin = request.headers.origin;
      if (origin) {
        response.setHeader('Vary', 'Origin');
        if (!allowedOrigins.has(origin)) throw new RequestError(403, 'Este origen no tiene acceso.');
        response.setHeader('Access-Control-Allow-Origin', origin);
      }
      const path = new URL(request.url, 'http://localhost').pathname;
      if (path === '/api/health' && request.method === 'GET') return send(response, 200, { status: 'ok' });
      if (path !== '/api/appointments') throw new RequestError(404, 'No encontramos ese recurso.');
      if (request.method === 'OPTIONS') {
        response.writeHead(204, {
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        });
        return response.end();
      }
      const token = /^Bearer ([a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12})$/.exec(request.headers.authorization ?? '')?.[1];
      if (!token) throw new RequestError(401, 'Falta el identificador de la sesión.');
      const owner = createHash('sha256').update(token).digest('hex');
      if (request.method === 'GET') return send(response, 200, list.all(owner));
      if (request.method !== 'POST') {
        response.setHeader('Allow', 'GET, POST, OPTIONS');
        throw new RequestError(405, 'Método no disponible.');
      }

      const { provider, date, time, petName, species } = validate(await readDraft(request));
      const appointment = {
        id: randomUUID(), providerId: provider.id, providerName: provider.name, date, time, petName, species, status: 'pendiente',
      };
      const { changes } = insert.run(appointment.id, owner, provider.id, provider.name, date, time, petName, species);
      if (changes) return send(response, 201, appointment);
      const existing = ownSlot.get(owner, provider.id, date, time);
      if (existing?.petName === petName && existing.species === species) return send(response, 200, existing);
      throw new RequestError(409, 'Ese horario ya está reservado. Selecciona otra hora.');
    } catch (error) {
      if (error instanceof RequestError) return send(response, error.status, { message: error.message });
      console.error('Error de la API de citas:', error.message);
      send(response, 500, { message: 'No fue posible completar tu solicitud.' });
    }
  });
  server.once('close', () => database.close());
  return server;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3001);
  createAppointmentServer().listen(port, '0.0.0.0', () => console.log('PetCare API en el puerto ' + port));
}
