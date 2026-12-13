export type ServiceKind = 'vet' | 'spa' | 'walk';
export type PetSpecies = 'perro' | 'gato';

export interface Provider {
  id: string;
  service: ServiceKind;
  name: string;
  location: string;
  rating: string;
  reviews?: number;
  price: number;
  address: string;
  hours: string;
  description: string;
  image?: string;
}

export interface AppointmentDraft {
  providerId: string;
  date: string;
  time: string;
  petName: string;
  species: PetSpecies;
}

export interface Appointment extends AppointmentDraft {
  id: string;
  providerName: string;
  status: 'pendiente' | 'aceptada';
}
