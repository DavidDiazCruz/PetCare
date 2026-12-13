import { useState } from 'react';
import { AppointmentForm } from './components/AppointmentForm';
import { AppointmentHistory } from './components/AppointmentHistory';
import { Header } from './components/Header';
import { HomeScreen } from './components/HomeScreen';
import { Navigation, type NavigationTab } from './components/Navigation';
import { ProfileScreen } from './components/ProfileScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { SearchScreen } from './components/SearchScreen';
import { ServiceDetail } from './components/ServiceDetail';
import { useAppointments } from './hooks/useAppointments';
import { useNavigation } from './hooks/useNavigation';
import { catalogService, categories } from './services/catalogService';

export default function App() {
  const [confirmedAppointment, setConfirmedAppointment] = useState('');
  const { path, query, go } = useNavigation();
  const active: NavigationTab = path === '/citas' ? 'citas' : path === '/buscar' ? 'buscar' : 'inicio';
  const history = useAppointments(path === '/citas');
  const [, view, id, extra] = path.split('/');
  const category = categories.find((item) => item.id === id);
  const provider = id ? catalogService.get(id) : undefined;
  const isAccessScreen = path === '/perfil' || path === '/registro';
  const showMobileHeader = ['/inicio', '/buscar', '/perfil', '/registro'].includes(path);
  const text = query.get('q') ?? '';
  let page;

  if (path === '/inicio') {
    page = <HomeScreen featured={catalogService.featured()} onSearch={(value) => go('/buscar?q=' + encodeURIComponent(value))} />;
  } else if (path === '/buscar') {
    page = <SearchScreen key={text} initial={text} />;
  } else if (path === '/citas') {
    page = <AppointmentHistory confirmedId={confirmedAppointment} items={history.appointments} loading={history.loading} failed={history.failed} retry={history.retry} />;
  } else if (isAccessScreen) {
    page = <ProfileScreen key={path} registration={path === '/registro'} onSignIn={() => go('/inicio')} />;
  } else if (extra === undefined && view === 'servicios' && category) {
    page = <ResultsScreen key={category.id} service={category.id} providers={catalogService.list(category.id)} onCategory={(kind) => go('/servicios/' + kind)} />;
  } else if (extra === undefined && view === 'detalle' && provider) {
    page = <ServiceDetail provider={provider} />;
  } else if (extra === undefined && view === 'reservar' && provider) {
    page = <AppointmentForm key={provider.id} provider={provider} onSubmit={async (draft) => {
      const saved = await history.create(draft);
      setConfirmedAppointment(saved.id);
      go('/citas');
    }} />;
  } else {
    page = <main className="content" id="contenido"><h1>Página no encontrada</h1><a href="#/inicio">Volver al inicio</a></main>;
  }

  return (
    <div className="app-shell">
      <Header showOnMobile={showMobileHeader} accessScreen={isAccessScreen} />
      {!isAccessScreen && <Navigation active={active} />}
      {page}
    </div>
  );
}
