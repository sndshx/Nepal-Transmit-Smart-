import type { Complaint } from '@/types/complaint';

const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();

export const complaints: Complaint[] = [
  { id: 'cp-1', userId: 'u-p1', subject: 'Overcharged on Kalanki route', body: 'The conductor asked for रू 40 while the app showed रू 33.', category: 'fare', status: 'open', createdAt: ago(5), history: [{ status: 'open', at: ago(5), note: 'Complaint filed' }] },
  { id: 'cp-2', userId: 'u-p2', subject: 'Bus 40 minutes late', body: 'Balaju – Bhaktapur bus did not arrive as scheduled.', category: 'delay', status: 'in_progress', createdAt: ago(30), history: [{ status: 'open', at: ago(30), note: 'Complaint filed' }, { status: 'in_progress', at: ago(20), note: 'Operator contacted' }] },
  { id: 'cp-3', userId: 'u-p3', subject: 'Rude behaviour by staff', body: 'Conductor refused to give change and shouted.', category: 'behaviour', status: 'resolved', createdAt: ago(100), history: [{ status: 'open', at: ago(100), note: 'Complaint filed' }, { status: 'in_progress', at: ago(90), note: 'Under review' }, { status: 'resolved', at: ago(60), note: 'Staff warned, passenger credited रू 50' }] },
  { id: 'cp-4', userId: 'u-p5', subject: 'Unsafe driving near Itahari', body: 'Driver was overspeeding with a full load.', category: 'safety', status: 'open', createdAt: ago(2), history: [{ status: 'open', at: ago(2), note: 'Complaint filed' }] },
];
