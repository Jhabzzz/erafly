// Curated, geographically diverse starting points for "Surprise me" and Discover.
export interface Spot { name: string; lat: number; lon: number }
export const DISCOVER: { title: string; spots: Spot[] }[] = [
  { title: 'Ancient civilizations', spots: [
    { name: 'Mohenjo-daro', lat: 27.3292, lon: 68.1389 }, { name: 'Teotihuacan', lat: 19.6925, lon: -98.8438 },
    { name: 'Persepolis', lat: 29.9352, lon: 52.8916 }, { name: 'Xi’an', lat: 34.3416, lon: 108.9398 } ] },
  { title: 'Lost and rediscovered cities', spots: [
    { name: 'Great Zimbabwe', lat: -20.2674, lon: 30.9338 }, { name: 'Machu Picchu', lat: -13.1631, lon: -72.545 },
    { name: 'Petra', lat: 30.3285, lon: 35.4444 }, { name: 'Cahokia', lat: 38.655, lon: -90.0618 } ] },
  { title: 'Architectural wonders', spots: [
    { name: 'Angkor', lat: 13.4125, lon: 103.867 }, { name: 'Lalibela', lat: 12.0317, lon: 39.0476 },
    { name: 'Charminar, Hyderabad', lat: 17.3616, lon: 78.4747 }, { name: 'Hagia Sophia', lat: 41.0086, lon: 28.9802 } ] },
];
export const SURPRISES: Spot[] = [
  ...DISCOVER.flatMap((d) => d.spots),
  { name: 'Timbuktu', lat: 16.7666, lon: -3.0026 }, { name: 'Samarkand', lat: 39.6542, lon: 66.9597 },
  { name: 'Varanasi', lat: 25.3176, lon: 82.9739 }, { name: 'Hampi', lat: 15.335, lon: 76.46 },
  { name: 'Bagan', lat: 21.1717, lon: 94.8585 }, { name: 'Kyoto', lat: 35.0116, lon: 135.7681 },
  { name: 'Stone Town, Zanzibar', lat: -6.163, lon: 39.189 }, { name: 'Rapa Nui', lat: -27.15, lon: -109.4333 },
  { name: 'Mesa Verde', lat: 37.1838, lon: -108.4887 }, { name: 'Rome', lat: 41.8902, lon: 12.4922 },
  { name: 'Cusco', lat: -13.532, lon: -71.9675 }, { name: 'Buffalo', lat: 42.8864, lon: -78.8784 },
];
