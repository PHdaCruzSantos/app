export const pointsOfInterest = [
  'Ufop/Icea',
  'Centro',
  'Rodoviária',
  'Bairro de Fátima',
  'Bairro Carneirinhos',
  'Hipermercado',
  'Praça do Povo',
  'Hospital Margarida',
];

export interface Ride {
  id: string;
  driver: string;
  avatarUrl: string;
  origin: string;
  destination: string;
  departureTime: string;
  price: string;
  seats: number;
}

export const mockRides: Ride[] = [
  {
    id: '1',
    driver: 'Ana Clara',
    avatarUrl: 'https://randomuser.me/api/portraits/women/44.jpg',
    origin: 'Ufop/Icea',
    destination: 'Centro',
    departureTime: '17:30',
    price: 'R$ 5,00',
    seats: 2,
  },
  {
    id: '2',
    driver: 'Marcos Andrade',
    avatarUrl: 'https://randomuser.me/api/portraits/men/46.jpg',
    origin: 'Centro',
    destination: 'Ufop/Icea',
    departureTime: '07:00',
    price: 'R$ 5,00',
    seats: 1,
  },
  {
    id: '3',
    driver: 'Júlia Ribeiro',
    avatarUrl: 'https://randomuser.me/api/portraits/women/47.jpg',
    origin: 'Bairro Carneirinhos',
    destination: 'Ufop/Icea',
    departureTime: '12:45',
    price: 'R$ 7,00',
    seats: 3,
  },
  {
    id: '4',
    driver: 'Lucas Martins',
    avatarUrl: 'https://randomuser.me/api/portraits/men/48.jpg',
    origin: 'Ufop/Icea',
    destination: 'Rodoviária',
    departureTime: '18:00',
    price: 'R$ 10,00',
    seats: 1,
  },
];
