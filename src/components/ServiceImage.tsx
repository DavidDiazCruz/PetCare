import type { Provider } from '../types/appointment';

export function ServiceImage({ provider, detail = false }: { provider: Provider; detail?: boolean }) {
  return (
    <div className={'service-image service-image--' + provider.service}>
      {provider.image && <img src={'/assets/' + provider.image} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />}
      <span aria-hidden="true">{detail ? 'Foto del servicio' : 'Foto'}</span>
    </div>
  );
}
