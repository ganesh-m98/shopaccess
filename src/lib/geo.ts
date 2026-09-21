export interface DeliveryRules {
  shopLat: number;
  shopLng: number;
  ratePerKm: number;
  minDeliveryFee: number;
  maxDistanceKm: number;
  roadFactor: number;
}

export interface DeliveryQuote {
  distanceKm: number;
  fee: number;
  deliverable: boolean;
}

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Great-circle distance; village roads run longer, hence the road factor below. */
export const haversineKm = (
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): number => {
  const dLat = toRadians(toLat - fromLat);
  const dLng = toRadians(toLng - fromLng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(fromLat)) * Math.cos(toRadians(toLat)) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
};

export const quoteDelivery = (rules: DeliveryRules, lat: number, lng: number): DeliveryQuote => {
  const straightLine = haversineKm(rules.shopLat, rules.shopLng, lat, lng);
  const distanceKm = straightLine * (rules.roadFactor || 1);

  return {
    distanceKm,
    fee: Math.max(rules.minDeliveryFee, Math.round(distanceKm * rules.ratePerKm)),
    deliverable: distanceKm <= rules.maxDistanceKm,
  };
};
