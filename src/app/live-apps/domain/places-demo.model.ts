export interface DemoPlace {
  readonly id: string;
  readonly title: string;
  readonly region: string;
  readonly lat: number;
  readonly lon: number;
  readonly palette: readonly [string, string, string];
  readonly motif: 'waterfall' | 'dunes' | 'peaks' | 'beach' | 'aurora' | 'temple' | 'canals' | 'ruins';
}

export interface HttpInterceptorLogEntry {
  readonly id: number;
  readonly method: 'GET' | 'PUT' | 'DELETE';
  readonly url: string;
  readonly status: '200 OK' | '500 ERROR (Rollback)';
  readonly timestamp: string;
}

export const DEMO_PLACES: readonly DemoPlace[] = [
  {
    id: 'p1',
    title: 'Forest Waterfall',
    region: 'Ontario · Canada',
    lat: 44.56,
    lon: -80.34,
    palette: ['#064E3B', '#059669', '#6EE7B7'],
    motif: 'waterfall',
  },
  {
    id: 'p2',
    title: 'Sahara Desert Dunes',
    region: 'Sahara · Nord Africa',
    lat: 25.0,
    lon: 0.0,
    palette: ['#78350F', '#D97706', '#FDE68A'],
    motif: 'dunes',
  },
  {
    id: 'p3',
    title: 'Himalayan Peaks',
    region: 'Nepal · Himalaya',
    lat: 27.99,
    lon: 86.93,
    palette: ['#1E3A8A', '#3B82F6', '#DBEAFE'],
    motif: 'peaks',
  },
  {
    id: 'p4',
    title: 'Caribbean Beach',
    region: 'Puerto Rico · Caraibi',
    lat: 18.22,
    lon: -66.59,
    palette: ['#155E75', '#06B6D4', '#FEF08A'],
    motif: 'beach',
  },
  {
    id: 'p7',
    title: 'Northern Lights',
    region: 'Islanda · Circolo Artico',
    lat: 64.96,
    lon: -19.02,
    palette: ['#0F172A', '#10B981', '#818CF8'],
    motif: 'aurora',
  },
  {
    id: 'p8',
    title: 'Japanese Temple',
    region: 'Kyoto · Giappone',
    lat: 34.99,
    lon: 135.79,
    palette: ['#7F1D1D', '#DC2626', '#FCA5A5'],
    motif: 'temple',
  },
  {
    id: 'p12',
    title: 'Venetian Canals',
    region: 'Venezia · Italia',
    lat: 45.44,
    lon: 12.32,
    palette: ['#312E81', '#EA580C', '#FED7AA'],
    motif: 'canals',
  },
  {
    id: 'p17',
    title: 'Machu Picchu',
    region: 'Cusco · Perù',
    lat: -13.16,
    lon: -72.55,
    palette: ['#14532D', '#4D7C0F', '#D9F99D'],
    motif: 'ruins',
  },
];

export const INITIAL_USER_PLACE_IDS: readonly string[] = ['p7', 'p12'];

export function addPlaceOptimistically(
  current: readonly DemoPlace[],
  place: DemoPlace,
): readonly DemoPlace[] {
  if (current.some((p) => p.id === place.id)) {
    return current;
  }
  return [...current, place];
}

export function removePlaceOptimistically(
  current: readonly DemoPlace[],
  placeId: string,
): readonly DemoPlace[] {
  return current.filter((p) => p.id !== placeId);
}
