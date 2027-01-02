export interface TanzaniaDistrict {
  name: string
  lat: number
  lng: number
}

export interface TanzaniaRegion {
  name: string
  lat: number
  lng: number
  districts: TanzaniaDistrict[]
}

export const tanzaniaRegions: TanzaniaRegion[] = [
  {
    name: 'Dar es Salaam',
    lat: -6.7924,
    lng: 39.2083,
    districts: [
      { name: 'Kinondoni', lat: -6.791, lng: 39.201 },
      { name: 'Ilala', lat: -6.815, lng: 39.204 },
      { name: 'Temeke', lat: -6.848, lng: 39.232 },
      { name: 'Ubungo', lat: -6.783, lng: 39.175 },
      { name: 'Kigamboni', lat: -6.836, lng: 39.291 },
    ],
  },
  {
    name: 'Arusha',
    lat: -3.3869,
    lng: 36.683,
    districts: [
      { name: 'Arusha City', lat: -3.3869, lng: 36.683 },
      { name: 'Arusha District', lat: -3.42, lng: 36.6 },
      { name: 'Karatu', lat: -3.383, lng: 35.67 },
      { name: 'Longido', lat: -2.735, lng: 36.79 },
      { name: 'Monduli', lat: -3.27, lng: 36.05 },
      { name: 'Ngorongoro', lat: -3.15, lng: 35.55 },
    ],
  },
  {
    name: 'Mwanza',
    lat: -2.545,
    lng: 32.895,
    districts: [
      { name: 'Nyamagana', lat: -2.545, lng: 32.895 },
      { name: 'Ilemela', lat: -2.52, lng: 32.91 },
      { name: 'Misungwi', lat: -2.75, lng: 32.73 },
      { name: 'Kwimba', lat: -2.8, lng: 33.05 },
      { name: 'Sengerema', lat: -2.63, lng: 32.66 },
      { name: 'Ukerewe', lat: -2.58, lng: 33.3 },
    ],
  },
  {
    name: 'Dodoma',
    lat: -6.163,
    lng: 35.7516,
    districts: [
      { name: 'Dodoma City', lat: -6.163, lng: 35.7516 },
      { name: 'Bahi', lat: -6.15, lng: 35.35 },
      { name: 'Chamwino', lat: -6.35, lng: 35.95 },
      { name: 'Kongwa', lat: -6.2, lng: 36.15 },
      { name: 'Mpwapwa', lat: -6.35, lng: 36.48 },
      { name: 'Kondoa', lat: -5.65, lng: 35.8 },
    ],
  },
  {
    name: 'Mbeya',
    lat: -8.96,
    lng: 33.44,
    districts: [
      { name: 'Mbeya City', lat: -8.96, lng: 33.44 },
      { name: 'Mbeya District', lat: -8.95, lng: 33.35 },
      { name: 'Rungwe', lat: -9.15, lng: 33.65 },
      { name: 'Kyela', lat: -9.38, lng: 33.58 },
      { name: 'Busokelo', lat: -9.2, lng: 33.7 },
      { name: 'Mbarali', lat: -8.65, lng: 34.15 },
    ],
  },
  {
    name: 'Zanzibar',
    lat: -6.1659,
    lng: 39.2026,
    districts: [
      { name: 'Zanzibar City', lat: -6.1659, lng: 39.2026 },
      { name: 'West District (Unguja)', lat: -6.19, lng: 39.16 },
      { name: 'North District (Unguja)', lat: -6.08, lng: 39.22 },
      { name: 'Central District (Unguja)', lat: -6.2, lng: 39.29 },
      { name: 'South District (Unguja)', lat: -6.32, lng: 39.26 },
      { name: 'Wete (Pemba)', lat: -5.11, lng: 39.78 },
      { name: 'Chake Chake (Pemba)', lat: -5.25, lng: 39.79 },
      { name: 'Mkoani (Pemba)', lat: -5.37, lng: 39.65 },
    ],
  },
  {
    name: 'Tanga',
    lat: -5.07,
    lng: 39.34,
    districts: [
      { name: 'Tanga City', lat: -5.07, lng: 39.34 },
      { name: 'Tanga District', lat: -5.05, lng: 39.2 },
      { name: 'Muheza', lat: -4.57, lng: 38.79 },
      { name: 'Korogwe', lat: -5.15, lng: 38.5 },
      { name: 'Lushoto', lat: -4.78, lng: 38.33 },
      { name: 'Pangani', lat: -5.43, lng: 38.98 },
    ],
  },
  {
    name: 'Morogoro',
    lat: -6.825,
    lng: 37.66,
    districts: [
      { name: 'Morogoro City', lat: -6.825, lng: 37.66 },
      { name: 'Morogoro District', lat: -6.85, lng: 37.6 },
      { name: 'Kilosa', lat: -6.65, lng: 37.02 },
      { name: 'Mvomero', lat: -6.65, lng: 37.55 },
      { name: 'Ulanga', lat: -8.35, lng: 36.7 },
      { name: 'Kilombero', lat: -8.15, lng: 36.65 },
    ],
  },
]

export function getRegionByName(name: string): TanzaniaRegion | undefined {
  return tanzaniaRegions.find((region) => region.name === name)
}

export function getDistrictByName(regionName: string, districtName: string): TanzaniaDistrict | undefined {
  return getRegionByName(regionName)?.districts.find((district) => district.name === districtName)
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180
  const dLat = toRad(bLat - aLat)
  const dLng = toRad(bLng - aLng)
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

export function nearestTanzaniaLocation(
  lat: number,
  lng: number,
): { region: string; district: string; lat: number; lng: number; distanceKm: number } | null {
  let best: { region: string; district: string; lat: number; lng: number; distanceKm: number } | null = null
  for (const region of tanzaniaRegions) {
    for (const district of region.districts) {
      const distanceKm = haversineKm(lat, lng, district.lat, district.lng)
      if (!best || distanceKm < best.distanceKm) {
        best = { region: region.name, district: district.name, lat: district.lat, lng: district.lng, distanceKm }
      }
    }
  }
  return best
}
