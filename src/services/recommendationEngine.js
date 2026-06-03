import { FISH_SPECIES } from '../data/mockFishSpecies.js';
import { FISHING_METHODS } from '../data/mockFishingMethods.js';
import { getScoreLabel } from './fishingScore.js';

const DAILY_TIPS = [
  "Fish activity peaks in the 2 hours before and after high tide. Plan your session around this window.",
  "Dawn and dusk are golden hours in Bahrain — low light makes hamour and kanaad bolder. Be on the water by 05:00.",
  "During full and new moons, tidal movement in the Gulf strengthens and fish — especially zubaidi — feed more aggressively.",
  "When the Shamal wind picks up above 25 km/h, move to protected areas like the Muharraq corniche or the sheltered side of the causeway.",
  "Rising tide pushes safi and baitfish onto the shallow flats at Al Dur — position yourself where deep water meets shallow ground.",
  "Bahrain's best fishing months are October to March. The cooler water (20–24°C) brings kanaad, hamour, and zubaidi inshore.",
  "Zubaidi have a very soft mouth — use smaller hooks (size 4–6), light line, and never strike hard. Let them run briefly first.",
  "Carry fresh shrimp at all times — it catches safi, shaari, nagroor, and even hamour. Nothing beats it for shore fishing in Bahrain.",
  "Watch for diving seabirds over the open Gulf — kanaad schools push baitfish to the surface and birds show you exactly where to cast.",
  "Full moon nights near the causeway rocks can be exceptional for nagroor and shaari. Night fishing with a headlamp is a Bahraini tradition.",
  "The best anglers go when conditions are right, not just when it's convenient. Patience and tide timing win every time.",
  "Keep hooks sharp. A dull hook costs more fish than any other single mistake.",
  "ALWAYS wear gloves or use a cloth when handling safi — the dorsal spines are venomous and cause intense pain.",
  "The offshore oil platforms around Bahrain hold large schools of fish — they act like artificial reefs. Boat fishing near them can be outstanding.",
  "Slow retrieve near the bottom almost always beats a fast retrieve for hamour. They're ambush predators looking for an easy meal.",
  "Hawar Islands area is Bahrain's premier fishing ground — get a permit for the restricted zone and you'll find some of the best reef fishing in the Gulf.",
];

const GEAR_CHECKLIST = [
  { id: 'rod',      label: 'Rod & Reel',          category: 'Gear' },
  { id: 'line',     label: 'Spare line & leader',  category: 'Gear' },
  { id: 'hooks',    label: 'Assorted hooks',        category: 'Gear' },
  { id: 'sinkers',  label: 'Sinkers & swivels',    category: 'Gear' },
  { id: 'bait',     label: 'Fresh bait',            category: 'Gear' },
  { id: 'cooler',   label: 'Ice & cool box',        category: 'Gear' },
  { id: 'pliers',   label: 'Pliers & knife',        category: 'Safety' },
  { id: 'pfd',      label: 'Life jacket (boat)',    category: 'Safety' },
  { id: 'sunscreen',label: 'Sunscreen SPF 50+',     category: 'Safety' },
  { id: 'hat',      label: 'Polarised sunglasses',  category: 'Safety' },
  { id: 'water',    label: 'Water 2L+ per person',  category: 'Safety' },
  { id: 'firstaid', label: 'Basic first aid kit',   category: 'Safety' },
  { id: 'phone',    label: 'Charged mobile phone',  category: 'Safety' },
  { id: 'license',  label: 'Fishing license (if req.)', category: 'Compliance' },
  { id: 'bag',      label: 'Trash bag — leave no trace', category: 'Ethics' },
];

export function getDailyTip(dayOffset = 0) {
  const today = new Date();
  const idx = (today.getDate() + dayOffset) % DAILY_TIPS.length;
  return DAILY_TIPS[idx];
}

export function getRecommendedMethod(weather, tideStatus) {
  const { windSpeed, waveHeight } = weather ?? {};
  const isCalm = windSpeed < 20 && waveHeight < 1.0;
  const isWindy = windSpeed > 30;
  const isRough = waveHeight > 1.5;
  const status = tideStatus?.status ?? '';

  if (isRough || isWindy) return FISHING_METHODS.find(m => m.id === 'pier') || FISHING_METHODS[2];
  if (status.includes('High')) return FISHING_METHODS.find(m => m.id === 'shore') || FISHING_METHODS[0];
  if (status.includes('Incoming')) return FISHING_METHODS.find(m => m.id === 'surfcasting') || FISHING_METHODS[3];
  if (isCalm) return FISHING_METHODS.find(m => m.id === 'boat') || FISHING_METHODS[1];
  return FISHING_METHODS.find(m => m.id === 'bottomfishing') || FISHING_METHODS[6];
}

export function getRecommendedFish(weather, tideStatus) {
  const { windSpeed, waveHeight } = weather ?? {};
  const isCalm = windSpeed < 20 && waveHeight < 1.0;
  const status = tideStatus?.status ?? '';

  if (status.includes('High') || status.includes('Incoming')) {
    return FISH_SPECIES.filter(f => ['hamour', 'trevally', 'kingfish'].includes(f.id));
  }
  if (isCalm) {
    return FISH_SPECIES.filter(f => ['hamour', 'tuna', 'kingfish'].includes(f.id));
  }
  return FISH_SPECIES.filter(f => ['snapper', 'seabream'].includes(f.id));
}

export function getWhatToFishToday(weather, tideData) {
  const fish = FISH_SPECIES[Math.floor(Math.random() * 3)];
  const bait = fish.bestBait[0];
  const method = fish.bestMethod.split(',')[0].trim();
  return { fish, bait, method };
}

export function getGearChecklist() {
  return GEAR_CHECKLIST;
}

export function getBeginnerTip(score) {
  const label = getScoreLabel(score);
  if (label === 'Excellent') return "Great day to practice! Conditions are forgiving — try a simple bottom rig with shrimp near a pier or beach.";
  if (label === 'Good') return "Good conditions. Set up near structure (rocks, jetty pilings). Bring shrimp and squid. Be patient — 20 minutes per spot.";
  if (label === 'Average') return "Conditions are so-so. Stick to pier fishing where you're protected from wind. A sabiki rig to catch small baitfish first works well.";
  return "Tough conditions today. If you must go, stay on shore and keep it simple. This is a great time to tie rigs at home instead.";
}
