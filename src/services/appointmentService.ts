import type { Appointment, AppointmentDraft } from '../types/appointment';
import { isBookableSlot } from './appointmentRules.mjs';
import { catalogService } from './catalogService';

const configuredOrigin = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
const api = configuredOrigin ? configuredOrigin + '/api' : import.meta.env.MODE === 'development' ? '/api' : '';
const appointmentKey = 'petcare-web.appointments.v1';
const sessionKey = 'petcare-web.session.v1';

function session() {
  const existing = localStorage.getItem(sessionKey);
  if (existing) return existing;
  const key = crypto.randomUUID();
  localStorage.setItem(sessionKey, key);
  return key;
}

async function request<T>(options?: { body: AppointmentDraft }): Promise<T> {
  const response = await fetch(api + '/appointments', {
    method: options ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + session(),
      ...(options ? { 'Content-Type': 'application/json' } : {}),
    },
    body: options ? JSON.stringify(options.body) : undefined,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result === null) {
    throw new Error(result?.message ?? 'El servicio de citas no está disponible. Inténtalo de nuevo.');
  }
  return result as T;
}

function listLocal(): Appointment[] {
  return JSON.parse(localStorage.getItem(appointmentKey) ?? '[]') as Appointment[];
}

export const appointmentService = {
  async list(): Promise<Appointment[]> {
    return api ? request<Appointment[]>() : listLocal();
  },

  async create(draft: AppointmentDraft): Promise<Appointment> {
    if (api) return request<Appointment>({ body: draft });
    const provider = catalogService.get(draft.providerId);
    const petName = draft.petName.trim();
    if (!provider || !petName) throw new Error('Completa los campos obligatorios.');
    if (petName.length > 60 || !['perro', 'gato'].includes(draft.species)) throw new Error('Revisa el nombre y la especie de tu mascota.');
    if (!isBookableSlot(draft.date, draft.time)) throw new Error('Selecciona un horario futuro de lunes a sábado.');
    const previous = listLocal();
    if (previous.some((item) => item.providerId === draft.providerId && item.date === draft.date && item.time === draft.time)) {
      throw new Error('Ese horario ya está reservado. Selecciona otra hora.');
    }
    const appointment: Appointment = { ...draft, petName, id: crypto.randomUUID(), providerName: provider.name, status: 'pendiente' };
    localStorage.setItem(appointmentKey, JSON.stringify([appointment, ...previous]));
    return appointment;
  },
};
