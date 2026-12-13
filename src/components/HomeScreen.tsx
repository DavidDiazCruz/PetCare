import { AtSign} from 'lucide-react';
import type { FormEvent } from 'react';
import { categories, formatPrice } from '../services/catalogService';
import type { Provider } from '../types/appointment';
import { ServiceImage } from './ServiceImage';

export function HomeScreen({ featured, onSearch }: { featured: Provider[]; onSearch: (value: string) => void }) {
  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('query');
    onSearch(String(query ?? '').trim());
  }

  return (
    <main className="content home-screen" id="contenido">
      <form className="search-bar home-search" role="search" onSubmit={search}>
        <button type="submit" aria-label="Buscar"><AtSign aria-hidden="true" /></button>
        <input type="search" aria-label="Buscar servicio o veterinaria" name="query" placeholder="Buscar servicio o veterinaria" />
      </form>

      <section aria-labelledby="categories-heading">
        <h1 id="categories-heading">Categorías</h1>
        <div className="category-grid">
          {categories.map(({ id, label }) => {
            return (
              <a key={id} href={'#/servicios/' + id} className={'category category--' + id}>
                <img className="category-icon" src={`/assets/icono-${id}.png`} alt=""/>
                <span>{label}</span>
              </a>
            );
          })}
        </div>
      </section>

      <section className="featured-section" aria-labelledby="featured-heading">
        <h2 id="featured-heading">Destacadas cerca de ti</h2>
        <div className="featured-track" tabIndex={0} role="region" aria-label="Servicios destacados. Desplazamiento horizontal">
          {featured.map((provider) => (
            <article key={provider.id} className="featured-card">
              <ServiceImage provider={provider} />
              <div className="featured-copy">
                <h3>{provider.name}</h3>
                <p className="card-meta">
                  <span className="star" aria-hidden="true">★</span> {provider.rating}{provider.reviews && ' (' + provider.reviews + ')'}
                  {' · '}{provider.id === 'vetmedic' ? provider.location : (provider.service === 'spa' ? 'desde ' : '') + formatPrice(provider.price)}
                </p>
                <a className="button detail-button" href={'#/detalle/' + provider.id}>Ver detalle<span className="sr-only"> de {provider.name}</span></a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
