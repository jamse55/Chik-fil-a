import { MenuItem, LocationDetail } from './types';

// Image references
export const IMAGES = {
  breakfastBiscuit: '/src/assets/images/cfa_breakfast_biscuit_1779334601335.png',
  chickenSandwich: '/src/assets/images/cfa_chicken_sandwich_1779334563949.png',
  waffleFries: '/src/assets/images/cfa_waffle_fries_1779334582609.png',
  icedTea: 'https://picsum.photos/seed/icedtea/400/400',
  lemonade: 'https://picsum.photos/seed/lemonade/400/400',
  spicySandwich: 'https://picsum.photos/seed/spicysandwich/400/400',
  nuggets: 'https://picsum.photos/seed/nuggets/400/400',
  salad: 'https://picsum.photos/seed/cobbsalad/400/400',
  parfait: 'https://picsum.photos/seed/parfait/400/400',
  milkshake: 'https://picsum.photos/seed/milkshake/400/400'
};

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'biscuit_chicken',
    name: 'Chick-fil-A® Chicken Biscuit',
    description: 'A breakfast portion of our famous boneless breast of chicken, seasoned to perfection, hand-breaded, pressure cooked in peanut oil and served on a freshly baked buttermilk biscuit.',
    price: 4.89,
    calories: 460,
    category: 'breakfast',
    image: IMAGES.breakfastBiscuit,
    allergens: ['Wheat', 'Milk', 'Egg', 'Peanut'],
    dietaryTags: ['High Protein'],
    pairings: ['hash_browns', 'orange_juice', 'iced_coffee']
  },
  {
    id: 'chicken_sandwich',
    name: 'Chick-fil-A® Chicken Sandwich',
    description: 'A lemon-herb marinated, seasoned, hand-breaded chicken breast pressure cooked in 100% refined peanut oil, served on a toasted, buttered bun with dill pickle chips.',
    price: 5.75,
    calories: 440,
    category: 'entree',
    image: IMAGES.chickenSandwich,
    allergens: ['Wheat', 'Milk', 'Egg', 'Peanut'],
    dietaryTags: ['Keto-Friendly (with bun substitution)', 'High Protein'],
    pairings: ['waffle_fries', 'lemonade', 'iced_tea']
  },
  {
    id: 'spicy_sandwich',
    name: 'Spicy Chicken Sandwich',
    description: 'A chicken breast seasoned with a spicy blend of peppers, hand-breaded, pressure cooked, served on a toasted, buttered bun with dill pickle chips.',
    price: 6.15,
    calories: 490,
    category: 'entree',
    image: IMAGES.spicySandwich,
    allergens: ['Wheat', 'Milk', 'Egg', 'Peanut'],
    dietaryTags: ['High Protein'],
    pairings: ['waffle_fries', 'milkshake', 'lemonade']
  },
  {
    id: 'chicken_nuggets',
    name: 'Chick-fil-A® Nuggets (8ct)',
    description: 'Bite-sized pieces of tender chicken breast, seasoned, hand-breaded, pressure cooked. Served with your choice of legendary dipping sauces.',
    price: 5.65,
    calories: 250,
    category: 'entree',
    image: IMAGES.nuggets,
    allergens: ['Wheat', 'Milk', 'Egg', 'Peanut'],
    dietaryTags: ['High Protein'],
    pairings: ['waffle_fries', 'lemonade']
  },
  {
    id: 'cobb_salad',
    name: 'Cobb Salad',
    description: 'Chick-fil-A® Nuggets served on a fresh bed of mixed greens, topped with roasted corn kernels, shredded Monterey Jack and Cheddar cheeses, crumbled bacon, sliced hard-boiled egg and grape tomatoes.',
    price: 9.89,
    calories: 540,
    category: 'entree',
    image: IMAGES.salad,
    allergens: ['Milk', 'Egg', 'Wheat'],
    dietaryTags: ['Low-Calorie', 'Keto-Friendly', 'High Protein'],
    pairings: ['lemonade', 'parfait']
  },
  {
    id: 'waffle_fries',
    name: 'Waffle Potato Fries®',
    description: 'Waffle-cut potatoes cooked in canola oil until crispy outside and tender inside. Sprinkled with sea salt.',
    price: 2.85,
    calories: 420,
    category: 'side',
    image: IMAGES.waffleFries,
    allergens: [],
    dietaryTags: ['Vegan', 'Allergen-Free'],
    pairings: ['chicken_sandwich', 'spicy_sandwich', 'chicken_nuggets']
  },
  {
    id: 'fresh_lemonade',
    name: 'Freshly-Brewed Lemonade',
    description: 'Classic lemonade hand-crafted daily with real lemon juice, sugar, and water. Also available in Diet.',
    price: 3.15,
    calories: 220,
    category: 'beverage',
    image: IMAGES.lemonade,
    allergens: [],
    dietaryTags: ['Vegan', 'Allergen-Free'],
    pairings: ['chicken_sandwich', 'waffle_fries']
  },
  {
    id: 'iced_tea',
    name: 'Freshly-Brewed Iced Tea Sweet',
    description: 'Freshly-brewed daily from a special blend of black tea leaves, sweetened with real cane sugar.',
    price: 2.75,
    calories: 120,
    category: 'beverage',
    image: IMAGES.icedTea,
    allergens: [],
    dietaryTags: ['Vegan', 'Allergen-Free'],
    pairings: ['chicken_biscuit', 'chicken_nuggets']
  },
  {
    id: 'parfait',
    name: 'Greek Yogurt Parfait',
    description: 'Creamy organic Greek vanilla yogurt, fresh blueberries and strawberries, topped with harvest berry granola or chocolate cookie crumbs.',
    price: 4.65,
    calories: 270,
    category: 'breakfast',
    image: IMAGES.parfait,
    allergens: ['Milk', 'Wheat'],
    dietaryTags: ['Low-Calorie'],
    pairings: ['biscuit_chicken']
  },
  {
    id: 'cookies_milkshake',
    name: 'Cookies & Cream Milkshake',
    description: 'Our hand-spun milkshakes are made with delicious Chick-fil-A Icedream® dessert, topped with whipped cream and a cherry.',
    price: 4.95,
    calories: 630,
    category: 'dessert',
    image: IMAGES.milkshake,
    allergens: ['Milk', 'Wheat', 'Soy'],
    dietaryTags: [],
    pairings: ['spicy_sandwich', 'waffle_fries']
  }
];

