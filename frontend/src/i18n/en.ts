export const en = {
  appName: 'Nepal Transit Smart',
  tagline: 'One Platform for Smarter Travel in Nepal',
  hero: 'Arrive Smarter',
  greeting: 'Namaste, welcome',
  home: 'Home', trips: 'Trips', wallet: 'Wallet', alerts: 'Alerts', profile: 'Profile',
  login: 'Login', register: 'Register', logout: 'Log out', getStarted: 'Get Started',
  features: 'Features', howItWorks: 'How It Works', about: 'About', contact: 'Contact', problem: 'The Problem',
  search: 'Search', from: 'From', to: 'To', best: 'Best', cheapest: 'Cheapest', fastest: 'Fastest',
  book: 'Book', cancel: 'Cancel', save: 'Save', edit: 'Edit', delete: 'Delete', add: 'Add', close: 'Close', confirm: 'Confirm', back: 'Back', next: 'Next', submit: 'Submit', view: 'View',
  loading: 'Loading…', noData: 'Nothing here yet', seats: 'Seats', fare: 'Fare', total: 'Total', status: 'Status', name: 'Name', phone: 'Phone', actions: 'Actions',
  dashboard: 'Dashboard', settings: 'Settings', notifications: 'Notifications', language: 'Language', theme: 'Theme',
  contactUs: 'Contact Us', privacy: 'Privacy Policy', terms: 'Terms of Service',
} as const;
export type Dict = Record<keyof typeof en, string>;
