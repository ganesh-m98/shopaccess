import type { Category } from '../types';

export const CATEGORIES: Category[] = [
  { id: 'rice-grains', name: 'Rice & Flours', tamilName: 'அரிசி & மாவு', icon: '🌾', order: 1 },
  { id: 'dals-pulses', name: 'Dals & Pulses', tamilName: 'பருப்பு வகைகள்', icon: '🫘', order: 2 },
  { id: 'oils-ghee', name: 'Oils & Ghee', tamilName: 'எண்ணெய் & நெய்', icon: '🫗', order: 3 },
  { id: 'masala-spices', name: 'Masala & Spices', tamilName: 'மசாலா பொருட்கள்', icon: '🌶️', order: 4 },
  { id: 'dairy-icecream', name: 'Dairy & Ice Cream', tamilName: 'பால் & ஐஸ்கிரீம்', icon: '🍦', order: 5 },
  { id: 'snacks-beverages', name: 'Snacks & Drinks', tamilName: 'தின்பண்டம் & பானம்', icon: '🥤', order: 6 },
  { id: 'fruits-vegetables', name: 'Fruits & Vegetables', tamilName: 'காய்கறி & பழங்கள்', icon: '🥬', order: 7 },
  { id: 'personal-care', name: 'Personal Care', tamilName: 'அழகு சாதனம்', icon: '🧴', order: 8 },
  { id: 'home-care', name: 'Home Care', tamilName: 'வீட்டு பராமரிப்பு', icon: '🧼', order: 9 },
  { id: 'baby-care', name: 'Baby Care', tamilName: 'குழந்தை பொருட்கள்', icon: '👶', order: 10 },
  { id: 'health-wellness', name: 'Health & Wellness', tamilName: 'மருந்து & நலம்', icon: '💊', order: 11 },
  { id: 'pooja-items', name: 'Pooja Items', tamilName: 'பூஜை பொருட்கள்', icon: '🪔', order: 12 },
  { id: 'stationery-fancy', name: 'Stationery & Fancy', tamilName: 'ஸ்டேஷனரி & ஃபேன்சி', icon: '✏️', order: 13 },
];

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id);
