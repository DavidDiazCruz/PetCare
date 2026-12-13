import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AppointmentHistory } from './AppointmentHistory';

it('muestra las solicitudes guardadas como pendientes', () => {
  render(<AppointmentHistory loading={false} failed={false} retry={vi.fn()} items={[
    { id: '1', providerId: 'spa-canino', providerName: 'Peluquería Spa Canino', petName: 'Max',
      date: '2099-10-12', time: '10:00', species: 'perro', status: 'pendiente' },
  ]} />);
  expect(screen.getByText('Mascota: Max')).toBeInTheDocument();
  expect(screen.getByText('Pendiente')).toBeInTheDocument();
});

it('ofrece volver a intentar si falla la API', () => {
  const retry = vi.fn();
  render(<AppointmentHistory items={[]} loading={false} failed retry={retry} />);
  fireEvent.click(screen.getByRole('button', { name: 'Volver a intentar' }));
  expect(retry).toHaveBeenCalledOnce();
});
