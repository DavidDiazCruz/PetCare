import { useEffect, useState } from 'react';

function readRoute() {
  return window.location.hash.slice(1) || '/perfil';
}

export function useNavigation() {
  const [route, setRoute] = useState(readRoute);
  useEffect(() => {
    function update() {
      setRoute(readRoute());
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', update);
    return () => window.removeEventListener('hashchange', update);
  }, []);
  const [path, query = ''] = route.split('?', 2);
  return { path, query: new URLSearchParams(query), go: (next: string) => { window.location.hash = next; } };
}
