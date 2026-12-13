import { Check, Clock } from 'lucide-react';
import type { Appointment } from '../types/appointment';

const dateFormat = new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'America/Bogota' });

interface Props {
  items: Appointment[];
  confirmedId?: string;
  loading: boolean;
  failed: boolean;
  retry: () => void;
}

export function AppointmentHistory({ items, confirmedId, loading, failed, retry }: Props) {
  return (
    <main className="content history-screen" id="contenido">
      <h1>Mis solicitudes / Historial</h1>
      {!loading && !failed && items.some((item) => item.id === confirmedId) && (
        <p role="status" className="history-confirmation">Solicitud de cita registrada.</p>
      )}
      {loading && <p role="status">Cargando tus solicitudes…</p>}
      {failed && (
        <div className="empty-card" role="alert">
          <p>No pudimos cargar tus solicitudes.</p>
          <button className="button" type="button" onClick={retry}>Volver a intentar</button>
        </div>
      )}
      {!loading && !failed && !items.length && (
        <div className="empty-card"><p>Aún no tienes solicitudes de cita.</p><a href="#/inicio">Explorar servicios</a></div>
      )}
      <div className="history-list">
        {items.map((appointment) => (
          <article className="history-card" key={appointment.id}>
            <h2>{appointment.providerName}</h2>
            <p>Mascota: {appointment.petName}</p>
            <p>{dateFormat.format(new Date(appointment.date + 'T' + appointment.time + ':00-05:00'))}</p>
            <p className="history-status">Estado: {appointment.status === 'pendiente'
              ? <span className="status"><Clock aria-hidden="true" />Pendiente</span>
              : <span className="status status--accepted"><Check aria-hidden="true" />Aceptada</span>}
            </p>
          </article>
        ))}
      </div>
      {!loading && !failed && items.length > 0 && <p className="history-note">Las solicitudes corresponden al prototipo de PetCare.</p>}
    </main>
  );
}
