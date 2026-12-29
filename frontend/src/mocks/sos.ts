import type { SosAlert } from '@/types/sos';

const ago = (m: number) => new Date(Date.now() - m * 60000).toISOString();

export const sosAlerts: SosAlert[] = [
  { id: 'sos-1', userId: 'u-p3', userName: 'Maya Tamang', role: 'passenger', lat: 27.7172, lng: 85.3463, message: 'Harassment on board near Chabahil', vehicleId: 'v-5', status: 'resolved', assignedTo: 'Kamal Adhikari', createdAt: ago(600) },
];
