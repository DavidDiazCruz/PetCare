import type { Provider } from '../types/appointment';
import { formatPrice } from '../services/catalogService';
import { ServiceImage } from './ServiceImage';

export function ServiceDetail({ provider }: { provider: Provider }) {
  return (
    <main className="content detail-screen" id="contenido">
      <a className="back-link" href={'#/servicios/' + provider.service}>‹ Volver a resultados</a>
      <div className="detail-layout">
        <ServiceImage provider={provider} detail />
        <article className="detail-card">
          <h1>{provider.name}</h1>
          <p className="card-meta"><span className="star" aria-hidden="true">★</span> {provider.rating}</p>
          <address>{provider.address}<br />{provider.hours}</address>
          <p>{provider.description}</p>
          <p className="detail-price">Tarifa base: {formatPrice(provider.price)}</p>
          <a className="button" href={'#/reservar/' + provider.id}>Agendar cita</a>
        </article>
      </div>
    </main>
  );
}
