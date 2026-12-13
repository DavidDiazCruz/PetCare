import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ProfileScreen } from './ProfileScreen';

it('continúa al enviar el formulario de inicio de sesión', () => {
  const onSignIn = vi.fn();
  render(<ProfileScreen registration={false} onSignIn={onSignIn} />);
  fireEvent.change(screen.getByLabelText('Correo:'), { target: { value: 'pruebas@example.com' } });
  fireEvent.change(screen.getByLabelText('Contraseña:'), { target: { value: '1234' } });
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }));
  expect(onSignIn).toHaveBeenCalledOnce();
});
