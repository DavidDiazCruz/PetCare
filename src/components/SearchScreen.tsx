import { ChevronRight, Search } from 'lucide-react';
import { useState } from 'react';
import { catalogService } from '../services/catalogService';

export function SearchScreen({ initial }: { initial: string }) {
  const [query, setQuery] = useState(initial);
  const found = catalogService.search(query);

  return (
    <main className="content search-screen" id="contenido">
      <h1>Buscar servicios</h1>
      <label className="search-bar">
        <Search aria-hidden="true" />
        <input type="search" aria-label="Buscar servicio o veterinaria" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar servicio o veterinaria" />
      </label>
      <ul className="search-results" aria-label="Resultados de búsqueda">
        {found.categories.map(({ id, title }) => (
          <li key={id}><a href={'#/servicios/' + id}>{title}<ChevronRight aria-hidden="true" /></a></li>
        ))}
        {found.providers.map(({ id, name }) => (
          <li key={id}><a href={'#/detalle/' + id}>{name}<ChevronRight aria-hidden="true" /></a></li>
        ))}
      </ul>
      {!found.categories.length && !found.providers.length && <p role="status">No encontramos servicios para esa búsqueda.</p>}
    </main>
  );
}
