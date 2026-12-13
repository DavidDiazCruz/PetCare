import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { catalogService } from '../services/catalogService';
import { ServiceDetail } from './ServiceDetail';

it('muestra tarifa y enlaza el formulario del proveedor seleccionado', () => {
  render(<ServiceDetail provider={catalogService.get('spa-canino')!} />);
  expect(screen.getByRole('heading', { name: 'Peluquería Spa Canino' })).toBeInTheDocument();
  expect(screen.getByText('Tarifa base: $35.000')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Agendar cita' })).toHaveAttribute('href', '#/reservar/spa-canino');
});
