import type { Route } from '@/types/route';

export const routes: Route[] = [
  { id: 'rt-1', name: 'Kalanki – Koteshwor', nameNe: 'कलंकी – कोटेश्वर', stopIds: ['st-kalanki', 'st-ratnapark', 'st-koteshwor'], distanceKm: 11, durationMin: 40, vehicleType: 'microbus', baseFare: 15, perKm: 1.8, operatorId: 'u-o1', active: true, color: '#DC143C', frequencyMin: 15 },
  { id: 'rt-2', name: 'Ratna Park – Lagankhel', nameNe: 'रत्नपार्क – लगनखेल', stopIds: ['st-ratnapark', 'st-jawalakhel', 'st-lagankhel', 'st-satdobato'], distanceKm: 8, durationMin: 30, vehicleType: 'tempo', baseFare: 15, perKm: 1.6, operatorId: 'u-o1', active: true, color: '#003893', frequencyMin: 12 },
  { id: 'rt-3', name: 'Balaju – Bhaktapur', nameNe: 'बालाजु – भक्तपुर', stopIds: ['st-balaju', 'st-gongabu', 'st-chabahil', 'st-thimi', 'st-bhaktapur'], distanceKm: 17, durationMin: 55, vehicleType: 'bus', baseFare: 20, perKm: 2, operatorId: 'u-o1', active: true, color: '#F4A300', frequencyMin: 20 },
  { id: 'rt-4', name: 'Itahari – Dharan', nameNe: 'इटहरी – धरान', stopIds: ['st-itahari', 'st-dharan'], distanceKm: 16, durationMin: 40, vehicleType: 'microbus', baseFare: 30, perKm: 2.2, operatorId: 'u-o2', active: true, color: '#16A34A', frequencyMin: 25 },
  { id: 'rt-5', name: 'Lakeside – Prithvi Chowk', nameNe: 'लेकसाइड – पृथ्वी चोक', stopIds: ['st-lakeside', 'st-prithvi'], distanceKm: 6, durationMin: 25, vehicleType: 'tempo', baseFare: 20, perKm: 2, operatorId: 'u-o2', active: true, color: '#7C3AED', frequencyMin: 18 },
];
