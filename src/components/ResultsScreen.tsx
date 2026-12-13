import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { categories, categoryTitle, formatPrice } from '../services/catalogService';
import type { Provider, ServiceKind } from '../types/appointment';
import { ServiceImage } from './ServiceImage';

interface Props {
  service: ServiceKind;
  providers: Provider[];
  onCategory: (category: ServiceKind) => void;
}

export function ResultsScreen({ service, providers, onCategory }: Props) {
  const [location, setLocation] = useState('');
  const [price, setPrice] = useState('');
  const [showFilters, setShowFilters] = useState(service === 'spa');
  const locations = [...new Set(providers.map((provider) => provider.location))];
  const visible = providers.filter((provider) => !location || provider.location === location);
  if (price) visible.sort((first, second) => price === 'asc' ? first.price - second.price : second.price - first.price);

  return (
    <main className="content results-screen" id="contenido">
      <div className="breadcrumb"><a href="#/inicio">Inicio</a> › Resultados</div>
      <h1 className="results-title"><a href="#/inicio" className="mobile-back">‹ Inicio </a>Resultados: “{categoryTitle(service)}”</h1>
      <div className="results-layout">
        <button className="filter-toggle" type="button" aria-controls="result-filters" aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
          {showFilters ? 'Ocultar filtros' : 'Buscar más filtros…'}
        </button>
        <aside className={'filters' + (showFilters ? ' filters--open' : '')} id="result-filters" aria-label="Filtros">
          <h2>Filtros</h2>
          <label>Precio
            <select value={price} onChange={(event) => setPrice(event.target.value)}>
              <option value="">Todos</option><option value="asc">Menor precio</option><option value="desc">Mayor precio</option>
            </select>
          </label>
          <label>Ubicación
            <select value={location} onChange={(event) => setLocation(event.target.value)}>
              <option value="">Todas</option>{locations.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>Categoría
            <select value={service} onChange={(event) => onCategory(event.target.value as ServiceKind)}>
              {categories.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
            </select>
          </label>
        </aside>

        <div className={'result-list result-list--' + service}>
          {visible.map((provider) => (
            <article key={provider.id} className="result-card">
              <ServiceImage provider={provider} />
              <div className="result-copy">
                <h2>{provider.name}</h2>
                <p className="result-meta">
                  <span className="location"><MapPin aria-hidden="true" />{provider.location}</span>
                  <span><span className="star" aria-hidden="true">★</span> {provider.rating}</span>
                </p>
                {service === 'vet' && <p className="vet-address">{provider.address}</p>}
                {service === 'walk' && <p className="walk-description">{provider.description}</p>}
                <p className="rate">Tarifa desde: {formatPrice(provider.price)}</p>
                <a className="button result-button" href={'#/' + (service === 'spa' ? 'detalle/' : 'reservar/') + provider.id}>
                  {service === 'spa' ? 'Ver perfil' : service === 'vet' ? 'Agendar' : 'Reservar'}
                  <span className="sr-only"> {provider.name}</span>
                </a>
              </div>
            </article>
          ))}
          {!visible.length && <p className="empty-card">No hay servicios con estos filtros.</p>}
        </div>
      </div>
    </main>
  );
}
