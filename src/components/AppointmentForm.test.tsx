import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { catalogService } from '../services/catalogService';
import { AppointmentForm } from './AppointmentForm';

function fill() {
  fireEvent.change(screen.getByLabelText('Seleccionar fecha:'), { target: { value: '2099-10-12' } });
  fireEvent.change(screen.getByLabelText('Seleccionar hora:'), { target: { value: '10:00' } });
  fireEvent.change(screen.getByLabelText('Mascota:'), { target: { value: ' Luna ' } });
  fireEvent.click(screen.getByRole('radio', { name: 'Gato' }));
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar reserva' }));
}

it.each(['san-jose', 'spa-canino', 'paseo-mascotas'])('envía la reserva de %s con los campos del formulario', async (providerId) => {
  const submit = vi.fn().mockResolvedValue(undefined);
  render(<AppointmentForm provider={catalogService.get(providerId)!} onSubmit={submit} />);
  fill();
  await waitFor(() => expect(submit).toHaveBeenCalledWith({ providerId, date: '2099-10-12', time: '10:00', petName: 'Luna', species: 'gato' }));
});

it('conserva los campos y presenta el error si el proveedor tiene el horario ocupado', async () => {
  const submit = vi.fn().mockRejectedValue(new Error('Ese horario ya está reservado.'));
  render(<AppointmentForm provider={catalogService.get('spa-canino')!} onSubmit={submit} />);
  fill();
  expect(await screen.findByRole('alert')).toHaveTextContent('Ese horario ya está reservado.');
  expect(screen.getByLabelText('Mascota:')).toHaveValue(' Luna ');
});
