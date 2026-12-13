import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, expect, it } from 'vitest';
import App from '../App';

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  localStorage.clear();
});

it('abre el inicio de sesión, recorre la ruta de Spa y conserva la solicitud en Citas después de reabrir la app', async () => {
  const app = render(<App />);
  expect(screen.getByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument();
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  fireEvent.change(screen.getByLabelText('Correo:'), { target: { value: 'pruebas@example.com' } });
  fireEvent.change(screen.getByLabelText('Contraseña:'), { target: { value: '1234' } });
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
  fireEvent.click(await screen.findByRole('link', { name: 'Spa' }));
  fireEvent.click(await screen.findByRole('link', { name: 'Ver perfil Peluquería Spa Canino' }));
  fireEvent.click(await screen.findByRole('link', { name: 'Agendar cita' }));
  const date = await screen.findByLabelText('Seleccionar fecha:');
  fireEvent.change(date, { target: { value: '2099-10-12' } });
  fireEvent.change(screen.getByLabelText('Seleccionar hora:'), { target: { value: '11:30' } });
  fireEvent.change(screen.getByLabelText('Mascota:'), { target: { value: 'Luna' } });
  fireEvent.click(screen.getByRole('button', { name: 'Confirmar reserva' }));
  expect(await screen.findByText('Mascota: Luna')).toBeInTheDocument();
  expect(screen.getByText('Solicitud de cita registrada.')).toBeInTheDocument();
  expect(window.location.hash).toBe('#/citas');

  app.unmount();
  render(<App />);
  expect(await screen.findByText('Pendiente')).toBeInTheDocument();
});
