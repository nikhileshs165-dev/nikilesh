import test from 'node:test';
import assert from 'node:assert/strict';
import { computeCommission, findNearestTechnician } from '../src/logic.js';

test('computeCommission supports percentage', () => {
  const result = computeCommission(1000, { type: 'percentage', value: 10 });
  assert.deepEqual(result, {
    grossAmount: 1000,
    commission: 100,
    netPayout: 900
  });
});

test('computeCommission supports fixed', () => {
  const result = computeCommission(1000, { type: 'fixed', value: 250 });
  assert.equal(result.commission, 250);
  assert.equal(result.netPayout, 750);
});

test('nearest technician sorted by distance and radius filter', () => {
  const technicians = [
    {
      id: 'a',
      status: 'available',
      services: ['plumber'],
      serviceRadiusKm: 20,
      location: { lat: 12.97, lng: 77.59 }
    },
    {
      id: 'b',
      status: 'available',
      services: ['plumber'],
      serviceRadiusKm: 2,
      location: { lat: 12.93, lng: 77.65 }
    },
    {
      id: 'c',
      status: 'on_job',
      services: ['plumber'],
      serviceRadiusKm: 50,
      location: { lat: 12.96, lng: 77.58 }
    }
  ];

  const request = { serviceType: 'plumber', location: { lat: 12.9716, lng: 77.5946 } };
  const ranked = findNearestTechnician({ request, technicians });
  assert.equal(ranked[0].id, 'a');
  assert.equal(ranked.length, 1);
});
