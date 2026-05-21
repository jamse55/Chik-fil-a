import React, { useState, useMemo } from 'react';
import { UserContext, ABTestConfig, MenuItem, LocationDetail } from '../types';
import { MENU_ITEMS, LOCATIONS, FAQ_TESTIMONIALS, IMAGES } from '../data';
import { 
  ShoppingBag, 
  MapPin, 
  Clock, 
  Sparkles, 
  Info, 
  Check, 
  ArrowRight, 
  Star, 
  Plus, 
  UtensilsCrossed, 
  Flame, 
  AlertTriangle, 
  Heart, 
  Coins, 
  ShieldAlert, 
  SparkleIcon 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WebsiteSandboxProps {
  userContext: UserContext;
  abConfig: ABTestConfig;
  onSimulateConversion: () => void;
}

export default function WebsiteSandbox({
  userContext,
  abConfig,
  onSimulateConversion
}: WebsiteSandboxProps) {
  // Selection state within Combo Builder
  const [selectedMain, setSelectedMain] = useState<MenuItem>(() => {
    return MENU_ITEMS.find(item => item.id === (userContext.timeOfDay === 'breakfast' ? 'biscuit_chicken' : 'chicken_sandwich')) || MENU_ITEMS[1];
  });
  const [selectedSide, setSelectedSide] = useState<MenuItem>(() => MENU_ITEMS.find(item => item.id === 'waffle_fries') || MENU_ITEMS[5]);
  const [selectedBeverage, setSelectedBeverage] = useState<MenuItem>(() => MENU_ITEMS.find(item => item.id === 'fresh_lemonade') || MENU_ITEMS[6]);
  const [selectedSauce, setSelectedSauce] = useState<string>('Chick-fil-A® Sauce');

  // Filter for dietary browser
  const [activeDietFilter, setActiveDietFilter] = useState<string>('All');

  // Interactive store location
  const [selectedLocation, setSelectedLocation] = useState<LocationDetail>(LOCATIONS[0]);

  // Shopping cart/basket
  const [cart, setCart] = useState<{ item: any, quantity: number, isCombo?: boolean }[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [checkoutStep, setCheckoutStep] = useState<number>(1);
  const [paymentMethod, setPaymentMethod] = useState<string>('cfa_pay');
  const [orderComplete, setOrderComplete] = useState<boolean>(false);

  // Address form fields
  const [address, setAddress] = useState('800 Peachtree St NE');
  const [suite, setSuite] = useState('Apt 30B');
  const [phone, setPhone] = useState('(404) 555-0199');

  // Active loyalty points simulation
  const [loyaltyPoints, setLoyaltyPoints] = useState<number>(520);
  const [pointsRedeemed, setPointsRedeemed] = useState<boolean>(false);

  // Synchronize combo builder starting main item on timeOfDay context shifts
  React.useEffect(() => {
    const mainId = userContext.timeOfDay === 'breakfast' ? 'biscuit_chicken' : 'chicken_sandwich';
    const mainItem = MENU_ITEMS.find(item => item.id === mainId);
    if (mainItem) setSelectedMain(mainItem);
  }, [userContext.timeOfDay]);

  // Filtered menus
  const filteredMenuItems = useMemo(() => {
    let list = MENU_ITEMS.filter(item => {
      if (userContext.timeOfDay === 'breakfast') {
        return item.category === 'breakfast' || item.category === 'beverage' || item.id === 'waffle_fries';
      } else {
        return item.category !== 'breakfast';
      }
    });

    if (activeDietFilter !== 'All') {
      list = list.filter(item => item.dietaryTags.includes(activeDietFilter));
    }
    return list;
  }, [userContext.timeOfDay, activeDietFilter]);

  // Calories & Pricing for Combo
  const comboPrice = useMemo(() => {
    return Number((selectedMain.price + selectedSide.price + selectedBeverage.price - 1.25).toFixed(2));
  }, [selectedMain, selectedSide, selectedBeverage]);

  const comboCalories = useMemo(() => {
    return selectedMain.calories + selectedSide.calories + selectedBeverage.calories;
  }, [selectedMain, selectedSide, selectedBeverage]);

  // Cart helper Calculations
  const cartSubtotal = useMemo(() => {
    return cart.reduce((acc, curr) => acc + (curr.item.price * curr.quantity), 0);
  }, [cart]);

  const totalCalories = useMemo(() => {
    return cart.reduce((acc, curr) => acc + (curr.item.calories * curr.quantity), 0);
  }, [cart]);

  const deliveryFee = cartSubtotal > 15 ? 0 : 3.99;
  const serviceTax = Number((cartSubtotal * 0.08).toFixed(2));
  const orderTotal = Number((cartSubtotal + deliveryFee + serviceTax - (pointsRedeemed ? 5.00 : 0)).toFixed(2));

  // Cart operations
  const addToCart = (item: any, isCombo = false) => {
    const existing = cart.find(c => c.item.id === item.id && c.isCombo === isCombo);
    if (existing) {
      setCart(cart.map(c => c.item.id === item.id && c.isCombo === isCombo ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { item, quantity: 1, isCombo }]);
    }
    // Simulate minor visual signal
  };

  const addCustomComboToCart = () => {
    const comboItem = {
      id: `combo_${selectedMain.id}_${selectedSide.id}`,
      name: `${selectedMain.name} Combo Meal`,
      price: comboPrice,
      calories: comboCalories,
      description: `Includes ${selectedSide.name}, ${selectedBeverage.name}, and customized ${selectedSauce}.`
    };
    addToCart(comboItem, true);
  };

  const removeFromCart = (id: string, isCombo = false) => {
    const existing = cart.find(c => c.item.id === id && c.isCombo === isCombo);
    if (existing && existing.quantity > 1) {
      setCart(cart.map(c => c.item.id === id && c.isCombo === isCombo ? { ...c, quantity: c.quantity - 1 } : c));
    } else {
      setCart(cart.filter(c => !(c.item.id === id && c.isCombo === isCombo)));
    }
  };

  const completeMockPurchase = () => {
    setOrderComplete(true);
    // Callback to Strategy Panel to register a conversion to show ROI lift visually!
    onSimulateConversion();
    setTimeout(() => {
      // Reward points!
      setLoyaltyPoints(p => p + Math.round(orderTotal * 10));
      setCart([]);
      setIsCheckoutOpen(false);
      setOrderComplete(false);
      setCheckoutStep(1);
      setPointsRedeemed(false);
    }, 4000);
  };

  // Weather or Time based spot title
  const spotHighlightContent = useMemo(() => {
    if (userContext.weather === 'hot') {
      return {
        title: "Beating the Heat? Cool down with us!",
        desc: "Nothing matches the Georgia sun like our hand-spun Fresh Lemonade and frosted beverages made daily with real squeezed lemons.",
        itemSpotId: 'fresh_lemonade'
      };
    }
    if (userContext.weather === 'cold') {
      return {
        title: "Warm Comfort Cooked Fresh Daily",
        desc: "Warm up with our pressure-cooked Spicy Chicken Sandwich or fresh golden-brown Chick-fil-A Biscuits coming straight out of the ovens.",
        itemSpotId: 'spicy_sandwich'
      };
    }
    if (userContext.weather === 'raining') {
      return {
        title: "Rainy Day Comfort, Delivered Straight",
        desc: "Don't let the clouds stop your appetite. Order quick drive-thru pickup or contactless fast home delivery via DoorDash and UberEats.",
        itemSpotId: 'chicken_nuggets'
      };
    }
    // Default by time
    if (userContext.timeOfDay === 'breakfast') {
      return {
        title: "Rise and Shine Hospitality",
        desc: "Energize your morning with flaky buttermilk biscuits stuffed with seasoned breaded chicken fillets, or organic yogurt berry parfaits.",
        itemSpotId: 'biscuit_chicken'
      };
    }
    return {
      title: "The Original Recipe Champion",
      desc: "Fresh, never green, premium chicken pressure cooked in 100% refined peanut oil. Perfectly balanced on a toasted lightly buttered bun.",
      itemSpotId: 'chicken_sandwich'
    };
  }, [userContext.weather, userContext.timeOfDay]);

  return (
    <div id="cfa-website-mock-root" className="bg-slate-50 rounded-3xl border border-slate-200/60 shadow-xl overflow-hidden flex flex-col h-full font-sans antialiased text-slate-800">
      
      {/* Target Navigation Bar */}
      <header className="bg-white px-6 py-4 flex items-center justify-between border-b border-slate-100 shadow-sm sticky top-0 z-40">
        <div className="flex items-center gap-2">
          {/* Authentic-feel Logo Icon */}
          <div className="text-[#D62300] font-serif font-extrabold text-2xl tracking-tight flex items-center select-none">
            <span>C</span>
            <span className="text-[#F0B233] animate-bounce inline-block">♥</span>
            <span className="text-slate-900 font-sans tracking-tight text-lg ml-1 font-bold">Chick-fil-A®</span>
          </div>
          <span className="bg-red-50 text-[#D62300] text-[9px] font-mono font-bold px-2 py-0.5 rounded-full border border-red-100/50 hidden sm:inline-block">
            MOCK SANDBOX
          </span>
        </div>

        {/* Dynamic header options mimicking context sensitivity */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <MapPin className="w-3.5 h-3.5 text-red-500" />
            <span className="text-slate-700 font-bold">{selectedLocation.name}</span>
            <span>({selectedLocation.distance})</span>
          </div>

          {/* Cart Icon trigger */}
          <button
            id="nav-cart-trigger"
            onClick={() => { if (cart.length > 0) setIsCheckoutOpen(true); }}
            className="relative bg-red-600 hover:bg-red-700 text-white p-2.5 rounded-full shadow-lg transition-all flex items-center gap-2"
          >
            <ShoppingBag className="w-4 h-4 text-white" />
            {cart.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-yellow-400 text-slate-900 border-2 border-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                {cart.reduce((ac, c) => ac + c.quantity, 0)}
              </span>
            )}
            <span className="text-xs font-bold font-sans hidden sm:inline-block px-0.5">
              ${orderTotal > 0 ? orderTotal.toFixed(2) : '0.00'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Sandbox Interactive Body */}
      <div className="flex-1 overflow-y-auto space-y-12 pb-16">
        
        {/* Dynamic Section 1: Hero Area with exact Strategy Elements */}
        <div className="relative bg-teal-950 text-white min-h-[460px] flex items-center justify-center overflow-hidden">
          {/* Subtle overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent z-10"></div>
          
          <img
            src={
              userContext.weather === 'hot' 
                ? IMAGES.lemonade 
                : (userContext.timeOfDay === 'breakfast' ? IMAGES.breakfastBiscuit : IMAGES.chickenSandwich)
            }
            alt="Hero Spotlight Product"
            className="absolute right-0 inset-y-0 h-full w-full md:w-3/5 object-cover opacity-45 md:opacity-90 transition-all duration-750 scale-105 select-none grayscale-[10%]"
            referrerPolicy="no-referrer"
          />

          <div className="relative max-w-7xl mx-auto px-6 py-12 w-full z-20 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="space-y-5">
              {/* Context Tagline info badge */}
              <div className="inline-flex items-center gap-2 bg-red-600/95 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                <Sparkles className="w-3.5 h-3.5" />
                <span>ENVIRONMENTAL PERSONALISED OUTLET</span>
              </div>

              {/* Dynamic Title based on personalization state */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-extrabold text-white leading-tight">
                {userContext.timeOfDay === 'breakfast' && "Sizzle Hot Buttermilk Morning Biscuits"}
                {userContext.timeOfDay === 'lunch' && "The Quality You Crave, Crafted Fast"}
                {userContext.timeOfDay === 'dinner' && "Dinner Made Simple, Delighted Together"}
              </h1>

              {/* Personalization tagline */}
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-lg">
                Fresh ingredients sourced from trusted American farms. Hand-breaded and prepared fresh just for you. Because you deserve restaurant-quality taste, fast.
              </p>

              {/* Dynamic CTA button conforming to select A/B test parameter */}
              <div className="pt-3 flex flex-wrap gap-3 items-center">
                <button
                  id="hero-primary-cta"
                  onClick={() => {
                    // Instantly trigger location finder anchor or scroll
                    document.getElementById('location-finder')!.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-[#D62300] hover:bg-neutral-900 text-white hover:text-white font-bold px-8 py-3.5 rounded-full text-xs uppercase tracking-wider inline-flex items-center gap-2 shadow-lg hover:shadow-red-500/20 active:scale-95 transition-all text-center"
                >
                  {abConfig.heroCTA === 'order_now' && "Order Now"}
                  {abConfig.heroCTA === 'start_order' && "Start New Order"}
                  {abConfig.heroCTA === 'reserve_now' && "Reserve Your Pickup Slot"}
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    document.getElementById('combo-builder-anchor')!.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="border border-white/40 hover:border-white bg-white/5 hover:bg-white/10 text-white font-bold px-6 py-3.5 rounded-full text-xs uppercase tracking-wider transition-all"
                >
                  Configure Custom Combo
                </button>
              </div>

              {/* Real-time waiting status badge to remove conversion barrier */}
              <div className="flex items-center gap-2 text-xs text-red-400 font-semibold font-mono">
                <Clock className="w-4 h-4" />
                <span>Current Downtown Wait: <strong className="text-white">{selectedLocation.waitTime}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Section 1.1: Multi-Variant Social Trust proof banner */}
        <div className="bg-slate-900 text-white py-3 px-6 shadow-md border-y border-slate-800">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left text-xs sm:text-sm font-medium">
            <div className="flex items-center gap-2 justify-center">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>
                {abConfig.socialProofText === 'orders_today' && (
                  <span>🔥 Dynamic Alert: over <strong className="text-red-400">540 customized combos ordered</strong> locally today!</span>
                )}
                {abConfig.socialProofText === 'customers_served' && (
                  <span>🏆 Voted #1 Customer Sourcing Experience in Atlanta region for 4 years running.</span>
                )}
                {abConfig.socialProofText === 'reviews_rating' && (
                  <span>⭐ High Trust: <strong className="text-yellow-400">4.9 out of 5 stars</strong> from 12,040 customer ratings!</span>
                )}
              </span>
            </div>
            <div className="flex gap-4 text-[11px] font-mono text-slate-400">
              <span className="flex items-center gap-1">🛡️ 100% Certified Sourcing</span>
              <span className="flex items-center gap-1">🍗 Peanut Oil Fried</span>
            </div>
          </div>
        </div>

        {/* Strategic Section 2: Personalization Prompt Callout Spot */}
        <section id="personalized-spotlight" className="max-w-7xl mx-auto px-6">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-md p-6 sm:p-8 flex flex-col md:flex-row items-center gap-8">
            <div className="w-full md:w-2/5 rounded-2xl overflow-hidden h-48 sm:h-64 relative bg-slate-100 flex items-center justify-center">
              <img 
                src={
                  spotHighlightContent.itemSpotId === 'fresh_lemonade' 
                    ? IMAGES.lemonade 
                    : (spotHighlightContent.itemSpotId === 'biscuit_chicken' ? IMAGES.breakfastBiscuit : IMAGES.chickenSandwich)
                }
                alt="Highlight trigger"
                className="w-full h-full object-cover select-none"
                referrerPolicy="no-referrer"
              />
              <span className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-sm text-yellow-400 font-bold px-3 py-1 rounded-full text-[10px] font-mono">
                ☀️ WEATHER/TIME ALIGNED RECOMMENDATION
              </span>
            </div>
            <div className="flex-1 space-y-4">
              <div className="bg-[#D62300]/10 text-[#D62300] px-3 py-1 rounded-full text-[10px] font-mono font-bold w-fit uppercase">
                {userContext.weather} environment special
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif font-black text-slate-900 leading-tight">
                {spotHighlightContent.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                {spotHighlightContent.desc}
              </p>
              
              <div className="pt-2 flex items-center gap-4">
                <button
                  id="btn-add-personalized-special"
                  onClick={() => {
                    const matchedItem = MENU_ITEMS.find(i => i.id === spotHighlightContent.itemSpotId) || MENU_ITEMS[1];
                    addToCart(matchedItem);
                  }}
                  className="bg-red-600 hover:bg-slate-900 text-white font-bold px-5 py-2.5 rounded-full text-xs uppercase tracking-wider shadow transition-all"
                >
                  Quick Add to Order
                </button>
                <div className="text-xs text-slate-400">
                  Calories: <strong className="text-slate-700">
                    {MENU_ITEMS.find(i => i.id === spotHighlightContent.itemSpotId)?.calories || 400} kcal
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Visual Interactive Combo Builder (Section 1.2) */}
        <section id="combo-builder-anchor" className="max-w-7xl mx-auto px-6">
          <div className="bg-slate-900 rounded-3xl text-white p-6 sm:p-10 shadow-xl space-y-8 relative overflow-hidden">
            {/* Background design accents */}
            <div className="absolute right-0 top-0 w-64 h-64 bg-red-600 rounded-full filter blur-[120px] opacity-20"></div>
            
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-[#F0B233] text-xs font-mono uppercase tracking-widest font-black">Interactive Experience</span>
              <h2 className="text-2xl sm:text-4xl font-serif font-black tracking-tight">Interactive Combo Meal Builder</h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Build your perfect lunch box visually. Choose a hand-breaded entree, select hot fresh sides, pair with a custom beverage, and pick your favorite dipping sauce.
              </p>
            </div>

            {/* Visual Simulator Display Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-4">
              
              {/* Step Customizer Controls */}
              <div className="col-span-1 lg:col-span-8 space-y-6">
                
                {/* 1. Main entrée */}
                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold text-[#F0B233] block uppercase tracking-wider">Step 1: Choose Your Core Main</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {MENU_ITEMS.filter(i => userContext.timeOfDay === 'breakfast' ? i.category === 'breakfast' : i.category === 'entree').slice(0, 3).map(item => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedMain(item)}
                        className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                          selectedMain.id === item.id 
                            ? 'bg-white text-slate-900 border-[#F0B233] scale-[1.02] shadow-md'
                            : 'bg-slate-800/60 text-white border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover select-none flex-shrink-0" referrerPolicy="no-referrer" />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold truncate leading-tight">{item.name}</h4>
                          <span className="text-[10px] opacity-75 font-mono">${item.price} • {item.calories} cal</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Side customizer */}
                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold text-[#F0B233] block uppercase tracking-wider">Step 2: Choose Hot side</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {MENU_ITEMS.filter(i => i.id === 'waffle_fries' || i.id === 'parfait').map(item => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedSide(item)}
                        className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                          selectedSide.id === item.id 
                            ? 'bg-white text-slate-900 border-[#F0B233] scale-[1.02] shadow-md'
                            : 'bg-slate-800/60 text-white border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover select-none flex-shrink-0" referrerPolicy="no-referrer" />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold truncate leading-tight">{item.name}</h4>
                          <span className="text-[10px] opacity-75 font-mono">${item.price} • {item.calories} cal</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Cold Drink */}
                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold text-[#F0B233] block uppercase tracking-wider">Step 3: Squeeze fresh Beverage</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {MENU_ITEMS.filter(i => i.category === 'beverage').map(item => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedBeverage(item)}
                        className={`p-3 rounded-2xl border text-left flex items-center gap-3 transition-all ${
                          selectedBeverage.id === item.id 
                            ? 'bg-white text-slate-900 border-[#F0B233] scale-[1.02] shadow-md'
                            : 'bg-slate-800/60 text-white border-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover select-none flex-shrink-0" referrerPolicy="no-referrer" />
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold truncate leading-tight">{item.name}</h4>
                          <span className="text-[10px] opacity-75 font-mono">${item.price} • {item.calories} cal</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Sauce Selector */}
                <div className="space-y-2">
                  <span className="text-xs font-mono font-bold text-[#F0B233] block uppercase tracking-wider">Step 4: Signature Sauce Selection (FREE)</span>
                  <div className="flex flex-wrap gap-2">
                    {['Chick-fil-A® Sauce', 'Polynesian Sauce', 'Honey Mustard', 'Garlic Herb Ranch', 'Barbeque'].map(sauce => (
                      <button
                        key={sauce}
                        onClick={() => setSelectedSauce(sauce)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                          selectedSauce === sauce 
                            ? 'bg-[#F0B233] text-slate-950 border-[#F0B233]'
                            : 'bg-slate-800/60 border-slate-700 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {selectedSauce === sauce && "✓ "} {sauce}
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Box Preview output info card */}
              <div className="col-span-1 lg:col-span-4 bg-slate-800 p-5 rounded-2xl border border-slate-700 flex flex-col justify-between h-full space-y-6">
                <div className="space-y-4">
                  <span className="text-[10px] uppercase font-mono bg-[#D62300] text-white font-bold px-2.5 py-1 rounded-full tracking-widest w-fit block">
                    MEAL COMBO SUMMARY
                  </span>

                  <div className="space-y-3">
                    <div className="flex items-start gap-2.5">
                      <div className="bg-slate-700 p-1.5 rounded text-yellow-400 text-xs font-bold font-mono">CORE</div>
                      <div>
                        <h5 className="text-xs font-bold leading-tight">{selectedMain.name}</h5>
                        <p className="text-[10px] text-slate-400">Pressure Cooked Sourcing</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="bg-slate-700 p-1.5 rounded text-yellow-400 text-xs font-bold font-mono">SIDE</div>
                      <div>
                        <h5 className="text-xs font-bold leading-tight">{selectedSide.name}</h5>
                        <p className="text-[10px] text-slate-400">Sea Salt Crispy</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="bg-slate-700 p-1.5 rounded text-yellow-400 text-xs font-bold font-mono">DRINK</div>
                      <div>
                        <h5 className="text-xs font-bold leading-tight">{selectedBeverage.name}</h5>
                        <p className="text-[10px] text-slate-400">Hand-made recipe</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="bg-slate-700 p-1.5 rounded text-yellow-400 text-xs font-bold font-mono">SAUCE</div>
                      <div>
                        <h5 className="text-xs font-bold leading-tight">{selectedSauce}</h5>
                        <p className="text-[10px] text-slate-400">Legendary dipping cups</p>
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-700" />

                  <div className="flex justify-between items-center text-xs font-mono text-slate-300">
                    <span>Aggregate Nutrition:</span>
                    <strong className="text-white">{comboCalories} kcal</strong>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-end justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-mono">Combo Special Price (Save $1.25):</span>
                      <strong className="text-2xl font-serif text-[#F0B233]">${comboPrice}</strong>
                    </div>
                  </div>

                  <button
                    id="btn-add-combo-to-cart"
                    onClick={addCustomComboToCart}
                    className="w-full bg-[#D62300] hover:bg-white text-white hover:text-slate-900 font-bold py-2.5 rounded-full text-xs uppercase tracking-wider shadow shadow-red-500/10 flex items-center justify-center gap-2 transition-all"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Deliver Combined Meal Box
                  </button>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* Section 4: Full Menu Browser with Dietary options (Section 1.2) */}
        <section className="max-w-7xl mx-auto px-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-serif font-black text-slate-900">Explore Dietary Showcase</h3>
              <p className="text-xs text-slate-500">Filter easily by Keto, Low Calorie, or allergen-free profiles to remove discovery friction</p>
            </div>
            
            {/* Dietary category filter triggers */}
            <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1 py-1 w-full sm:w-auto">
              {['All', 'High Protein', 'Keto-Friendly', 'Low-Calorie', 'Vegan', 'Allergen-Free'].map(diet => (
                <button
                  key={diet}
                  onClick={() => setActiveDietFilter(diet)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap border ${
                    activeDietFilter === diet
                      ? 'bg-[#D62300] text-white border-[#D62300]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {diet}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Items Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {filteredMenuItems.map(item => (
              <div key={item.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between hover:shadow-md transition-all">
                <div className="relative h-40 bg-slate-50">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover select-none" referrerPolicy="no-referrer" />
                  {item.dietaryTags.map((tag, idx) => (
                    <span key={idx} className="absolute top-2 left-2 bg-slate-900/90 backdrop-blur-sm text-yellow-400 text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-1">{item.name}</h4>
                      <span className="text-xs sm:text-sm font-bold font-mono text-slate-800 shrink-0">${item.price}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed h-8">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-50 pt-3">
                    <span className="text-[10px] text-slate-400 font-mono">
                      Calories: <strong className="text-slate-600">{item.calories} cal</strong>
                    </span>
                    <button
                      id={`btn-add-item-${item.id}`}
                      onClick={() => addToCart(item)}
                      className="bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 font-bold p-2 px-3 rounded-full text-xs flex items-center gap-1.5 transition-all"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Unit
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Real-Time Location & Stock Finder (Section 1.3) */}
        <section id="location-finder" className="max-w-7xl mx-auto px-6 space-y-6">
          <div id="locations-header">
            <h3 className="text-xl sm:text-2xl font-serif font-black text-slate-900">Unified Location Stock Check</h3>
            <p className="text-xs text-slate-500">Inventory sync prevents ordering cart items that are temporarily out of stock</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Locations List */}
            <div className="col-span-1 lg:col-span-4 space-y-3">
              {LOCATIONS.map(loc => {
                const isSelected = selectedLocation.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    onClick={() => setSelectedLocation(loc)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      isSelected 
                        ? 'bg-red-500 text-white border-red-500 shadow-md'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-xs font-mono font-bold text-yellow-300 block uppercase">
                        {loc.distance}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold mt-1">{loc.name}</h4>
                    <p className={`text-[11px]  ${isSelected ? 'text-red-100' : 'text-slate-400'}`}>
                      {loc.address}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="font-semibold">{loc.waitTime}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold ${
                        isSelected ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        POS DIRECT SYNC
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Map Finder Sandbox with live indicators */}
            <div className="col-span-1 lg:col-span-8 bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between gap-6 min-h-[300px]">
              <div>
                <span className="text-[10px] tracking-wider uppercase font-mono font-bold text-slate-400 block mb-2">Live Store Stock Status</span>
                <h4 className="font-bold text-sm text-slate-800">Inventory audit for <strong className="text-red-600">{selectedLocation.name}</strong></h4>
                <p className="text-xs text-slate-400 mt-1">Cross-referencing global database registers to prevent disappointed pickups.</p>
              </div>

              {/* Grid showcasing items and availability status in selected store */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {MENU_ITEMS.slice(0, 6).map(item => {
                  const isAvailable = selectedLocation.stockStatus[item.id] !== false;
                  return (
                    <div key={item.id} className={`p-3 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                      isAvailable ? 'bg-emerald-50/40 border-emerald-100 text-slate-800' : 'bg-red-50/40 border-red-100 text-slate-400'
                    }`}>
                      <div className="min-w-0">
                        <span className="font-bold truncate block">{item.name}</span>
                        <span className="text-[10px] font-mono text-slate-400">${item.price}</span>
                      </div>
                      {isAvailable ? (
                        <span className="text-[10px] text-emerald-600 font-bold bg-white px-2 py-0.5 rounded-full shadow-sm">✓ Stocked</span>
                      ) : (
                        <span className="text-[10px] text-red-600 font-bold bg-white px-2 py-0.5 rounded-full shadow-sm flex items-center gap-0.5">
                          <AlertTriangle className="w-3 h-3 text-red-500" /> Out
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="bg-slate-50 p-3 rounded-xl text-[11px] text-slate-500 leading-normal flex items-start gap-2">
                <Info className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                <span>
                  Our order router automatically verifies your selected picking location's direct stock logs at checkout. Items loaded that are flagged out of stock will prompt alternative meal recommendations seamlessly.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Dynamic Customer Retention & Loyalty points showcase (Section 1.4) */}
        <section className="max-w-7xl mx-auto px-6">
          <div className="bg-gradient-to-r from-red-600 to-red-800 rounded-3xl text-white p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-lg">
            <div className="space-y-2">
              <span className="bg-yellow-400 text-slate-900 border border-yellow-400/10 text-[9px] px-2.5 py-0.5 rounded-full font-bold font-mono tracking-wider uppercase block w-fit">
                CHICK-FIL-A ONE® RETENTION RETOUR
              </span>
              <h3 className="text-xl sm:text-2xl font-serif font-black">Membership Perks Rewards Sandbox</h3>
              <p className="text-xs text-red-100 leading-relaxed max-w-xl">
                Simulate how high-converting birthday programs, dynamic rewards vouchers, and surprise local coupons build customer lifetime value (CLV) securely.
              </p>
            </div>

            <div className="bg-white/10 border border-white/10 p-5 rounded-2xl flex flex-col justify-between items-center sm:items-start text-center sm:text-left gap-4 mini-card min-w-[240px]">
              <div className="space-y-1">
                <span className="text-[10px] text-red-200 font-mono block">YOUR PROFILE ONE POINTS</span>
                <div className="flex items-center gap-1.5 justify-center sm:justify-start">
                  <Coins className="w-5 h-5 text-yellow-300" />
                  <strong className="text-2xl font-serif text-white">{loyaltyPoints}</strong>
                </div>
                <span className="text-[10px] text-red-200 block">Status: Silver Tier (1.2x points tier premium)</span>
              </div>

              <button
                id="btn-redeem-perk"
                disabled={pointsRedeemed || loyaltyPoints < 300}
                onClick={() => {
                  if (loyaltyPoints >= 300) {
                    setPointsRedeemed(true);
                    setLoyaltyPoints(p => p - 300);
                  }
                }}
                className="bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-extrabold px-4 py-2 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50"
              >
                {pointsRedeemed ? "✓ Voucher Redeemed (-$5.00)" : "Redeem 300 Pts for $5.00 Off"}
              </button>
            </div>
          </div>
        </section>

        {/* Section 7: User-Generated Content Reviews carousel (Section 1.2) */}
        <section className="max-w-7xl mx-auto px-6 space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-xl sm:text-2xl font-serif text-slate-900 font-black">UGC Customer Testimonials</h3>
            <p className="text-xs text-slate-400 max-w-xl mx-auto">Real responses tracking how frictionless reorders, dietary options, and proximity stock checks optimize satisfaction.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {FAQ_TESTIMONIALS.map((testimonial, i) => (
              <div key={i} className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm space-y-4">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, idx) => (
                    <Star key={idx} className="w-4 h-4 text-amber-400 fill-amber-400 shrink-0" />
                  ))}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic h-20 overflow-y-auto">
                  "{testimonial.quote}"
                </p>
                <div className="flex items-center gap-3 pt-2">
                  <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 font-bold flex items-center justify-center font-serif">
                    {testimonial.name[0]}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">{testimonial.name}</h5>
                    <span className="text-[10px] text-slate-400">{testimonial.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Dynamic Slide-up Checkout Panel Mockup (Implementing section 1.3 Bottom of Funnel frictionless CTA) */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden flex flex-col border border-slate-100"
            >
              
              {/* Checkout header */}
              <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-red-500" />
                  <h4 className="font-bold text-base">Frictionless Checkout Gate</h4>
                </div>
                <button
                  onClick={() => setIsCheckoutOpen(false)}
                  className="text-slate-400 hover:text-white font-bold p-1 rounded-lg"
                >
                  ✕
                </button>
              </div>

              {/* Order completion animations */}
              {orderComplete ? (
                <div className="p-8 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto text-3xl font-bold animate-bounce">
                    ✓
                  </div>
                  <h3 className="text-xl font-serif font-black text-slate-900">"My Pleasure" - Order Received!</h3>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                    Simulating standard POS transmission. Your points balance has been updated (+{Math.round(orderTotal*10)} pts) and your cook order has been loaded into <strong>{selectedLocation.name}</strong> kitchen boards.
                  </p>
                  <div className="flex justify-center pt-2">
                    <span className="inline-block w-3 h-3 rounded-full bg-[#D62300] animate-ping"></span>
                  </div>
                </div>
              ) : (
                <div className="p-6 flex-1 overflow-y-auto space-y-6">
                  
                  {/* Selected Location Warning */}
                  <div className="bg-slate-50 border border-slate-100 p-3 rounded-lg flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                    <div className="text-center sm:text-left">
                      <span className="text-[10px] text-slate-400 block font-mono">DELIVERING TO YOUR SELECTED STORE POSITION</span>
                      <strong className="text-xs text-slate-800">{selectedLocation.name} ({selectedLocation.distance})</strong>
                    </div>
                  </div>

                  {/* A/B Test Structure trigger (Single step style vs Sequenced accordion Step details) */}
                  {abConfig.checkoutFlow === 'single_step' ? (
                    /* High Converting: Single Step checkout (A/B Winner) */
                    <div className="space-y-4">
                      <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl p-3 text-[11px] leading-relaxed flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span><strong>Optimized Strategy Mode:</strong> Showing Single-Click 1-Page Checkout containing pre-populated saved customer registers to convert with minimal keystrokes.</span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Contact Phone</label>
                          <input readOnly value={phone} className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg font-semibold text-slate-700" />
                        </div>
                        <div>
                          <label className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">Delivery Address</label>
                          <input readOnly value={address} className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg font-semibold text-slate-700" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Baseline: Multi-Step sequence fields (Less conversion efficacy) */
                    <div className="space-y-4">
                      <div className="bg-red-50 border border-red-100 text-red-800 rounded-xl p-3 text-[11px] leading-normal flex items-start gap-2">
                        <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <span><strong>Baseline Control Flow:</strong> Multistate sequential form steps. High click barrier triggers friction abandonments out in standard checkout loops.</span>
                      </div>

                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${checkoutStep === 1 ? 'bg-red-600 text-white' : 'bg-emerald-100 text-emerald-700'}`}>1</span>
                          <span className="text-xs font-bold">Configure Dispatch Coordinates</span>
                        </div>
                        {checkoutStep === 1 ? (
                          <div className="pl-7 space-y-2 text-xs">
                            <input value={address} onChange={e => setAddress(e.target.value)} placeholder="Address" className="w-full border p-2 rounded-lg" />
                            <input value={suite} onChange={e => setSuite(e.target.value)} placeholder="Apt/Suite" className="w-full border p-2 rounded-lg" />
                            <button onClick={() => setCheckoutStep(2)} className="bg-slate-900 text-white font-bold py-1.5 px-4 rounded-xl">Next Step: Verification</button>
                          </div>
                        ) : (
                          <div className="pl-7 text-xs text-slate-400 font-medium">Coordinate logs locked.</div>
                        )}

                        <div className="flex gap-2 pt-2 border-t border-slate-100">
                          <span className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${checkoutStep === 2 ? 'bg-red-600 text-white' : 'bg-slate-200 text-slate-500'}`}>2</span>
                          <span className="text-xs font-bold text-slate-600">Dispatched Delivery Recipient Verification</span>
                        </div>
                        {checkoutStep === 2 && (
                          <div className="pl-7 space-y-2 text-xs">
                            <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone" className="w-full border p-2 rounded-lg" />
                            <button onClick={() => setCheckoutStep(1)} className="text-slate-500 font-bold mr-3">Back</button>
                            <span className="text-slate-400">Step completed below</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Payment option selectors */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">Friction-Free Wallet Selector</span>
                    <div className="grid grid-cols-3 gap-2">
                      <button 
                        onClick={() => setPaymentMethod('wallet')}
                        className={`p-2 rounded-xl border text-[11px] font-bold transition-all ${paymentMethod === 'wallet' ? 'bg-[#F0B233]/20 border-[#F0B233] text-slate-900' : 'bg-white border-slate-200 hover:bg-slate-50'}`}
                      >
                         Pay / G-Pay
                      </button>
                      <button 
                        onClick={() => setPaymentMethod('cfa_pay')}
                        className={`p-2 rounded-xl border text-[11px] font-bold transition-all ${paymentMethod === 'cfa_pay' ? 'bg-red-50 border-red-200 text-red-600' : 'bg-white border-slate-200 hover:bg-slate-50'}`}
                      >
                        Chick-fil-A Card
                      </button>
                      <button 
                        onClick={() => setPaymentMethod('stripe')}
                        className={`p-2 rounded-xl border text-[11px] font-bold transition-all ${paymentMethod === 'stripe' ? 'bg-slate-50 border-slate-300 text-slate-700' : 'bg-white border-slate-200 hover:bg-slate-50'}`}
                      >
                        Raw Card
                      </button>
                    </div>
                  </div>

                  {/* Point voucher checkmarks */}
                  {pointsRedeemed && (
                    <div className="bg-yellow-50 text-slate-800 text-xs py-2 px-3 rounded-lg flex items-center justify-between border border-yellow-200">
                      <span>✓ One-Points rewards discount applied:</span>
                      <strong className="text-slate-900 font-mono">-$5.00 Off!</strong>
                    </div>
                  )}

                  {/* Checkout summaries */}
                  <div className="border-t border-slate-100 pt-4 space-y-1.5 text-xs text-slate-600 font-semibold">
                    <div className="flex justify-between font-medium">
                      <span>Meal Box Items:</span>
                      <span>${cartSubtotal.toFixed(2)}</span>
                    </div>
                    {deliveryFee > 0 && (
                      <div className="flex justify-between font-medium">
                        <span>Contactless Delivery Charge:</span>
                        <span>${deliveryFee.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-medium">
                      <span>Local Sales tax:</span>
                      <span>${serviceTax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-black text-sm text-slate-900 border-t border-slate-100 pt-2 font-mono">
                      <span>Total Price Complete:</span>
                      <span>${orderTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Final pay CTA bottom */}
                  <button
                    id="btn-complete-checkout"
                    onClick={completeMockPurchase}
                    className="w-full bg-[#D62300] hover:bg-slate-900 text-white font-bold py-3 rounded-full text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition-all mt-6"
                  >
                    <span>Authorize Transaction & Pick Up</span>
                  </button>

                  <p className="text-[10px] text-slate-400 text-center leading-normal">
                    By confirming this order, you authorize modern secure gateway processing. In accordance with Chick-fil-A guidelines, 100% refined peanut oil warnings and caloric values have been verified.
                  </p>

                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