export const LOCATIONS: LocationDetail[] = [
  {
    id: 'loc_atlanta_downtown',
    name: 'Atlanta Downtown Express',
    address: '150 Marietta St NW, Atlanta, GA 30303',
    distance: '0.4 miles away',
    waitTime: '5 min prep',
    stockStatus: {
      biscuit_chicken: true,
      chicken_sandwich: true,
      spicy_sandwich: true,
      chicken_nuggets: true,
      cobb_salad: true,
      waffle_fries: true,
      fresh_lemonade: true,
      iced_tea: true,
      parfait: true,
      cookies_milkshake: true
    }
  },
  {
    id: 'loc_midtown_hub',
    name: 'Midtown Tech Center',
    address: '930 Spring St NW, Atlanta, GA 30309',
    distance: '2.1 miles away',
    waitTime: '10 min prep',
    stockStatus: {
      biscuit_chicken: true,
      chicken_sandwich: true,
      spicy_sandwich: true,
      chicken_nuggets: true,
      cobb_salad: false, // out of cobb salads!
      waffle_fries: true,
      fresh_lemonade: true,
      iced_tea: true,
      parfait: true,
      cookies_milkshake: true
    }
  },
  {
    id: 'loc_buckhead_heights',
    name: 'Buckhead Heights',
    address: '3443 Peachtree Rd NE, Atlanta, GA 30326',
    distance: '6.4 miles away',
    waitTime: '12 min prep',
    stockStatus: {
      biscuit_chicken: true,
      chicken_sandwich: true,
      spicy_sandwich: true,
      chicken_nuggets: true,
      cobb_salad: true,
      waffle_fries: true,
      fresh_lemonade: false, // lemonade machine servicing!
      iced_tea: true,
      parfait: true,
      cookies_milkshake: true
    }
  }
];

export const STRATEGY_STEPS = [
  {
    phase: 'Phase 1: Foundation (Months 1-2)',
    items: [
      'Audit current website (usability, technical SEO, conversions)',
      'Establish analytics tracking and baselines',
      'Design system and visual guidelines',
      'Homepage redesign (hero, CTA testing)',
      'Mobile optimization sprint'
    ]
  },
  {
    phase: 'Phase 2: Core Features (Months 3-4)',
    items: [
      'Enhanced product pages (reviews, customization)',
      'Loyalty program integration',
      'Unified checkout experience',
      'Location finder with real-time inventory',
      'A/B testing framework setup'
    ]
  },
  {
    phase: 'Phase 3: Personalization (Months 5-6)',
    items: [
      'Dynamic content based on location/time',
      'Personalization engine for recommendations',
      'Email marketing automation',
      'Push notification strategy (mobile app)',
      'Heatmapping and session recording'
    ]
  },
  {
    phase: 'Phase 4: Scaling (Months 7-12)',
    items: [
      'Advanced analytics and predictive modeling',
      'AI chatbot for customer service',
      'Video content production',
      'Referral program launch',
      'Quarterly CRO optimization cycle'
    ]
  }
];

export const FAQ_TESTIMONIALS = [
  {
    name: 'Sarah Jenkins',
    role: 'Atlanta, GA (Verified Customer)',
    quote: 'The single-click reordering is exactly what I needed. I can request my Cobb Salad with dressing on the side and have it checked out in 3 seconds flat on my walk over.',
    rating: 5,
    avatarSeed: 'sarah'
  },
  {
    name: 'Marcus Miller',
    role: 'Dallas, TX (Loyalty Silver Member)',
    quote: 'I love how it shows me if a regional special is out of stock BEFORE I walk in. Also, getting surprise points during rainy days makes me order every time!',
    rating: 5,
    avatarSeed: 'marcus'
  },
  {
    name: 'Elena Rostova',
    role: 'Los Angeles, CA (Allergy-Conscious Parent)',
    quote: 'The dietary preference filters are a lifesaver. Being able to filter out gluten or peanuts and build a custom safe combo meal means my kids can enjoy Chick-fil-A safely.',
    rating: 5,
    avatarSeed: 'elena'
  }
];
