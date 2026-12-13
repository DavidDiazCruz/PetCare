import { CalendarDays, PawPrint } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { appointmentSlots, isBookableSlot } from '../services/appointmentRules.mjs';
import { categoryTitle } from '../services/catalogService';
import type { AppointmentDraft, PetSpecies, Provider } from '../types/appointment';

const localDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'America/Bogota', year: 'numeric', month: '2-digit', day: '2-digit',
});
const slotFormat = new Intl.DateTimeFormat('es-CO', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
const slots = appointmentSlots.map((value) => ({
  value, label: slotFormat.format(new Date('2000-01-01T' + value + ':00Z')),
}));

interface Props {
  provider: Provider;
  onSubmit: (draft: AppointmentDraft) => Promise<unknown>;
}

export function AppointmentForm({ provider, onSubmit }: Props) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState<PetSpecies>('perro');
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [error, setError] = useState('');
  const today = localDate.format(new Date());

  async function reserve(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== 'idle') return;
    if (!petName.trim()) {
      setError('Escribe el nombre de tu mascota.');
      return;
    }
    if (!isBookableSlot(date, time)) {
      setError('Selecciona un horario futuro de lunes a sábado.');
      return;
    }
    setStatus('saving');
    setError('');
    try {
      await onSubmit({ providerId: provider.id, date, time, petName: petName.trim(), species });
      setStatus('saved');
    } catch (reason) {
      setStatus('idle');
      setError(reason instanceof Error && reason.message !== 'Failed to fetch' ? reason.message : 'No pudimos conectar con el servicio de citas. Inténtalo de nuevo.');
    }
  }

  return (
    <main className="content appointment-screen" id="contenido">
      <a className="back-link" href={'#/detalle/' + provider.id}>‹ Cancelar solicitud de cita</a>
      <form className="appointment-form" onSubmit={reserve}>
        <div>
          <h1>Servicio: {categoryTitle(provider.service)}</h1>
          <p className="provider-name">{provider.name}</p>
        </div>
        <label>Seleccionar fecha:
          <span className="field-control field-control--date">
            <CalendarDays aria-hidden="true" />
            <input type="date" required min={today} value={date} onChange={(event) => setDate(event.target.value)} />
          </span>
        </label>
        <label>Seleccionar hora:
          <select required value={time} onChange={(event) => setTime(event.target.value)}>
            <option value="">Elige una hora</option>
            {slots.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>Mascota:
          <span className="field-control">
            <input required maxLength={60} placeholder="Nombre de tu mascota" value={petName} onChange={(event) => setPetName(event.target.value)} />
            <PawPrint aria-hidden="true" />
          </span>
        </label>
        <fieldset>
          <legend>Especie:</legend>
          <label><input type="radio" name="species" checked={species === 'perro'} onChange={() => setSpecies('perro')} /> Perro</label>
          <label><input type="radio" name="species" checked={species === 'gato'} onChange={() => setSpecies('gato')} /> Gato</label>
        </fieldset>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button" type="submit" disabled={status !== 'idle'}>{status === 'saving' ? 'Guardando…' : 'Confirmar reserva'}</button>
      </form>
    </main>
  );
}
