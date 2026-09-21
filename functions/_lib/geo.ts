export interface DeliveryRules {
  shopLat: number;
  shopLng: number;
  ratePerKm: number;
  minDeliveryFee: number;
  maxDistanceKm: number;
  roadFactor: number;
}

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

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

/** Authoritative quote — the browser's copy of this is only for display. */
export const quoteDelivery = (rules: DeliveryRules, lat: number, lng: number) => {
  const distanceKm = haversineKm(rules.shopLat, rules.shopLng, lat, lng) * (rules.roadFactor || 1);

  return {
    distanceKm,
    fee: Math.max(rules.minDeliveryFee, Math.round(distanceKm * rules.ratePerKm)),
    deliverable: distanceKm <= rules.maxDistanceKm,
  };
};
