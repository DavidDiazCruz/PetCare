import { beforeEach, expect, it } from 'vitest';
import { appointmentService } from './appointmentService';
import type { AppointmentDraft } from '../types/appointment';

const draft: AppointmentDraft = {
  providerId: 'spa-canino', date: '2099-10-12', time: '10:00', petName: 'Max', species: 'perro',
};

beforeEach(() => localStorage.clear());

it('guarda citas pendientes en el modo local y bloquea un segundo uso del horario', async () => {
  const saved = await appointmentService.create(draft);
  expect(saved).toMatchObject({ providerName: 'Peluquería Spa Canino', status: 'pendiente' });
  expect(await appointmentService.list()).toEqual([saved]);
  await expect(appointmentService.create(draft)).rejects.toThrow('horario ya está reservado');
});

it('valida los datos obligatorios', async () => {
  await expect(appointmentService.create({ ...draft, petName: ' ' })).rejects.toThrow('campos obligatorios');
  expect(await appointmentService.list()).toEqual([]);
});
