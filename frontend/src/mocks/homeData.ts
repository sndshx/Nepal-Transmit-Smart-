export interface RouteOption {
  id: 'best' | 'cheapest' | 'fastest';
  labelEn: string;
  labelNe: string;
  vehicleEn: string;
  vehicleNe: string;
  routeName: string;
  fareNpr: number;
  durationMin: number;
  seatsLeft: number;
  etaMin: number;
  score: number;
  color: string;
}

export const DEMO_ROUTE_OPTIONS: RouteOption[] = [
  {
    id: 'best',
    labelEn: 'Best',
    labelNe: 'उत्तम',
    vehicleEn: 'Sajha Electric Bus',
    vehicleNe: 'साझा इलेक्ट्रिक बस',
    routeName: 'Ring Road Express',
    fareNpr: 35,
    durationMin: 24,
    seatsLeft: 11,
    etaMin: 3,
    score: 94,
    color: '#DC143C',
  },
  {
    id: 'cheapest',
    labelEn: 'Cheapest',
    labelNe: 'सस्तो',
    vehicleEn: 'Green Safa Tempo',
    vehicleNe: 'हरियो सफा टेम्पो',
    routeName: 'Ratna Park – Koteshwor Direct',
    fareNpr: 20,
    durationMin: 32,
    seatsLeft: 4,
    etaMin: 5,
    score: 86,
    color: '#16A34A',
  },
  {
    id: 'fastest',
    labelEn: 'Fastest',
    labelNe: 'छिटो',
    vehicleEn: 'Smart Micro-Bus',
    vehicleNe: 'स्मार्ट माइक्रो बस',
    routeName: 'Tinkune Flyover Express',
    fareNpr: 40,
    durationMin: 18,
    seatsLeft: 6,
    etaMin: 2,
    score: 91,
    color: '#F4A300',
  },
];

