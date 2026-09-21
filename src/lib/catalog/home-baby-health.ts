import type { ProductSeed } from './types';

export const HOME: ProductSeed[] = [
  // ---- Laundry ----
  { id: 'detergent-powder', name: 'Detergent Powder', tamilName: 'சலவை பொடி', categoryId: 'home-care', bestseller: true, tags: ['surf', 'rin', 'washing powder'], variants: [['500 g', 55], ['1 kg', 105], ['2 kg', 200], ['4 kg', 380]] },
  { id: 'detergent-bar', name: 'Detergent Bar', tamilName: 'சலவை சோப்பு', categoryId: 'home-care', bestseller: true, variants: [['Single bar', 12], ['Pack of 3', 34], ['Pack of 4', 45]] },
  { id: 'liquid-detergent', name: 'Liquid Detergent', categoryId: 'home-care', variants: [['500 ml', 115], ['1 L', 210]] },
  { id: 'comfort-fabric-conditioner', name: 'Fabric Conditioner', brand: 'Comfort', categoryId: 'home-care', variants: [['Sachet', 5], ['Strip of 16', 70], ['220 ml', 90], ['860 ml', 240]] },
  { id: 'bleach', name: 'Bleach', tamilName: 'ப்ளீச்', categoryId: 'home-care', variants: [['500 ml', 60]] },
  { id: 'stain-remover', name: 'Stain Remover', categoryId: 'home-care', variants: [['200 ml', 85]] },
  { id: 'blue-indigo', name: 'Washing Blue', tamilName: 'நீலம்', categoryId: 'home-care', variants: [['Single', 15]] },
  { id: 'starch-powder', name: 'Starch Powder', tamilName: 'கஞ்சி பொடி', categoryId: 'home-care', variants: [['100 g', 25]] },

  // ---- Dishwashing ----
  { id: 'exo-dishwash-bar', name: 'Dishwash Bar', brand: 'Exo', categoryId: 'home-care', bestseller: true, tags: ['bar soap', 'vessel wash'], variants: [['Single bar', 10], ['Pack of 3', 28], ['Pack of 4', 38]] },
  { id: 'vim-liquid', name: 'Dishwash Liquid', brand: 'Vim', categoryId: 'home-care', bestseller: true, tags: ['vim', 'gel'], variants: [['250 ml', 55], ['500 ml refill', 99], ['750 ml', 145]] },
  { id: 'dishwash-powder', name: 'Dishwash Powder', categoryId: 'home-care', variants: [['500 g', 55], ['1 kg', 100]] },
  { id: 'scrub-pad', name: 'Scrub Pad', tamilName: 'ஸ்க்ரப்', categoryId: 'home-care', variants: [['Single', 10], ['Pack of 3', 28]] },
  { id: 'steel-scrubber', name: 'Steel Scrubber', tamilName: 'இரும்பு ஸ்க்ரப்', categoryId: 'home-care', variants: [['Single', 15], ['Pack of 3', 40]] },

  // ---- Surface & toilet ----
  { id: 'phenyl', name: 'Floor Cleaner', tamilName: 'ஃபினாயில்', categoryId: 'home-care', bestseller: true, tags: ['lizol', 'phenyl'], variants: [['500 ml', 95], ['1 L', 175], ['2 L', 320]] },
  { id: 'white-phenyl', name: 'White Phenyl', tamilName: 'வெள்ளை ஃபினாயில்', categoryId: 'home-care', variants: [['1 L', 75], ['5 L', 320]] },
  { id: 'toilet-cleaner', name: 'Toilet Cleaner', tamilName: 'டாய்லெட் கிளீனர்', categoryId: 'home-care', tags: ['harpic'], variants: [['500 ml', 95], ['1 L', 175]] },
  { id: 'glass-cleaner', name: 'Glass Cleaner', categoryId: 'home-care', variants: [['500 ml', 110]] },
  { id: 'bathroom-cleaner', name: 'Bathroom Cleaner', categoryId: 'home-care', variants: [['500 ml', 105]] },
  { id: 'toilet-brush', name: 'Toilet Brush', categoryId: 'home-care', variants: [['Single', 65]] },
  { id: 'toilet-freshener', name: 'Toilet Freshener', categoryId: 'home-care', variants: [['Single', 55]] },
  { id: 'air-freshener', name: 'Air Freshener', categoryId: 'home-care', variants: [['Spray 200 ml', 165]] },

  // ---- Pest control ----
  { id: 'mosquito-coil', name: 'Mosquito Coil', tamilName: 'கொசு சுருள்', categoryId: 'home-care', bestseller: true, variants: [['Pack of 10', 45], ['Pack of 20', 85]] },
  { id: 'mosquito-liquid', name: 'Mosquito Repellent Refill', categoryId: 'home-care', variants: [['45 ml', 80], ['Machine + refill', 180]] },
  { id: 'mosquito-spray', name: 'Mosquito Spray', categoryId: 'home-care', variants: [['200 ml', 120], ['400 ml', 220]] },
  { id: 'cockroach-chalk', name: 'Cockroach Chalk', tamilName: 'கரப்பான் சாக்பீஸ்', categoryId: 'home-care', variants: [['Single', 20]] },
  { id: 'rat-cake', name: 'Rat Killer Cake', tamilName: 'எலி மருந்து', categoryId: 'home-care', variants: [['Pack', 30]] },
  { id: 'naphthalene-balls', name: 'Naphthalene Balls', tamilName: 'குளிகை', categoryId: 'home-care', variants: [['100 g', 35]] },

  // ---- Household utility ----
  { id: 'broom', name: 'Broom', tamilName: 'விளக்குமாறு', categoryId: 'home-care', tags: ['thudappam'], variants: [['Soft broom', 60], ['Coconut broom', 45]] },
  { id: 'floor-mop', name: 'Floor Mop', tamilName: 'மொப்', categoryId: 'home-care', variants: [['Single', 150]] },
  { id: 'floor-wiper', name: 'Floor Wiper', categoryId: 'home-care', variants: [['Single', 120]] },
  { id: 'dustpan', name: 'Dustpan', tamilName: 'குப்பை அள்ளி', categoryId: 'home-care', variants: [['Single', 45]] },
  { id: 'garbage-bags', name: 'Garbage Bags', tamilName: 'குப்பை பை', categoryId: 'home-care', variants: [['Pack of 30', 65], ['Pack of 60', 120]] },
  { id: 'matchbox', name: 'Match Box', tamilName: 'தீப்பெட்டி', categoryId: 'home-care', bestseller: true, variants: [['Single', 2], ['Pack of 10', 18]] },
  { id: 'candle', name: 'Candles', tamilName: 'மெழுகுவர்த்தி', categoryId: 'home-care', variants: [['Pack of 6', 40]] },
  { id: 'fevikwik', name: 'Fevikwik', brand: 'Pidilite', categoryId: 'home-care', tags: ['glue', 'adhesive'], variants: [['Sachet', 5], ['Strip of 12', 55]] },
  { id: 'fevicol', name: 'Fevicol', brand: 'Pidilite', categoryId: 'home-care', tags: ['glue'], variants: [['50 g', 35], ['200 g', 110]] },
  { id: 'cello-tape', name: 'Cello Tape', categoryId: 'home-care', variants: [['Single roll', 25]] },
  { id: 'aluminium-foil', name: 'Aluminium Foil', categoryId: 'home-care', variants: [['9 m', 75], ['18 m', 140]] },
  { id: 'cling-wrap', name: 'Cling Wrap', categoryId: 'home-care', variants: [['30 m', 95]] },
  { id: 'butter-paper', name: 'Butter Paper', categoryId: 'home-care', variants: [['10 m', 55]] },
  { id: 'paper-cups', name: 'Paper Cups', tamilName: 'பேப்பர் கப்', categoryId: 'home-care', variants: [['Pack of 50', 60]] },
  { id: 'paper-plates', name: 'Paper Plates', tamilName: 'பேப்பர் தட்டு', categoryId: 'home-care', variants: [['Pack of 25', 70]] },
  { id: 'carry-bags', name: 'Carry Bags', tamilName: 'பை', categoryId: 'home-care', variants: [['Pack of 50', 60]] },
  { id: 'bulb-led', name: 'LED Bulb', tamilName: 'எல்.இ.டி பல்ப்', categoryId: 'home-care', variants: [['9 W', 95], ['12 W', 130]] },
  { id: 'battery-cell', name: 'Batteries', tamilName: 'பேட்டரி', categoryId: 'home-care', variants: [['AA pack of 2', 40], ['AAA pack of 2', 40], ['9 V', 55]] },
  { id: 'clothes-clip', name: 'Clothes Clips', tamilName: 'துணி கிளிப்', categoryId: 'home-care', variants: [['Pack of 12', 40]] },
  { id: 'clothes-rope', name: 'Clothes Line Rope', tamilName: 'துணி கயிறு', categoryId: 'home-care', variants: [['10 m', 60]] },
  { id: 'bucket', name: 'Bucket', tamilName: 'வாளி', categoryId: 'home-care', variants: [['15 L', 180], ['25 L', 260]] },
  { id: 'mug-plastic', name: 'Mug', tamilName: 'மக்', categoryId: 'home-care', variants: [['Single', 45]] },
  { id: 'lighter', name: 'Gas Lighter', tamilName: 'லைட்டர்', categoryId: 'home-care', variants: [['Single', 75]] },
  { id: 'umbrella', name: 'Umbrella', tamilName: 'குடை', categoryId: 'home-care', variants: [['Single', 320]] },
];

