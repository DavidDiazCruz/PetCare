import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Navigation } from './Navigation';

it('marca la pestaña actual y mantiene los enlaces de navegación', () => {
  render(<Navigation active="citas" />);
  expect(screen.getByRole('navigation', { name: 'Navegación principal' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Citas' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Buscar' })).toHaveAttribute('href', '#/buscar');
});
