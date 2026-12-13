import { UserRound } from 'lucide-react';

export function Header({ showOnMobile = true, accessScreen = false }: { showOnMobile?: boolean; accessScreen?: boolean }) {
  const visibility = showOnMobile ? 'header' : 'header header--desktop';
  const brand = (
    <>
      <img src="/assets/paw.svg" alt="" />
      <span>PetCare</span>
    </>
  );
  return (
    <header className={visibility}>
      <div className="header-inner">
        {accessScreen ? <div className="brand">{brand}</div> : (
          <>
            <a className="brand" href="#/inicio" aria-label="PetCare, inicio">{brand}</a>
            <a className="profile-link" href="#/perfil" aria-label="Perfil">
              <UserRound aria-hidden="true" />
            </a>
          </>
        )}
      </div>
    </header>
  );
}
