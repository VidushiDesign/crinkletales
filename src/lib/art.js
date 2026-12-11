// Which illustrated scenes fit this entry? Matches words in the story to the
// bundled scenes in components/Scene.jsx. Returns the best few, most
// specific first, so photo frames start with something relevant.

const WORDS = {
  chai: ['chai', 'tea', 'cutting chai', 'masala chai'],
  coffee: ['coffee', 'latte', 'cappuccino', 'espresso', 'cafe', 'café', 'cold coffee', 'matcha'],
  food: ['maggi', 'noodles', 'ramen', 'biryani', 'dal', 'rice', 'momos', 'soup', 'dosa', 'idli', 'thali', 'khichdi', 'lunch',
    'dinner', 'breakfast', 'brunch', 'paratha', 'chaat', 'pani puri', 'golgappe', 'sushi', 'pasta', 'baati', 'food', 'ate', 'cooked'],
  pizza: ['pizza', 'burger', 'fries', 'sandwich'],
  cake: ['cake', 'dessert', 'brownie', 'cookie', 'pastry', 'ice cream', 'chocolate', 'gulab jamun', 'jalebi', 'donut', 'birthday'],
  party: ['party', 'celebrate', 'celebrated', 'celebration', 'wedding', 'sangeet', 'festival', 'diwali', 'holi', 'new year', 'christmas', 'danced', 'dance'],
  train: ['train', 'station', 'metro', 'railway', 'rajdhani', 'shatabdi'],
  plane: ['flight', 'flew', 'airport', 'plane', 'boarding', 'landed', 'take off'],
  road: ['road trip', 'drive', 'drove', 'car', 'bus', 'cab', 'scooty', 'bike ride', 'highway', 'trip'],
  beach: ['beach', 'sea', 'ocean', 'goa', 'waves', 'sand', 'bali', 'maldives', 'pondicherry', 'gokarna'],
  mountains: ['mountain', 'mountains', 'hills', 'trek', 'hike', 'manali', 'shimla', 'ladakh', 'leh', 'kasol', 'mussoorie', 'nainital', 'rishikesh', 'darjeeling'],
  city: ['city', 'mumbai', 'delhi', 'bangalore', 'bengaluru', 'london', 'new york', 'tokyo', 'singapore', 'dubai', 'mall', 'downtown'],
  palace: ['palace', 'fort', 'temple', 'museum', 'jaipur', 'udaipur', 'jodhpur', 'agra', 'taj', 'monument', 'church', 'mosque', 'gurudwara'],
  lake: ['lake', 'river', 'boat', 'ghat', 'ganga', 'kerala', 'backwaters'],
  park: ['park', 'garden', 'walk', 'picnic', 'trees', 'forest', 'jog'],
  flowers: ['flowers', 'flower', 'bouquet', 'roses', 'plants', 'spring'],
  rain: ['rain', 'rained', 'raining', 'monsoon', 'drizzle', 'storm', 'umbrella'],
  night: ['night', 'stars', 'moon', 'late night', 'midnight', 'sleep', 'slept', 'insomnia'],
  sunset: ['sunset', 'sunrise', 'golden hour', 'dusk', 'dawn'],
  snow: ['snow', 'winter', 'cold', 'freezing', 'kashmir', 'gulmarg'],
  home: ['home', 'cozy', 'cosy', 'bed', 'couch', 'netflix', 'lazy', 'rest', 'stayed in'],
  friends: ['friends', 'friend', 'bestie', 'best friend', 'gang', 'squad', 'colleagues', 'team', 'meetup', 'hangout', 'hung out'],
  family: ['mom', 'mum', 'mummy', 'mother', 'dad', 'papa', 'father', 'family', 'sister', 'brother', 'nani', 'dadi', 'nana', 'dada', 'grandma', 'grandpa', 'cousin'],
  love: ['love', 'loved', 'date', 'boyfriend', 'girlfriend', 'husband', 'wife', 'partner', 'crush', 'anniversary', 'hug'],
  music: ['music', 'song', 'songs', 'concert', 'gig', 'playlist', 'singing', 'sang', 'guitar'],
  book: ['book', 'books', 'read', 'reading', 'novel', 'library', 'study', 'studied', 'exam', 'class', 'notes'],
  work: ['work', 'office', 'meeting', 'meetings', 'laptop', 'deadline', 'project', 'presentation', 'interview', 'design', 'coding', 'client'],
  gym: ['gym', 'workout', 'run', 'ran', 'yoga', 'pilates', 'badminton', 'football', 'cricket', 'swim', 'exercise'],
  pet: ['dog', 'puppy', 'cat', 'kitten', 'pet', 'doggo'],
  shop: ['shopping', 'shopped', 'bought', 'market', 'sale', 'haul', 'store'],
  movie: ['movie', 'film', 'cinema', 'theatre', 'theater', 'show', 'series', 'popcorn'],
};

const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// all matching scenes, strongest first
export function scenesFor(text = '', theme = 'everyday') {
  const low = text.toLowerCase();
  const hits = [];
  Object.entries(WORDS).forEach(([scene, words]) => {
    let count = 0;
    let first = Infinity;
    words.forEach((w) => {
      const m = new RegExp(`\\b${esc(w)}\\b`, 'g');
      const found = low.match(m);
      if (found) {
        count += found.length;
        first = Math.min(first, low.search(m));
      }
    });
    if (count) hits.push({ scene, count, first });
  });
  hits.sort((a, b) => b.count - a.count || a.first - b.first);
  const out = hits.map((h) => h.scene);
  const fallback = { travel: ['road', 'mountains', 'city'], feelings: ['rain', 'night', 'flowers'], everyday: ['home', 'chai', 'park'] }[theme] || ['home'];
  fallback.forEach((f) => !out.includes(f) && out.push(f));
  return out;
}
