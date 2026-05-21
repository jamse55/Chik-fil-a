export type TimeOfDay = 'breakfast' | 'lunch' | 'dinner';
export type WeatherCondition = 'hot' | 'cold' | 'raining';
export type Region = 'southeast' | 'northeast' | 'westcoast';
export type CustomerType = 'new' | 'returning' | 'loyalty';

export interface UserContext {
  timeOfDay: TimeOfDay;
  weather: WeatherCondition;
  region: Region;
  customerType: CustomerType;
}

export interface ABTestConfig {
  heroCTA: 'order_now' | 'start_order' | 'reserve_now';
  checkoutFlow: 'single_step' | 'multi_step';
  socialProofText: 'customers_served' | 'orders_today' | 'reviews_rating';
}

export interface MetricSimulation {
  visitors: number;
  baseConvRate: number;
  targetConvRate: number;
  baseAOV: number;
  targetAOV: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  calories: number;
  category: 'breakfast' | 'entree' | 'side' | 'beverage' | 'dessert';
  image: string;
  allergens: string[];
  dietaryTags: string[];
  pairings: string[];
}

export interface LocationDetail {
  id: string;
  name: string;
  address: string;
  distance: string;
  waitTime: string;
  stockStatus: { [itemId: string]: boolean };
}

export interface AuditResult {
  evaluation: string;
  optimizedCopy: string;
  score: number;
  seoSuggestions: string[];
  abTestHypothesis: string;
}
