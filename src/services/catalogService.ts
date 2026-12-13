import catalog from './catalog.json';
import type { Provider, ServiceKind } from '../types/appointment';

export const categories = [
  { id: 'vet', label: 'Vet', title: 'Veterinaria', keywords: 'consulta médico animales' },
  { id: 'spa', label: 'Spa', title: 'Peluquería', keywords: 'baño corte grooming' },
  { id: 'walk', label: 'Walk', title: 'Paseo de mascotas', keywords: 'paseador perros caminata' },
] as const;

const providers = catalog as Provider[];
const featuredIds = ['san-jose', 'vetmedic', 'spa-canino', 'paseo-mascotas', 'grooming-norte', 'medical-pets'];

export function categoryTitle(kind: ServiceKind) {
  return categories.find(({ id }) => id === kind)!.title;
}

export const catalogService = {
  get(id: string) {
    return providers.find((provider) => provider.id === id);
  },
  list(service: ServiceKind) {
    return providers.filter((provider) => provider.service === service);
  },
  featured() {
    return featuredIds.map((id) => providers.find((provider) => provider.id === id)!);
  },
  search(query: string) {
    const value = normalize(query.trim());
    if (!value) return { categories, providers: [] };
    return {
      categories: categories.filter(({ label, title, keywords }) => normalize(label + ' ' + title + ' ' + keywords).includes(value)),
      providers: providers.filter(({ name, location }) => normalize(name + ' ' + location).includes(value)),
    };
  },
};

function normalize(value: string) {
  return value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

const number = new Intl.NumberFormat('es-CO', { useGrouping: true });

export function formatPrice(value: number) {
  return '$' + number.format(value);
}
