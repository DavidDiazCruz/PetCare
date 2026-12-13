import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import test from 'node:test';
import { createAppointmentServer } from './index.mjs';

test('guarda las tres categorías, aísla historiales y evita horarios duplicados', async (t) => {
  const server = createAppointmentServer({ databasePath: ':memory:' }).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  const first = randomUUID();
  const second = randomUUID();

  function send(token, draft, origin) {
    return fetch(base + '/appointments', {
      method: draft ? 'POST' : 'GET',
      headers: {
        Authorization: 'Bearer ' + token,
        ...(draft ? { 'Content-Type': 'application/json' } : {}),
        ...(origin ? { Origin: origin } : {}),
      },
      body: draft ? JSON.stringify(draft) : undefined,
    });
  }

  const draft = { providerId: 'san-jose', date: '2099-10-12', time: '10:00', petName: 'Max', species: 'perro' };
  assert.equal((await fetch(base + '/health')).status, 200);
  assert.equal((await fetch(base + '/appointments')).status, 401);
  assert.equal((await send(first, draft, 'https://forbidden.example')).status, 403);
  assert.equal((await send(first, { ...draft, date: '2099-02-30' })).status, 400);

  for (const providerId of ['san-jose', 'spa-canino', 'paseo-mascotas']) {
    const response = await send(first, { ...draft, providerId });
    assert.equal(response.status, 201);
    assert.equal((await response.json()).status, 'pendiente');
  }
  assert.equal((await send(first, draft)).status, 200);
  assert.equal((await send(second, draft)).status, 409);
  assert.equal((await (await send(first)).json()).length, 3);
  assert.deepEqual(await (await send(second)).json(), []);
});