export const BABY: ProductSeed[] = [
  { id: 'baby-diapers', name: 'Baby Diapers', tamilName: 'டயப்பர்', categoryId: 'baby-care', bestseller: true, variants: [['S pack of 10', 130], ['M pack of 10', 145], ['L pack of 10', 160], ['M pack of 30', 399]] },
  { id: 'baby-soap', name: 'Baby Soap', tamilName: 'குழந்தை சோப்பு', categoryId: 'baby-care', variants: [['75 g', 60], ['Pack of 3', 170]] },
  { id: 'baby-shampoo', name: 'Baby Shampoo', categoryId: 'baby-care', variants: [['100 ml', 110], ['200 ml', 195]] },
  { id: 'baby-oil', name: 'Baby Oil', tamilName: 'குழந்தை எண்ணெய்', categoryId: 'baby-care', variants: [['100 ml', 105], ['200 ml', 190]] },
  { id: 'baby-powder', name: 'Baby Powder', categoryId: 'baby-care', variants: [['100 g', 95], ['400 g', 285]] },
  { id: 'baby-lotion', name: 'Baby Lotion', categoryId: 'baby-care', variants: [['100 ml', 125]] },
  { id: 'baby-cream', name: 'Baby Cream', categoryId: 'baby-care', variants: [['50 g', 115]] },
  { id: 'baby-wipes', name: 'Baby Wipes', categoryId: 'baby-care', variants: [['Pack of 72', 145]] },
  { id: 'baby-cereal', name: 'Baby Cereal', tamilName: 'செரிலாக்', categoryId: 'baby-care', tags: ['cerelac'], variants: [['300 g', 265]] },
  { id: 'baby-food-mix', name: 'Health Mix for Babies', tamilName: 'சத்து மாவு', categoryId: 'baby-care', tags: ['sathu maavu'], variants: [['250 g', 95], ['500 g', 180]] },
  { id: 'feeding-bottle', name: 'Feeding Bottle', tamilName: 'பால் புட்டி', categoryId: 'baby-care', variants: [['Single', 195]] },
  { id: 'baby-nipple', name: 'Bottle Nipple', categoryId: 'baby-care', variants: [['Single', 65]] },
  { id: 'baby-rash-cream', name: 'Nappy Rash Cream', categoryId: 'baby-care', variants: [['50 g', 155]] },
];

