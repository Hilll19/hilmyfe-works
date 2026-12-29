export const stations = [
  { type: 'mes', name: 'Production', x: -15, z: -9, paint: '#f4ab52' },
  { type: 'warehouse', name: 'Warehouse', x: 0, z: -9, paint: '#81d4b0' },
  { type: 'sap', name: 'Procurement', x: 15, z: -9, paint: '#a6b9f3' },
  { type: 'tracker', name: 'Asset tracking', x: -15, z: 9, paint: '#e38e72' },
  { type: 'gateway', name: 'API gateway', x: 0, z: 9, paint: '#8cb6e1' },
  { type: 'billing', name: 'Billing', x: 15, z: 9, paint: '#db9fd2' },
] as const;

export type StationId = (typeof stations)[number]['type'];
export type DriveKey = 'up' | 'down' | 'left' | 'right';
export type DriveInput = { keys: Set<DriveKey>; steering: number };

export function nearestDock(x: number, z: number) {
  return stations.find(station => Math.hypot(station.x - x, Math.sign(station.z) * 4.4 - z) < 2.5)?.type;
}

export function canDrive(x: number, z: number) {
  return Math.abs(x) < 24 && Math.abs(z) < 15 &&
    !stations.some(station => Math.abs(x - station.x) < 6.25 && Math.abs(z - station.z) < 4.6);
}
