import type { Category, Product, Variant } from './types';

export const CATEGORIES: Category[] = [
  { id: 'rice-grains', name: 'Rice & Grains', tamilName: 'அரிசி & தானியம்', icon: '🌾', order: 1 },
  { id: 'dals-pulses', name: 'Dals & Pulses', tamilName: 'பருப்பு வகைகள்', icon: '🫘', order: 2 },
  { id: 'oils-ghee', name: 'Oils & Ghee', tamilName: 'எண்ணெய் & நெய்', icon: '🫗', order: 3 },
  { id: 'masala-spices', name: 'Masala & Spices', tamilName: 'மசாலா பொருட்கள்', icon: '🌶️', order: 4 },
  { id: 'dairy-icecream', name: 'Dairy & Ice Cream', tamilName: 'பால் & ஐஸ்கிரீம்', icon: '🍦', order: 5 },
  { id: 'snacks-beverages', name: 'Snacks & Drinks', tamilName: 'தின்பண்டம் & பானம்', icon: '🥤', order: 6 },
  { id: 'fruits-vegetables', name: 'Fruits & Vegetables', tamilName: 'காய்கறி & பழங்கள்', icon: '🥬', order: 7 },
  { id: 'personal-care', name: 'Personal Care', tamilName: 'அழகு சாதனம்', icon: '🧴', order: 8 },
  { id: 'home-care', name: 'Home Care', tamilName: 'வீட்டு பராமரிப்பு', icon: '🧼', order: 9 },
  { id: 'pooja-items', name: 'Pooja Items', tamilName: 'பூஜை பொருட்கள்', icon: '🪔', order: 10 },
  { id: 'stationery-fancy', name: 'Stationery & Fancy', tamilName: 'ஸ்டேஷனரி & ஃபேன்சி', icon: '✏️', order: 11 },
];

export const getCategory = (id: string) => CATEGORIES.find((c) => c.id === id);

type VariantSeed = [label: string, price: number, mrp?: number];

interface ProductSeed {
  id: string;
  name: string;
  tamilName?: string;
  brand?: string;
  categoryId: string;
  variants: VariantSeed[];
  tags?: string[];
  bestseller?: boolean;
  description?: string;
}

