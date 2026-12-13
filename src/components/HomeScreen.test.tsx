import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { catalogService } from '../services/catalogService';
import { HomeScreen } from './HomeScreen';

it('enlaza las tres categorías y los proveedores destacados en el orden del prototipo de escritorio', () => {
  render(<HomeScreen featured={catalogService.featured()} onSearch={vi.fn()} />);
  for (const name of ['Vet', 'Spa', 'Walk']) {
    expect(screen.getByRole('link', { name })).toHaveAttribute('href', '#/servicios/' + name.toLowerCase());
  }
  const cards = within(screen.getByRole('region', { name: /desplazamiento horizontal/i })).getAllByRole('article');
  expect(cards.slice(0, 3).map((card) => within(card).getByRole('heading').textContent)).toEqual([
    'Clínica Vet San José', 'VetMedic Clínica Veterinaria', 'Peluquería Spa Canino',
  ]);
});

it('envía a buscar el texto introducido en inicio', () => {
  const search = vi.fn();
  render(<HomeScreen featured={[]} onSearch={search} />);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: ' Peluquería ' } });
  fireEvent.submit(screen.getByRole('search'));
  expect(search).toHaveBeenCalledWith('Peluquería');
});
