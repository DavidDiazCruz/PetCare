import { fireEvent, render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { catalogService } from '../services/catalogService';
import { ServiceImage } from './ServiceImage';

it('muestra un marcador cuando falta la foto del proveedor', () => {
  const provider = catalogService.get('san-jose')!;
  const { container, getByText } = render(<ServiceImage provider={provider} detail />);
  const image = container.querySelector('img')!;
  fireEvent.error(image);
  expect(image).toHaveAttribute('hidden');
  expect(getByText('Foto del servicio')).toBeInTheDocument();
});