export const HEALTH: ProductSeed[] = [
  { id: 'dettol-antiseptic', name: 'Antiseptic Liquid', tamilName: 'ஆண்டிசெப்டிக்', categoryId: 'health-wellness', tags: ['dettol', 'savlon'], variants: [['100 ml', 60], ['250 ml', 130], ['550 ml', 250]] },
  { id: 'hand-sanitizer', name: 'Hand Sanitizer', categoryId: 'health-wellness', variants: [['100 ml', 60], ['500 ml', 190]] },
  { id: 'band-aid', name: 'Band Aid', tamilName: 'பேண்ட் எய்ட்', categoryId: 'health-wellness', variants: [['Pack of 10', 45], ['Pack of 20', 85]] },
  { id: 'cotton-bandage', name: 'Bandage Roll', tamilName: 'கட்டு துணி', categoryId: 'health-wellness', variants: [['Single', 35]] },
  { id: 'pain-balm', name: 'Pain Balm', tamilName: 'வலி நிவாரண பாம்', categoryId: 'health-wellness', bestseller: true, tags: ['amrutanjan', 'zandu'], variants: [['8 ml', 40], ['25 ml', 110]] },
  { id: 'pain-relief-spray', name: 'Pain Relief Spray', categoryId: 'health-wellness', variants: [['50 g', 185]] },
  { id: 'vicks-rub', name: 'Vapour Rub', tamilName: 'விக்ஸ்', categoryId: 'health-wellness', variants: [['10 g', 45], ['50 g', 165]] },
  { id: 'ors-powder', name: 'ORS Powder', tamilName: 'ஓ.ஆர்.எஸ்', categoryId: 'health-wellness', variants: [['Single sachet', 22], ['Pack of 5', 100]] },
  { id: 'digestive-churan', name: 'Digestive Churan', tamilName: 'சூரணம்', categoryId: 'health-wellness', variants: [['100 g', 65]] },
  { id: 'chyawanprash', name: 'Chyawanprash', categoryId: 'health-wellness', variants: [['500 g', 285]] },
  { id: 'face-mask', name: 'Face Mask', tamilName: 'மாஸ்க்', categoryId: 'health-wellness', variants: [['Pack of 10', 55]] },
  { id: 'thermometer', name: 'Thermometer', categoryId: 'health-wellness', variants: [['Digital', 185]] },
  { id: 'glucose-biscuit-health', name: 'Protein Powder', categoryId: 'health-wellness', variants: [['200 g', 320]] },
  { id: 'eye-drops', name: 'Eye Drops', tamilName: 'கண் சொட்டு மருந்து', categoryId: 'health-wellness', variants: [['10 ml', 45]] },
  { id: 'nasal-drops', name: 'Nasal Drops', categoryId: 'health-wellness', variants: [['10 ml', 40]] },
];
