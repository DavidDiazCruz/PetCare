import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { SearchScreen } from './SearchScreen';

it('encuentra categorías sin tildes y también busca por nombre del proveedor', () => {
  render(<SearchScreen initial="peluqueria" />);
  expect(screen.getByRole('link', { name: 'Peluquería' })).toHaveAttribute('href', '#/servicios/spa');
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'VetMedic' } });
  expect(screen.getByRole('link', { name: 'VetMedic Clínica Veterinaria' })).toHaveAttribute('href', '#/detalle/vetmedic');
});
