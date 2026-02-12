export function computeCommission(amount, rule) {
  if (amount <= 0) {
    throw new Error('Amount must be positive');
  }

  if (!rule || !rule.type) {
    throw new Error('Commission rule is required');
  }

  let commission = 0;

  if (rule.type === 'fixed') {
    commission = Number(rule.value);
  } else if (rule.type === 'percentage') {
    commission = (amount * Number(rule.value)) / 100;
  } else {
    throw new Error('Invalid commission type');
  }

  if (commission < 0) {
    throw new Error('Commission cannot be negative');
  }

  if (commission > amount) {
    commission = amount;
  }

  const netPayout = Number((amount - commission).toFixed(2));
  return {
    grossAmount: Number(amount.toFixed(2)),
    commission: Number(commission.toFixed(2)),
    netPayout
  };
}

export function findNearestTechnician({ request, technicians }) {
  const available = technicians.filter(
    (tech) =>
      tech.status === 'available' &&
      tech.services.includes(request.serviceType) &&
      distanceKm(request.location, tech.location) <= tech.serviceRadiusKm
  );

  return available.sort((a, b) => {
    const da = distanceKm(request.location, a.location);
    const db = distanceKm(request.location, b.location);
    return da - db;
  });
}

export function distanceKm(a, b) {
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const hav =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(hav), Math.sqrt(1 - hav)));
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}
