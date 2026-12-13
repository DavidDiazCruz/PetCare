import { useState, type FormEvent } from 'react';

export function ProfileScreen({ registration, onSignIn }: { registration: boolean; onSignIn: () => void }) {
  const [done, setDone] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (registration) setDone(true);
    else onSignIn();
  }

  return (
    <main className="content profile-screen" id="contenido">
      <div className="profile-intro">
        <p className="profile-welcome">¡Bienvenido a PetCare!</p>
        <h1>{registration ? 'Registro' : 'Iniciar sesión'}</h1>
        <p className="profile-subtitle">
          {registration
          ? 'Regístrate para solicitar citas para tu mascota.'
          : 'Gestiona los servicios de tu mascota.'}
        </p>
      </div>
      {done ? (
        <div className="empty-card"><p role="status">Completaste la demostración.</p><a className="button" href="#/perfil">Iniciar sesión</a></div>
      ) : (
        <form className="profile-form" onSubmit={submit}>
          <div className="profile-fields">
            {registration && <label>Nombre:<input required placeholder="Nombre de usuario" /></label>}
            {registration && <label>Documento<input required inputMode="numeric" placeholder="Documento" /></label>}
            <label>Correo:<input required type="email" placeholder="correo@ejemplo.com" /></label>
            {registration
              ? <label>Teléfono:<input required type="tel" placeholder="+57" /></label>
              : <label>Contraseña:<input required type="password" minLength={4} placeholder="Contraseña" /></label>}
          </div>
          <button type="submit" className="button">{registration ? 'Inscribirse' : 'Iniciar sesión'}</button>
          <a href={registration ? '#/perfil' : '#/registro'}>{registration ? 'Iniciar sesión' : 'Regístrate aquí'}</a>
        </form>
      )}
    </main>
  );
}
