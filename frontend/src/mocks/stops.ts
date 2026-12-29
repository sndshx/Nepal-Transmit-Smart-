import type { Stop } from '@/types/stop';

export const stops: Stop[] = [
  { id: 'st-ratnapark', name: 'Ratna Park', nameNe: 'रत्नपार्क', city: 'Kathmandu', lat: 27.7056, lng: 85.3146, accessible: true },
  { id: 'st-koteshwor', name: 'Koteshwor', nameNe: 'कोटेश्वर', city: 'Kathmandu', lat: 27.6784, lng: 85.3494, accessible: true },
  { id: 'st-kalanki', name: 'Kalanki', nameNe: 'कलंकी', city: 'Kathmandu', lat: 27.6935, lng: 85.2813, accessible: false },
  { id: 'st-balaju', name: 'Balaju', nameNe: 'बालाजु', city: 'Kathmandu', lat: 27.7341, lng: 85.3043, accessible: false },
  { id: 'st-lagankhel', name: 'Lagankhel', nameNe: 'लगनखेल', city: 'Lalitpur', lat: 27.6667, lng: 85.3225, accessible: true },
  { id: 'st-chabahil', name: 'Chabahil', nameNe: 'चाबहिल', city: 'Kathmandu', lat: 27.7172, lng: 85.3463, accessible: true },
  { id: 'st-gongabu', name: 'Gongabu', nameNe: 'गोङ्गबु', city: 'Kathmandu', lat: 27.735, lng: 85.313, accessible: false },
  { id: 'st-thimi', name: 'Thimi', nameNe: 'थिमी', city: 'Bhaktapur', lat: 27.6783, lng: 85.3877, accessible: false },
  { id: 'st-satdobato', name: 'Satdobato', nameNe: 'सातदोबाटो', city: 'Lalitpur', lat: 27.6586, lng: 85.3265, accessible: true },
  { id: 'st-jawalakhel', name: 'Jawalakhel', nameNe: 'जावलाखेल', city: 'Lalitpur', lat: 27.6728, lng: 85.3135, accessible: true },
  { id: 'st-bhaktapur', name: 'Bhaktapur Bus Park', nameNe: 'भक्तपुर बसपार्क', city: 'Bhaktapur', lat: 27.671, lng: 85.4298, accessible: true },
  { id: 'st-itahari', name: 'Itahari Chowk', nameNe: 'इटहरी चोक', city: 'Itahari', lat: 26.6647, lng: 87.2718, accessible: true },
  { id: 'st-dharan', name: 'Dharan Bus Park', nameNe: 'धरान बसपार्क', city: 'Dharan', lat: 26.812, lng: 87.2837, accessible: true },
  { id: 'st-lakeside', name: 'Lakeside', nameNe: 'लेकसाइड', city: 'Pokhara', lat: 28.2096, lng: 83.9586, accessible: true },
  { id: 'st-prithvi', name: 'Prithvi Chowk', nameNe: 'पृथ्वी चोक', city: 'Pokhara', lat: 28.2133, lng: 83.9855, accessible: true },
];

export const cities = [
  { id: 'ktm', name: 'Kathmandu', nameNe: 'काठमाडौँ', lat: 27.7172, lng: 85.324, live: true },
  { id: 'ltp', name: 'Lalitpur', nameNe: 'ललितपुर', lat: 27.6588, lng: 85.3247, live: true },
  { id: 'bkt', name: 'Bhaktapur', nameNe: 'भक्तपुर', lat: 27.671, lng: 85.4298, live: true },
  { id: 'pkr', name: 'Pokhara', nameNe: 'पोखरा', lat: 28.2096, lng: 83.9856, live: true },
  { id: 'brt', name: 'Biratnagar', nameNe: 'विराटनगर', lat: 26.4525, lng: 87.2718, live: false },
  { id: 'itr', name: 'Itahari', nameNe: 'इटहरी', lat: 26.6647, lng: 87.2718, live: true },
  { id: 'dhr', name: 'Dharan', nameNe: 'धरान', lat: 26.812, lng: 87.2837, live: true },
  { id: 'brp', name: 'Bharatpur (Chitwan)', nameNe: 'भरतपुर (चितवन)', lat: 27.6833, lng: 84.4333, live: false },
  { id: 'btl', name: 'Butwal', nameNe: 'बुटवल', lat: 27.7006, lng: 83.4483, live: false },
  { id: 'brg', name: 'Birgunj', nameNe: 'वीरगञ्ज', lat: 27.0104, lng: 84.8779, live: false },
];
