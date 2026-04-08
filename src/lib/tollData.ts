export interface TollGate {
  id: string;
  name: string;
  lat: number;
  lng: number;
  section: string;
}

export const tollGates: TollGate[] = [
  { id: "cikampek-utama", name: "Cikampek Utama", lat: -6.4183, lng: 107.4553, section: "Jakarta-Cikampek" },
  { id: "halim", name: "Halim", lat: -6.2615, lng: 106.8891, section: "Jakarta-Cikampek" },
  { id: "cikarang-utama", name: "Cikarang Utama", lat: -6.3145, lng: 107.1586, section: "Jakarta-Cikampek" },
  { id: "karawang-barat", name: "Karawang Barat", lat: -6.3245, lng: 107.2856, section: "Jakarta-Cikampek" },
  { id: "karawang-timur", name: "Karawang Timur", lat: -6.3506, lng: 107.3386, section: "Jakarta-Cikampek" },
  { id: "cibitung", name: "Cibitung", lat: -6.2996, lng: 107.0652, section: "Jakarta-Cikampek" },
  { id: "bekasi-barat", name: "Bekasi Barat", lat: -6.2575, lng: 106.9712, section: "Jakarta-Cikampek" },
  { id: "bekasi-timur", name: "Bekasi Timur", lat: -6.2708, lng: 107.0125, section: "Jakarta-Cikampek" },
  { id: "cawang", name: "Cawang", lat: -6.2478, lng: 106.8708, section: "Dalam Kota" },
  { id: "tomang", name: "Tomang", lat: -6.1815, lng: 106.7985, section: "Dalam Kota" },
  { id: "semanggi", name: "Semanggi", lat: -6.2265, lng: 106.8225, section: "Dalam Kota" },
  { id: "kuningan", name: "Kuningan", lat: -6.2315, lng: 106.8305, section: "Dalam Kota" },
  { id: "slipi", name: "Slipi", lat: -6.1915, lng: 106.7965, section: "Dalam Kota" },
  { id: "pd-indah", name: "Pondok Indah", lat: -6.2665, lng: 106.7835, section: "JORR" },
  { id: "tb-simatupang", name: "TB Simatupang", lat: -6.2925, lng: 106.8115, section: "JORR" },
  { id: "cilandak", name: "Cilandak", lat: -6.2845, lng: 106.7995, section: "JORR" },
  { id: "jati-asih", name: "Jati Asih", lat: -6.3205, lng: 106.9675, section: "JORR" },
  { id: "cipularang", name: "Cipularang", lat: -6.7005, lng: 107.4055, section: "Cipularang" },
  { id: "padalarang", name: "Padalarang", lat: -6.8405, lng: 107.4855, section: "Cipularang" },
  { id: "pasteur", name: "Pasteur (Bandung)", lat: -6.8935, lng: 107.5935, section: "Cipularang" },
  { id: "helvetia", name: "Helvetia", lat: 3.6315, lng: 98.6325, section: "Medan-Binjai" },
  { id: "brandan", name: "Brandan", lat: 3.9785, lng: 98.3165, section: "Medan-Binjai" },
  { id: "tanjung-morawa", name: "Tanjung Morawa", lat: 3.5485, lng: 98.7245, section: "Medan-Kualanamu" },
  { id: "kualanamu", name: "Kualanamu", lat: 3.6415, lng: 98.8855, section: "Medan-Kualanamu" },
];

// Calculate distance using Haversine formula
export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Estimated toll tariff per km for different vehicle classes (IDR)
export const tollRatePerKm: Record<string, number> = {
  "Golongan I": 1100,
  "Golongan II": 1650,
  "Golongan III": 2200,
  "Golongan IV": 2750,
  "Golongan V": 3300,
};

export function estimateTollFee(distanceKm: number, vehicleClass: string): number {
  const rate = tollRatePerKm[vehicleClass] || 1100;
  // Minimum toll fee is 5000
  return Math.max(5000, Math.round(distanceKm * rate / 500) * 500);
}
