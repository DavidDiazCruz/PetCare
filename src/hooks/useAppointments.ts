import { useEffect, useState } from 'react';
import { appointmentService } from '../services/appointmentService';
import type { Appointment, AppointmentDraft } from '../types/appointment';

export function useAppointments(active: boolean) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!active) return;
    let current = true;
    setState('loading');
    appointmentService.list().then(
      (items) => { if (current) { setAppointments(items); setState('ready'); } },
      () => { if (current) setState('error'); },
    );
    return () => { current = false; };
  }, [active, attempt]);

  return {
    appointments,
    loading: state === 'idle' || state === 'loading',
    failed: state === 'error',
    retry: () => setAttempt((last) => last + 1),
    create: (draft: AppointmentDraft) => appointmentService.create(draft),
  };
}