const SEED: ProductSeed[] = [
  // ---------- Rice & Grains (prices from the shop rate board) ----------
  { id: 'ponni-boiled-rice', name: 'Ponni Boiled Rice', tamilName: 'பொன்னி புழுங்கல் அரிசி', categoryId: 'rice-grains', bestseller: true, tags: ['arisi', 'ponni', 'puzhungal'], description: 'Everyday boiled Ponni rice sold loose from the shop sacks.', variants: [['5 kg', 360], ['10 kg', 700], ['26 kg bag', 1700], ['75 kg bag', 4900]] },
  { id: 'amirdha-gold-rice', name: 'Amirdha Gold Rice', tamilName: 'அமிர்தா கோல்ட் அரிசி', brand: 'Amirdha', categoryId: 'rice-grains', bestseller: true, tags: ['arisi', 'amirdha', 'gold'], variants: [['26 kg bag', 1650], ['75 kg bag', 4800]] },
  { id: 'rag-ponni-rice', name: 'RAG Ponni Rice', tamilName: 'RAG பொன்னி அரிசி', brand: 'RAG', categoryId: 'rice-grains', tags: ['arisi', 'ponni'], variants: [['26 kg bag', 1750]] },
  { id: 'aa-ppt-ponni-rice', name: 'AA PPT Ponni Rice', tamilName: 'AA PPT பொன்னி அரிசி', brand: 'AA', categoryId: 'rice-grains', tags: ['arisi', 'ponni'], variants: [['26 kg bag', 1750]] },
  { id: 'aa-white-ponni-rice', name: 'AA White Ponni Rice', tamilName: 'AA வெள்ளை பொன்னி அரிசி', brand: 'AA', categoryId: 'rice-grains', tags: ['arisi', 'ponni', 'raw rice'], variants: [['26 kg bag', 1950], ['75 kg bag', 5100]] },
  { id: 'sv-ponni-rice', name: 'SV Ponni Rice', tamilName: 'SV பொன்னி அரிசி', brand: 'SV', categoryId: 'rice-grains', tags: ['arisi', 'ponni'], variants: [['26 kg bag', 1950]] },
  { id: 'mr-idli-rice', name: 'MR Idli Rice', tamilName: 'MR இட்லி அரிசி', brand: 'MR', categoryId: 'rice-grains', bestseller: true, tags: ['idli arisi', 'idly rice'], variants: [['26 kg bag', 1250]] },
  { id: 'basmati-rice', name: 'Basmati Rice', tamilName: 'பாஸ்மதி அரிசி', categoryId: 'rice-grains', tags: ['biryani'], variants: [['1 kg', 140, 160], ['5 kg', 660, 750]] },
  { id: 'wheat-flour', name: 'Wheat Flour (Atta)', tamilName: 'கோதுமை மாவு', categoryId: 'rice-grains', tags: ['atta', 'godhumai'], variants: [['1 kg', 52, 60], ['5 kg', 245, 280]] },
  { id: 'rava', name: 'Rava / Sooji', tamilName: 'ரவை', categoryId: 'rice-grains', tags: ['sooji', 'upma'], variants: [['500 g', 32], ['1 kg', 60]] },
  { id: 'maida', name: 'Maida', tamilName: 'மைதா', categoryId: 'rice-grains', variants: [['500 g', 30], ['1 kg', 55]] },
  { id: 'ragi-flour', name: 'Ragi Flour', tamilName: 'ராகி மாவு', categoryId: 'rice-grains', tags: ['kezhvaragu', 'millet'], variants: [['500 g', 45], ['1 kg', 85]] },
  { id: 'poha', name: 'Poha / Aval', tamilName: 'அவல்', categoryId: 'rice-grains', tags: ['aval', 'flattened rice'], variants: [['500 g', 40]] },

  // ---------- Dals & Pulses ----------
  { id: 'toor-dal', name: 'Toor Dal', tamilName: 'துவரம் பருப்பு', categoryId: 'dals-pulses', bestseller: true, tags: ['thuvaram paruppu', 'sambar'], variants: [['500 g', 90], ['1 kg', 175, 190]] },
  { id: 'urad-dal', name: 'Urad Dal', tamilName: 'உளுந்து', categoryId: 'dals-pulses', tags: ['ulundhu', 'idli'], variants: [['500 g', 85], ['1 kg', 165]] },
  { id: 'moong-dal', name: 'Moong Dal', tamilName: 'பாசிப் பருப்பு', categoryId: 'dals-pulses', tags: ['pasi paruppu'], variants: [['500 g', 80], ['1 kg', 155]] },
  { id: 'chana-dal', name: 'Chana Dal', tamilName: 'கடலைப் பருப்பு', categoryId: 'dals-pulses', tags: ['kadalai paruppu'], variants: [['500 g', 55], ['1 kg', 105]] },
  { id: 'green-gram', name: 'Green Gram Whole', tamilName: 'பச்சைப் பயறு', categoryId: 'dals-pulses', tags: ['pachai payaru', 'moong'], variants: [['500 g', 70], ['1 kg', 135]] },
  { id: 'black-chana', name: 'Black Chana', tamilName: 'கொண்டைக் கடலை', categoryId: 'dals-pulses', tags: ['kondai kadalai'], variants: [['500 g', 60], ['1 kg', 115]] },
  { id: 'groundnut', name: 'Groundnut', tamilName: 'நிலக்கடலை', categoryId: 'dals-pulses', tags: ['kadalai', 'peanut'], variants: [['500 g', 85], ['1 kg', 165]] },

  // ---------- Oils & Ghee ----------
  { id: 'sunflower-oil', name: 'Sunflower Oil', tamilName: 'சூரியகாந்தி எண்ணெய்', categoryId: 'oils-ghee', bestseller: true, tags: ['ennai', 'cooking oil'], variants: [['500 ml', 85], ['1 L pouch', 160, 175], ['5 L can', 780, 850]] },
  { id: 'gingelly-oil', name: 'Gingelly Oil', tamilName: 'நல்லெண்ணெய்', categoryId: 'oils-ghee', tags: ['nallennai', 'sesame'], variants: [['500 ml', 160], ['1 L', 310]] },
  { id: 'coconut-oil', name: 'Coconut Oil', tamilName: 'தேங்காய் எண்ணெய்', categoryId: 'oils-ghee', tags: ['thengai ennai'], variants: [['200 ml', 75], ['500 ml', 175]] },
  { id: 'ghee', name: 'Ghee', tamilName: 'நெய்', categoryId: 'oils-ghee', tags: ['nei'], variants: [['200 ml', 130], ['500 ml', 315]] },
  { id: 'dalda-vanaspati', name: 'Vanaspati', tamilName: 'டால்டா', categoryId: 'oils-ghee', variants: [['500 g', 95]] },

  // ---------- Masala & Spices ----------
  { id: 'sakthi-chilli-powder', name: 'Chilli Powder', tamilName: 'மிளகாய்த் தூள்', brand: 'Sakthi', categoryId: 'masala-spices', bestseller: true, tags: ['milagai thool'], variants: [['50 g sachet', 20], ['100 g', 38], ['500 g', 180]] },
  { id: 'sakthi-turmeric-powder', name: 'Turmeric Powder', tamilName: 'மஞ்சள் தூள்', brand: 'Sakthi', categoryId: 'masala-spices', tags: ['manjal thool'], variants: [['50 g sachet', 20], ['100 g', 38]] },
  { id: 'sakthi-coriander-powder', name: 'Coriander Powder', tamilName: 'மல்லித் தூள்', brand: 'Sakthi', categoryId: 'masala-spices', tags: ['malli thool'], variants: [['100 g', 35], ['500 g', 160]] },
  { id: 'sakthi-sambar-powder', name: 'Sambar Powder', tamilName: 'சாம்பார் பொடி', brand: 'Sakthi', categoryId: 'masala-spices', bestseller: true, variants: [['50 g sachet', 20], ['100 g', 42], ['200 g', 80]] },
  { id: 'sakthi-rasam-powder', name: 'Rasam Powder', tamilName: 'ரசப் பொடி', brand: 'Sakthi', categoryId: 'masala-spices', variants: [['50 g sachet', 20], ['100 g', 42]] },
  { id: 'aachi-biryani-masala', name: 'Biryani Masala', tamilName: 'பிரியாணி மசாலா', brand: 'Aachi', categoryId: 'masala-spices', variants: [['50 g', 30]] },
  { id: 'aachi-chicken-masala', name: 'Chicken Masala', tamilName: 'சிக்கன் மசாலா', brand: 'Aachi', categoryId: 'masala-spices', variants: [['50 g', 30]] },
  { id: 'aachi-garam-masala', name: 'Garam Masala', tamilName: 'கரம் மசாலா', brand: 'Aachi', categoryId: 'masala-spices', variants: [['50 g', 32]] },
  { id: 'mustard-seeds', name: 'Mustard Seeds', tamilName: 'கடுகு', categoryId: 'masala-spices', tags: ['kadugu'], variants: [['100 g', 22], ['250 g', 50]] },
  { id: 'cumin-seeds', name: 'Cumin Seeds', tamilName: 'சீரகம்', categoryId: 'masala-spices', tags: ['seeragam', 'jeera'], variants: [['100 g', 45]] },
  { id: 'fenugreek', name: 'Fenugreek Seeds', tamilName: 'வெந்தயம்', categoryId: 'masala-spices', tags: ['vendhayam', 'methi'], variants: [['100 g', 25]] },
  { id: 'pepper', name: 'Black Pepper', tamilName: 'மிளகு', categoryId: 'masala-spices', tags: ['milagu'], variants: [['50 g', 60], ['100 g', 115]] },
  { id: 'tamarind', name: 'Tamarind', tamilName: 'புளி', categoryId: 'masala-spices', tags: ['puli'], variants: [['250 g', 45], ['500 g', 85]] },
  { id: 'salt', name: 'Iodised Salt', tamilName: 'உப்பு', categoryId: 'masala-spices', tags: ['uppu'], variants: [['1 kg', 22, 28]] },
  { id: 'sugar', name: 'Sugar', tamilName: 'சர்க்கரை', categoryId: 'masala-spices', bestseller: true, tags: ['sakkarai'], variants: [['1 kg', 48], ['5 kg', 230]] },
  { id: 'jaggery', name: 'Jaggery', tamilName: 'வெல்லம்', categoryId: 'masala-spices', tags: ['vellam'], variants: [['500 g', 55], ['1 kg', 105]] },
  { id: 'rich-garlic-pickle', name: 'Garlic Pickle', tamilName: 'பூண்டு ஊறுகாய்', brand: "Ruchi", categoryId: 'masala-spices', tags: ['oorugai'], variants: [['Sachet', 10], ['200 g jar', 70]] },

  // ---------- Dairy & Ice Cream ----------
  { id: 'aavin-milk', name: 'Aavin Milk', tamilName: 'ஆவின் பால்', brand: 'Aavin', categoryId: 'dairy-icecream', bestseller: true, tags: ['paal'], variants: [['500 ml', 26], ['1 L', 52]] },
  { id: 'curd', name: 'Curd', tamilName: 'தயிர்', categoryId: 'dairy-icecream', tags: ['thayir'], variants: [['200 g cup', 20], ['500 g', 45]] },
  { id: 'butter', name: 'Butter', tamilName: 'வெண்ணெய்', categoryId: 'dairy-icecream', tags: ['vennai'], variants: [['100 g', 62], ['500 g', 290]] },
  { id: 'paneer', name: 'Paneer', tamilName: 'பன்னீர்', categoryId: 'dairy-icecream', variants: [['200 g', 95]] },
  { id: 'le-scoope-cup', name: 'Le Scoope Ice Cream Cup', brand: 'Le Scoope', categoryId: 'dairy-icecream', bestseller: true, tags: ['icecream'], variants: [['Vanilla 100 ml', 20], ['Butterscotch 100 ml', 25], ['Family pack 700 ml', 180]] },
  { id: 'duets-ice-cream', name: 'Duets Ice Cream Bar', brand: 'Duets', categoryId: 'dairy-icecream', tags: ['icecream', 'bar'], variants: [['Single bar', 30]] },
  { id: 'kulfi', name: 'Kulfi', tamilName: 'குல்ஃபி', categoryId: 'dairy-icecream', tags: ['icecream'], variants: [['Single', 25]] },

  // ---------- Snacks & Drinks ----------
  { id: 'marie-biscuit', name: 'Marie Biscuit', categoryId: 'snacks-beverages', tags: ['biscuit'], variants: [['Small pack', 10], ['250 g', 45]] },
  { id: 'cream-biscuit', name: 'Cream Biscuit', categoryId: 'snacks-beverages', tags: ['biscuit'], variants: [['Single pack', 10], ['Family pack', 40]] },
  { id: 'rusk', name: 'Rusk', tamilName: 'ரஸ்க்', categoryId: 'snacks-beverages', variants: [['200 g', 40]] },
  { id: 'mixture', name: 'Mixture', tamilName: 'மிக்சர்', categoryId: 'snacks-beverages', bestseller: true, tags: ['kaara boondhi'], variants: [['100 g', 25], ['250 g', 60]] },
  { id: 'murukku', name: 'Murukku', tamilName: 'முறுக்கு', categoryId: 'snacks-beverages', variants: [['200 g', 55]] },
  { id: 'potato-chips', name: 'Potato Chips', categoryId: 'snacks-beverages', variants: [['Small pack', 10], ['Large pack', 20]] },
  { id: 'pepsi', name: 'Pepsi', brand: 'Pepsi', categoryId: 'snacks-beverages', tags: ['cool drinks', 'soft drink'], variants: [['250 ml', 20], ['600 ml', 40], ['1.25 L', 70]] },
  { id: 'mineral-water', name: 'Mineral Water', tamilName: 'குடிநீர்', categoryId: 'snacks-beverages', variants: [['1 L', 20], ['20 L can', 60]] },
  { id: 'tea-powder', name: 'Tea Powder', tamilName: 'தேயிலை', categoryId: 'snacks-beverages', bestseller: true, tags: ['tea', 'chai'], variants: [['100 g', 45], ['250 g', 110], ['500 g', 215]] },
  { id: 'coffee-powder', name: 'Coffee Powder', tamilName: 'காபி பொடி', categoryId: 'snacks-beverages', tags: ['filter coffee'], variants: [['100 g', 90], ['250 g', 215]] },
  { id: 'horlicks', name: 'Health Drink Mix', categoryId: 'snacks-beverages', tags: ['horlicks', 'boost'], variants: [['200 g', 135], ['500 g', 310]] },
  { id: 'pass-pass', name: 'Pass Pass Mouth Freshener', brand: 'Pass Pass', categoryId: 'snacks-beverages', variants: [['Sachet', 5], ['Strip of 12', 55]] },
  { id: 'chocolate', name: 'Chocolate', categoryId: 'snacks-beverages', variants: [['Single', 10], ['Pack of 10', 90]] },

  // ---------- Fruits & Vegetables ----------
  { id: 'onion', name: 'Onion', tamilName: 'வெங்காயம்', categoryId: 'fruits-vegetables', bestseller: true, tags: ['vengayam', 'big onion'], variants: [['500 g', 22], ['1 kg', 40]] },
  { id: 'small-onion', name: 'Small Onion', tamilName: 'சின்ன வெங்காயம்', categoryId: 'fruits-vegetables', tags: ['sambar vengayam', 'shallot'], variants: [['250 g', 35], ['500 g', 65]] },
  { id: 'tomato', name: 'Tomato', tamilName: 'தக்காளி', categoryId: 'fruits-vegetables', bestseller: true, tags: ['thakkali'], variants: [['500 g', 20], ['1 kg', 38]] },
  { id: 'potato', name: 'Potato', tamilName: 'உருளைக்கிழங்கு', categoryId: 'fruits-vegetables', tags: ['urulai'], variants: [['1 kg', 42]] },
  { id: 'garlic', name: 'Garlic', tamilName: 'பூண்டு', categoryId: 'fruits-vegetables', tags: ['poondu'], variants: [['250 g', 45], ['500 g', 85]] },
  { id: 'ginger', name: 'Ginger', tamilName: 'இஞ்சி', categoryId: 'fruits-vegetables', tags: ['inji'], variants: [['250 g', 30]] },
  { id: 'green-chilli', name: 'Green Chilli', tamilName: 'பச்சை மிளகாய்', categoryId: 'fruits-vegetables', variants: [['250 g', 18]] },
  { id: 'curry-leaves', name: 'Curry Leaves', tamilName: 'கறிவேப்பிலை', categoryId: 'fruits-vegetables', tags: ['karuveppilai'], variants: [['1 bunch', 10]] },
  { id: 'coriander-leaves', name: 'Coriander Leaves', tamilName: 'கொத்தமல்லி', categoryId: 'fruits-vegetables', tags: ['kothamalli'], variants: [['1 bunch', 12]] },
  { id: 'banana', name: 'Banana', tamilName: 'வாழைப்பழம்', categoryId: 'fruits-vegetables', bestseller: true, tags: ['vazhaipazham'], variants: [['6 pcs', 40], ['1 dozen', 75]] },
  { id: 'coconut', name: 'Coconut', tamilName: 'தேங்காய்', categoryId: 'fruits-vegetables', tags: ['thengai'], variants: [['1 pc', 35]] },
  { id: 'lemon', name: 'Lemon', tamilName: 'எலுமிச்சை', categoryId: 'fruits-vegetables', tags: ['elumichai'], variants: [['4 pcs', 20]] },

  // ---------- Personal Care ----------
  { id: 'clinic-plus-shampoo', name: 'Clinic Plus Shampoo', brand: 'Clinic Plus', categoryId: 'personal-care', bestseller: true, tags: ['shampoo'], variants: [['Sachet', 3], ['Strip of 16', 45], ['175 ml bottle', 110]] },
  { id: 'chik-shampoo', name: 'Chik Shampoo', brand: 'Chik', categoryId: 'personal-care', tags: ['shampoo'], variants: [['Sachet', 2], ['Strip of 16', 30]] },
  { id: 'ponvandu-shampoo', name: 'Ponvandu Shampoo', brand: 'Ponvandu', categoryId: 'personal-care', tags: ['shampoo'], variants: [['Sachet', 2], ['Strip of 16', 30]] },
  { id: 'bath-soap', name: 'Bath Soap', tamilName: 'குளியல் சோப்பு', categoryId: 'personal-care', bestseller: true, tags: ['lifebuoy', 'lux', 'soap'], variants: [['100 g', 38], ['Pack of 4', 145]] },
  { id: 'glow-lovely-cream', name: 'Glow & Lovely Cream', brand: 'Glow & Lovely', categoryId: 'personal-care', tags: ['face cream'], variants: [['Sachet', 10], ['25 g tube', 55], ['50 g tube', 99]] },
  { id: 'gillette-guard-blade', name: 'Gillette Guard Razor Blade', brand: 'Gillette', categoryId: 'personal-care', tags: ['shaving', 'razor'], variants: [['Single blade', 10], ['Pack of 5', 45]] },
  { id: 'toothpaste', name: 'Toothpaste', tamilName: 'பற்பசை', categoryId: 'personal-care', tags: ['colgate'], variants: [['50 g', 30], ['100 g', 58], ['200 g', 110]] },
  { id: 'toothbrush', name: 'Toothbrush', categoryId: 'personal-care', variants: [['Single', 25], ['Pack of 3', 65]] },
  { id: 'hair-oil', name: 'Coconut Hair Oil', tamilName: 'தலை எண்ணெய்', categoryId: 'personal-care', tags: ['parachute'], variants: [['100 ml', 45], ['250 ml', 105]] },
  { id: 'talcum-powder', name: 'Talcum Powder', categoryId: 'personal-care', variants: [['50 g', 35], ['100 g', 65]] },
  { id: 'sanitary-pads', name: 'Sanitary Pads', categoryId: 'personal-care', variants: [['Pack of 8', 55], ['Pack of 16', 105]] },

  // ---------- Home Care ----------
  { id: 'exo-dishwash-bar', name: 'Exo Dishwash Bar', brand: 'Exo', categoryId: 'home-care', bestseller: true, tags: ['bar soap', 'vessel wash'], variants: [['Single bar', 10], ['Pack of 4', 38]] },
  { id: 'vim-liquid', name: 'Dishwash Liquid', brand: 'Vim', categoryId: 'home-care', tags: ['vim', 'gel'], variants: [['250 ml', 55], ['500 ml refill', 99]] },
  { id: 'detergent-powder', name: 'Detergent Powder', tamilName: 'சலவை பொடி', categoryId: 'home-care', bestseller: true, tags: ['surf', 'rin', 'washing powder'], variants: [['500 g', 55], ['1 kg', 105], ['4 kg', 380]] },
  { id: 'detergent-bar', name: 'Detergent Bar', tamilName: 'சலவை சோப்பு', categoryId: 'home-care', variants: [['Single bar', 12], ['Pack of 4', 45]] },
  { id: 'comfort-fabric-conditioner', name: 'Comfort Fabric Conditioner', brand: 'Comfort', categoryId: 'home-care', variants: [['Sachet', 5], ['Strip of 16', 70], ['220 ml', 90]] },
  { id: 'phenyl', name: 'Floor Cleaner', tamilName: 'ஃபினாயில்', categoryId: 'home-care', tags: ['lizol', 'phenyl'], variants: [['500 ml', 95], ['1 L', 175]] },
  { id: 'toilet-cleaner', name: 'Toilet Cleaner', categoryId: 'home-care', tags: ['harpic'], variants: [['500 ml', 95]] },
  { id: 'scrub-pad', name: 'Scrub Pad', categoryId: 'home-care', variants: [['Single', 10], ['Pack of 3', 28]] },
  { id: 'broom', name: 'Broom', tamilName: 'விளக்குமாறு', categoryId: 'home-care', tags: ['thudappam'], variants: [['Single', 60]] },
  { id: 'garbage-bags', name: 'Garbage Bags', categoryId: 'home-care', variants: [['Pack of 30', 65]] },
  { id: 'fevikwik', name: 'Fevikwik', brand: 'Pidilite', categoryId: 'home-care', tags: ['glue', 'adhesive'], variants: [['Sachet', 5], ['Strip of 12', 55]] },
  { id: 'matchbox', name: 'Match Box', tamilName: 'தீப்பெட்டி', categoryId: 'home-care', variants: [['Single', 2], ['Pack of 10', 18]] },
  { id: 'mosquito-coil', name: 'Mosquito Coil', tamilName: 'கொசு சுருள்', categoryId: 'home-care', variants: [['Pack of 10', 45]] },

  // ---------- Pooja Items ----------
  { id: 'agarbatti', name: 'Agarbatti', tamilName: 'ஊதுபத்தி', categoryId: 'pooja-items', bestseller: true, tags: ['incense', 'oodhubathi'], variants: [['Small pack', 20], ['Large pack', 60]] },
  { id: 'camphor', name: 'Camphor', tamilName: 'கற்பூரம்', categoryId: 'pooja-items', tags: ['karpooram'], variants: [['50 g', 45], ['100 g', 85]] },
  { id: 'pooja-oil', name: 'Pooja Lamp Oil', tamilName: 'விளக்கெண்ணெய்', categoryId: 'pooja-items', variants: [['500 ml', 110], ['1 L', 210]] },
  { id: 'cotton-wicks', name: 'Cotton Wicks', tamilName: 'திரி', categoryId: 'pooja-items', tags: ['thiri'], variants: [['Pack', 25]] },
  { id: 'kumkum-sandal', name: 'Kumkum & Sandal', tamilName: 'குங்குமம் & சந்தனம்', categoryId: 'pooja-items', variants: [['Set', 40]] },
  { id: 'vibhuti', name: 'Vibhuti', tamilName: 'விபூதி', categoryId: 'pooja-items', variants: [['Packet', 20]] },

  // ---------- Stationery & Fancy ----------
  { id: 'notebook-long', name: 'Long Notebook', tamilName: 'நோட்டு புத்தகம்', categoryId: 'stationery-fancy', bestseller: true, tags: ['note', 'school'], variants: [['172 pages', 45], ['Pack of 6', 250]] },
  { id: 'notebook-short', name: 'Short Notebook', categoryId: 'stationery-fancy', tags: ['note', 'school'], variants: [['100 pages', 28], ['Pack of 6', 155]] },
  { id: 'ball-pen', name: 'Ball Pen', tamilName: 'பேனா', categoryId: 'stationery-fancy', variants: [['Single', 10], ['Pack of 5', 45]] },
  { id: 'pencil-box', name: 'Pencil Box', categoryId: 'stationery-fancy', variants: [['Pack of 10', 50]] },
  { id: 'geometry-box', name: 'Geometry Box', categoryId: 'stationery-fancy', variants: [['Single', 95]] },
  { id: 'a4-sheets', name: 'A4 Sheets', categoryId: 'stationery-fancy', variants: [['100 sheets', 90]] },
  { id: 'school-bag', name: 'School Bag', categoryId: 'stationery-fancy', variants: [['Single', 450]] },
  { id: 'hair-clips', name: 'Hair Clips', tamilName: 'ஹேர் கிளிப்', categoryId: 'stationery-fancy', tags: ['fancy'], variants: [['Card', 25]] },
  { id: 'bangles', name: 'Bangles', tamilName: 'வளையல்', categoryId: 'stationery-fancy', tags: ['valayal', 'fancy'], variants: [['Dozen', 60]] },
  { id: 'hair-band', name: 'Hair Band', categoryId: 'stationery-fancy', tags: ['fancy', 'rubber band'], variants: [['Pack', 20]] },
  { id: 'toys', name: 'Small Toys', tamilName: 'விளையாட்டு பொருள்', categoryId: 'stationery-fancy', variants: [['Single', 50]] },
];

const buildVariants = (productId: string, seeds: VariantSeed[]): Variant[] =>
  seeds.map(([label, price, mrp], index) => ({
    id: `${productId}-v${index + 1}`,
    label,
    price,
    mrp: mrp ?? price,
    stock: 50,
  }));

export const SEED_PRODUCTS: Product[] = SEED.map((seed) => ({
  id: seed.id,
  name: seed.name,
  tamilName: seed.tamilName,
  brand: seed.brand,
  description: seed.description,
  imageUrl: `/products/${seed.id}.jpg`,
  categoryId: seed.categoryId,
  variants: buildVariants(seed.id, seed.variants),
  tags: seed.tags ?? [],
  isAvailable: true,
  isBestseller: seed.bestseller ?? false,
  createdAt: new Date('2026-01-01').toISOString(),
}));
