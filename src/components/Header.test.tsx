import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Header } from './Header';

it('enlaza el logo con Inicio y ofrece el acceso al perfil', () => {
  render(<Header />);
  expect(screen.getByRole('link', { name: 'PetCare, inicio' })).toHaveAttribute('href', '#/inicio');
  expect(screen.getByRole('link', { name: 'Perfil' })).toHaveAttribute('href', '#/perfil');
});
