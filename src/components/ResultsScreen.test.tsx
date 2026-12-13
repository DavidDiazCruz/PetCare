import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { catalogService } from '../services/catalogService';
import { ResultsScreen } from './ResultsScreen';

it('filtra por ubicación y permite cambiar de categoría', () => {
  const category = vi.fn();
  render(<ResultsScreen service="spa" providers={catalogService.list('spa')} onCategory={category} />);
  expect(screen.getAllByRole('article')).toHaveLength(2);
  fireEvent.change(screen.getByLabelText('Ubicación'), { target: { value: 'Norte' } });
  expect(screen.getAllByRole('article')).toHaveLength(1);
  expect(screen.getByRole('link', { name: /Ver perfil Grooming/ })).toHaveAttribute('href', '#/detalle/grooming-norte');
  fireEvent.change(screen.getByLabelText('Categoría'), { target: { value: 'vet' } });
  expect(category).toHaveBeenCalledWith('vet');
});

it.each([['vet', 'san-jose'], ['walk', 'paseo-mascotas']] as const)('enlaza reservas de %s', (service, id) => {
  render(<ResultsScreen service={service} providers={catalogService.list(service)} onCategory={vi.fn()} />);
  expect(screen.getAllByRole('link', { name: /Agendar|Reservar/ })[0]).toHaveAttribute('href', '#/reservar/' + id);
});
