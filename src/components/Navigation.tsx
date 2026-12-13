import { AtSign, CalendarDays, Search } from 'lucide-react';

const items = [
  { id: 'inicio', label: 'Inicio', Icon: AtSign },
  { id: 'buscar', label: 'Buscar', Icon: Search },
  { id: 'citas', label: 'Citas', Icon: CalendarDays },
] as const;

export type NavigationTab = (typeof items)[number]['id'];

export function Navigation({ active }: { active: NavigationTab }) {
  return (
    <nav className="navigation" aria-label="Navegación principal">
      {items.map(({ id, label, Icon }) => (
        <a href={'#/' + id} key={id} aria-current={active === id ? 'page' : undefined}>
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