export const FEATURE_TABS = [
  {
    id: 'passenger',
    labelEn: 'Passenger',
    labelNe: 'यात्रु',
    items: [
      ['Smart Route Search', 'स्मार्ट रुट खोज'],
      ['Fastest and Cheapest Route', 'छिटो र सस्तो रुट'],
      ['Transport Comparison', 'यातायात तुलना'],
      ['Nearby Stops', 'नजिकका बिसौनी'],
      ['Fare Information', 'भाडा जानकारी'],
      ['Saved Routes', 'सुरक्षित रुटहरू'],
      ['Travel History', 'यात्रा इतिहास'],
      ['Live Vehicle Tracking', 'लाइभ सवारी ट्र्याकिङ'],
      ['Real-time ETA', 'वास्तविक समय ETA'],
      ['Seat Availability', 'सिट उपलब्धता'],
      ['Digital Ticket', 'डिजिटल टिकट'],
      ['QR Boarding', 'QR बोर्डिङ'],
      ['Smart Notifications', 'स्मार्ट सूचनाहरू'],
      ['Emergency / SOS', 'आपतकालीन / SOS'],
      ['Rating and Feedback', 'मूल्याङ्कन र प्रतिक्रिया'],
      ['Multi-language', 'बहु-भाषा'],
      ['Offline Maps and Schedules', 'अफलाइन नक्सा र समयतालिका'],
      ['Digital Wallet Payments', 'डिजिटल वालेट भुक्तानी'],
      ['Multi-modal Trip Planner', 'मल्टी-मोडल यात्रा योजनाकार'],
      ['Trip Sharing', 'यात्रा साझेदारी'],
      ['Fare Estimator', 'भाडा अनुमानक'],
      ['Accessibility Filters', 'पहुँच फिल्टरहरू'],
      ['Destination Alarm', 'गन्तव्य अलार्म'],
      ['Crowd Level Indicator', 'भीड स्तर सूचक'],
      ['Voice Search', 'भ्वाइस खोज'],
      ['Passes and Rewards', 'पास र पुरस्कार'],
    ],
  },
  {
    id: 'operator',
    labelEn: 'Driver and Operator',
    labelNe: 'चालक र अपरेटर',
    items: [
      ['Vehicle Management', 'सवारी व्यवस्थापन'],
      ['Driver Management', 'चालक व्यवस्थापन'],
      ['Route Management', 'रुट व्यवस्थापन'],
      ['Trip and Schedule Management', 'यात्रा र समयतालिका'],
      ['Vehicle Location Updates', 'सवारी स्थान अपडेट'],
      ['Seat / Availability Management', 'सिट / उपलब्धता व्यवस्थापन'],
      ['Maintenance Records', 'मर्मत अभिलेख'],
      ['Driver Mobile App', 'चालक मोबाइल एप'],
      ['Fuel and Expense Tracking', 'इन्धन र खर्च ट्र्याकिङ'],
      ['Earnings and Revenue Reports', 'आम्दानी र राजस्व रिपोर्ट'],
      ['Shift and Roster Planning', 'सिफ्ट र रोस्टर योजना'],
      ['Driver Performance Rating', 'चालक प्रदर्शन मूल्याङ्कन'],
      ['Document Expiry Alerts', 'कागजात म्याद सूचना'],
      ['Geofence and Speed Alerts', 'जियोफेन्स र गति सूचना'],
      ['Trip Replay', 'यात्रा रिप्ले'],
      ['Passenger Load Count', 'यात्रु भार गणना'],
    ],
  },
  {
    id: 'admin',
    labelEn: 'Admin',
    labelNe: 'प्रशासक',
    items: [
      ['User Management', 'प्रयोगकर्ता व्यवस्थापन'],
      ['Driver / Operator Verification', 'चालक / अपरेटर प्रमाणीकरण'],
      ['Vehicle Management', 'सवारी व्यवस्थापन'],
      ['Route Management', 'रुट व्यवस्थापन'],
      ['Booking Monitoring', 'बुकिङ अनुगमन'],
      ['Complaint Management', 'गुनासो व्यवस्थापन'],
      ['Maintenance Monitoring', 'मर्मत अनुगमन'],
      ['Analytics Dashboard', 'विश्लेषण ड्यासबोर्ड'],
      ['Announcements', 'घोषणाहरू'],
      ['Role and Permission Control', 'भूमिका र अनुमति नियन्त्रण'],
      ['Fare and Policy Settings', 'भाडा र नीति सेटिङ'],
      ['Complaint Ticket Workflow', 'गुनासो टिकट कार्यप्रवाह'],
      ['Audit Logs', 'अडिट लगहरू'],
      ['Report Export', 'रिपोर्ट निर्यात'],
      ['Live Fleet Map', 'लाइभ फ्लीट नक्सा'],
      ['Payment and Settlement Monitoring', 'भुक्तानी र सेटलमेन्ट अनुगमन'],
      ['SOS Monitoring Dashboard', 'SOS अनुगमन ड्यासबोर्ड'],
    ],
  },
  {
    id: 'platform',
    labelEn: 'Platform and Security',
    labelNe: 'प्लेटफर्म र सुरक्षा',
    items: [
      ['Secure Login (JWT, role-based access)', 'सुरक्षित लगइन (JWT, भूमिका-आधारित)'],
      ['OTP Phone Verification', 'OTP फोन प्रमाणीकरण'],
      ['Real-time Sync', 'वास्तविक समय सिङ्क'],
      ['Multi-channel Alerts (push, SMS, email)', 'बहु-च्यानल सूचना (पुश, SMS, इमेल)'],
      ['Backup and Recovery', 'ब्याकअप र रिकभरी'],
      ['Responsive Web and Mobile', 'उत्तरदायी वेब र मोबाइल'],
      ['Open API', 'ओपन API'],
      ['Privacy and Data Protection', 'गोपनीयता र डेटा सुरक्षा'],
    ],
  },
] as const;

export const HOW_IT_WORKS_STEPS = [
  { en: 'Enter Destination', ne: 'गन्तव्य लेख्नुहोस्', descEn: 'Type any stop across Kathmandu, Pokhara, or Terai.', descNe: 'काठमाडौँ, पोखरा वा तराईको कुनै पनि बिसौनी छान्नुहोस्।' },
  { en: 'Find Available Transport', ne: 'उपलब्ध सवारी खोज्नुहोस्', descEn: 'See buses, micro-buses & Safa tempos on that corridor.', descNe: 'बस, माइक्रो र सफा टेम्पो तुरुन्तै हेर्नुहोस्।' },
  { en: 'Calculate Routes', ne: 'रुट गणना गर्नुहोस्', descEn: 'Multi-modal paths computed with live road conditions.', descNe: 'सडकको अवस्था अनुसार उत्तम बाटो गणना।' },
  { en: 'Compare Time, Fare and Availability', ne: 'समय, भाडा र सिट तुलना', descEn: 'Side-by-side NPR fare, ETA, and open seat count.', descNe: 'भाडा (रू), समय र खाली सिट तुलना गर्नुहोस्।' },
  { en: 'Recommend Best Route', ne: 'उत्तम रुट सिफारिस', descEn: 'AI scores every option from 0–100 for your trip.', descNe: 'AI ले ०–१०० स्कोर सहित उत्तम रुट दिन्छ।' },
  { en: 'Track Vehicle Live', ne: 'लाइभ सवारी ट्र्याक', descEn: 'Watch your bus approach on the real-time map.', descNe: 'नक्सामा सवारी आएको लाइभ हेर्नुहोस्।' },
  { en: 'Book Digital Ticket', ne: 'डिजिटल टिकट बुक', descEn: 'Pay with eSewa or Khalti and get an instant QR pass.', descNe: 'eSewa वा Khalti बाट तिरेर QR टिकट पाउनुहोस्।' },
  { en: 'Complete Journey', ne: 'यात्रा सम्पन्न गर्नुहोस्', descEn: 'Get destination alarms before your stop arrives.', descNe: 'तपाईंको बिसौनी आउनु अघि अलार्म पाउनुहोस्।' },
  { en: 'Give Rating and Feedback', ne: 'मूल्याङ्कन र प्रतिक्रिया', descEn: 'Help improve Nepal’s public transit quality.', descNe: 'नेपालको सार्वजनिक यातायात सुधार गर्न मद्दत गर्नुहोस्।' },
];

export const NEPAL_CITIES_STATS = [
  { name: 'Kathmandu', nameNe: 'काठमाडौँ', belt: 'Hilly', live: true, routes: 48, vehicles: 420, x: 0.42, y: 0.15 },
  { name: 'Lalitpur', nameNe: 'ललितपुर', belt: 'Hilly', live: true, routes: 24, vehicles: 185, x: 0.45, y: 0.05 },
  { name: 'Bhaktapur', nameNe: 'भक्तपुर', belt: 'Hilly', live: true, routes: 18, vehicles: 130, x: 0.56, y: 0.10 },
  { name: 'Pokhara', nameNe: 'पोखरा', belt: 'Hilly', live: true, routes: 22, vehicles: 160, x: -0.45, y: 0.45 },
  { name: 'Itahari', nameNe: 'इटहरी', belt: 'Terai', live: true, routes: 14, vehicles: 95, x: 1.55, y: -0.65 },
  { name: 'Dharan', nameNe: 'धरान', belt: 'Hilly', live: true, routes: 12, vehicles: 80, x: 1.58, y: -0.45 },
  { name: 'Biratnagar', nameNe: 'विराटनगर', belt: 'Terai', live: false, routes: 16, vehicles: 110, x: 1.55, y: -0.82 },
  { name: 'Bharatpur', nameNe: 'भरतपुर', belt: 'Terai', live: false, routes: 14, vehicles: 90, x: -0.15, y: -0.10 },
  { name: 'Butwal', nameNe: 'बुटवल', belt: 'Terai', live: false, routes: 15, vehicles: 105, x: -0.85, y: -0.10 },
  { name: 'Birgunj', nameNe: 'वीरगञ्ज', belt: 'Terai', live: false, routes: 12, vehicles: 85, x: 0.20, y: -0.55 },
];

export const TESTIMONIALS = [
  {
    name: 'Sita Gurung',
    roleEn: 'Kathmandu Commuter',
    roleNe: 'काठमाडौँ यात्रु',
    quoteEn: 'I no longer wait 30 minutes at Ratna Park guessing which bus has seats. Live ETA and NPR fare transparency changed my daily office commute.',
    quoteNe: 'रत्नपार्कमा कुन बसमा सिट छ भनेर अब ३० मिनेट कुर्नुपर्दैन। लाइभ ETA ले मेरो दैनिक यात्रा सहज बनायो।',
  },
  {
    name: 'Ramesh Shrestha',
    roleEn: 'Dharan Student',
    roleNe: 'धरान विद्यार्थी',
    quoteEn: 'Comparing the cheapest Safa tempo vs fastest micro-bus saves me money every week, and offline schedules work even on hill roads.',
    quoteNe: 'सस्तो सफा टेम्पो र छिटो माइक्रो तुलना गर्दा मेरो हरेक हप्ता पैसा बचत हुन्छ।',
  },
  {
    name: 'Binod Rai',
    roleEn: 'Pokhara Tempo Driver',
    roleNe: 'पोखरा टेम्पो चालक',
    quoteEn: 'Passengers know exactly when I arrive at Lakeside and Prithvi Chowk. Digital QR boarding means zero change-coin arguments.',
    quoteNe: 'लेकसाइड र पृथ्वी चोकमा यात्रुहरूले मेरो समय सजिलै थाहा पाउँछन्। QR ले खुद्रा पैसाको झन्झट हटायो।',
  },
  {
    name: 'Anita Tharu',
    roleEn: 'Biratnagar Fleet Owner',
    roleNe: 'विराटनगर सवारी सञ्चालक',
    quoteEn: 'Managing 28 buses, shift rosters, and daily revenue reports in one dashboard has cut our fuel waste by nearly 18%.',
    quoteNe: 'एउटै ड्यासबोर्डबाट २८ बस र दैनिक आम्दानी हेर्न पाउँदा इन्धन खर्च १८% ले घटेको छ।',
  },
];

export const FAQS = [
  {
    qEn: 'How does live vehicle tracking work across Nepal?',
    qNe: 'नेपालभर लाइभ सवारी ट्र्याकिङ कसरी काम गर्छ?',
    aEn: 'Registered drivers use the lightweight Driver Mobile App (or onboard GPS) to stream location pings over low-bandwidth Socket.IO channels, updating passenger maps in real time.',
    aNe: 'चालक मोबाइल एप वा GPS मार्फत कम इन्टरनेटमा पनि वास्तविक समयमा सवारीको स्थान यात्रुको नक्सामा देखिन्छ।',
  },
  {
    qEn: 'Which digital payments are supported?',
    qNe: 'कुन-कुन डिजिटल भुक्तानी चल्छ?',
    aEn: 'Passengers can pay seamlessly using eSewa, Khalti, or transit passes with instant QR boarding tickets—no exact cash needed.',
    aNe: 'यात्रुहरूले eSewa, Khalti वा ट्रान्जिट पासबाट भुक्तानी गरी तुरुन्तै QR टिकट प्राप्त गर्न सक्छन्।',
  },
  {
    qEn: 'Does it work offline in hilly areas with weak signal?',
    qNe: 'नेटवर्क कमजोर हुने पहाडी क्षेत्रमा अफलाइन काम गर्छ?',
    aEn: 'Yes! Route maps, stop directories, fare charts, and downloaded schedules work completely offline and sync automatically once signal returns.',
    aNe: 'हो! रुट नक्सा, बिसौनी सूची, भाडा दर र समयतालिका अफलाइनमा पनि चल्छ र नेटवर्क आएपछि सिङ्क हुन्छ।',
  },
  {
    qEn: 'How can a driver or fleet operator sign up?',
    qNe: 'चालक वा सवारी सञ्चालक कसरी दर्ता हुन सक्छन्?',
    aEn: 'Operators register their fleet with vehicle documents and bluebook verification. Once approved by Admin, drivers receive OTP login credentials.',
    aNe: 'सञ्चालकले सवारी कागजात र ब्लुबुक प्रमाणित गरेपछि चालकले OTP लगइन प्राप्त गर्छन्।',
  },
  {
    qEn: 'How does the Emergency / SOS safety feature work?',
    qNe: 'आपतकालीन / SOS सुरक्षा सुविधा कसरी काम गर्छ?',
    aEn: 'Pressing SOS shares your live GPS coordinates, vehicle plate number, and trip details immediately with trusted contacts and the 24/7 Admin SOS Monitoring Dashboard.',
    aNe: 'SOS थिच्दा तपाईंको लाइभ स्थान, सवारी नम्बर र यात्रा विवरण तुरुन्तै नजिकका व्यक्ति र प्रशासन ड्यासबोर्डमा पुग्छ।',
  },
  {
    qEn: 'Is my personal travel data sold to third parties?',
    qNe: 'के मेरो व्यक्तिगत यात्रा डेटा अरूलाई बेचिन्छ?',
    aEn: 'Never. Personal travel data is strictly encrypted and never sold. Only anonymized, aggregated corridor demand insights are used to improve city transit.',
    aNe: 'कहिल्यै होइन। तपाईंको व्यक्तिगत डेटा सुरक्षित र गोप्य रहन्छ र कहिल्यै बिक्री गरिँदैन।',
  },
];
