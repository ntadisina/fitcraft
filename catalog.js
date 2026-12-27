window.FITCRAFT_CATALOG = (function() {
  "use strict";

  const GROCERY_ITEMS = {
    chicken_breast: { cat: "protein", unit: "g", round: 50, name: { en: "Boneless chicken breast", te: "చికెన్ బ్రెస్ట్ (బోన్‌లెస్)", hi: "बोनलेस चिकन ब्रेस्ट" } },
    fish_fillet:    { cat: "protein", unit: "g", round: 50, name: { en: "Fish fillets (rohu / basa / salmon)", te: "చేప ముక్కలు", hi: "फिश फिलेट (रोहू / बासा / सैल्मन)" } },
    eggs:           { cat: "protein", unit: "pcs", round: 1, name: { en: "Eggs", te: "గుడ్లు", hi: "अंडे" } },
    paneer:         { cat: "protein", unit: "g", round: 25, name: { en: "Low-fat paneer", te: "లో-ఫ్యాట్ పనీర్", hi: "लो-फैट पनीर" } },
    tofu:           { cat: "protein", unit: "g", round: 25, name: { en: "Firm tofu", te: "టోఫు", hi: "फर्म टोफू" } },
    soya_chunks:    { cat: "protein", unit: "g", round: 10, name: { en: "Soya chunks (dry)", te: "సోయా చంక్స్ (పొడి)", hi: "सोया चंक्स (सूखे)" } },
    curd:           { cat: "protein", unit: "g", round: 50, name: { en: "Plain curd / Greek yogurt", te: "పెరుగు / గ్రీక్ యోగర్ట్", hi: "दही / ग्रीक योगर्ट" } },
    whey:           { cat: "protein", unit: "scoop", round: 1, name: { en: "Whey / plant protein powder", te: "వే / ప్లాంట్ ప్రోటీన్", hi: "व्हे / प्लांट प्रोटीन पाउडर" } },
    toned_milk:     { cat: "protein", unit: "ml", round: 50, name: { en: "Toned milk / soy milk", te: "టోన్డ్ పాలు / సోయా పాలు", hi: "टोंड दूध / सोया मिल्क" } },

    onions:         { cat: "veg", unit: "g", round: 50, name: { en: "Onions", te: "ఉల్లిపాయలు", hi: "प्याज़" } },
    tomatoes:       { cat: "veg", unit: "g", round: 50, name: { en: "Tomatoes", te: "టమాటాలు", hi: "टमाटर" } },
    salad_veg:      { cat: "veg", unit: "g", round: 50, name: { en: "Cucumber, carrots & greens", te: "దోసకాయ, క్యారెట్ & ఆకుకూరలు", hi: "खीरा, गाजर और सलाद पत्ते" } },
    stirfry_veg:    { cat: "veg", unit: "g", round: 50, name: { en: "French beans, broccoli, palak & cabbage", te: "ఫ్రెంచ్ బీన్స్, బ్రోకలీ, పాలకూర & క్యాబేజీ", hi: "फ्रेंच बीन्स, ब्रोकली, पालक और पत्तागोभी" } },
    fruit:          { cat: "veg", unit: "pcs", round: 1, name: { en: "Bananas, apples or berries", te: "అరటిపండ్లు లేదా ఆపిల్స్", hi: "केला, सेब या बेरीज़" } },
    aromatics:      { cat: "veg", unit: "g", round: 25, name: { en: "Coriander, mint, ginger, garlic & lemons", te: "కొత్తిమీర, పుదీనా, అల్లం, వెల్లుల్లి & నిమ్మకాయలు", hi: "धनिया, पुदीना, अदरक, लहसुन और नींबू" } },

    rice_dry:       { cat: "pantry", unit: "g", round: 25, name: { en: "Rice (dry — 50 g = 150 g cooked)", te: "బియ్యం (పొడి — 50 g = 150 g అన్నం)", hi: "चावल (सूखे — 50 g = 150 g पके)" } },
    atta:           { cat: "pantry", unit: "g", round: 25, name: { en: "Whole wheat / jowar atta", te: "గోధుమ / జొన్న పిండి", hi: "गेहूँ / ज्वार का आटा" } },
    dal_dry:        { cat: "pantry", unit: "g", round: 25, name: { en: "Toor / moong dal (dry — 50 g = 1 cup)", te: "కంది / పెసరపప్పు (పొడి — 50 g = 1 కప్పు)", hi: "तूर / मूंग दाल (सूखी — 50 g = 1 कप)" } },
    green_moong:    { cat: "pantry", unit: "g", round: 25, name: { en: "Whole green moong (for pesarattu/sprouts)", te: "పచ్చ పెసలు", hi: "साबुत हरी मूंग" } },
    chickpeas_dry:  { cat: "pantry", unit: "g", round: 25, name: { en: "Chickpeas / rajma (dry)", te: "శనగలు / రాజ్మా (పొడి)", hi: "काबुली चना / राजमा (सूखा)" } },
    oats:           { cat: "pantry", unit: "g", round: 25, name: { en: "Rolled oats", te: "రోల్డ్ ఓట్స్", hi: "रोल्ड ओट्स" } },
    bread:          { cat: "pantry", unit: "pcs", round: 1, name: { en: "Whole-grain bread / tortillas", te: "హోల్-గ్రెయిన్ బ్రెడ్ / రాప్స్", hi: "होल-ग्रेन ब्रेड / रैप्स" } },
    quinoa_dry:     { cat: "pantry", unit: "g", round: 25, name: { en: "Quinoa / couscous (dry)", te: "క్వినోవా (పొడి)", hi: "क्विनोआ (सूखा)" } },
    roasted_chana:  { cat: "pantry", unit: "g", round: 25, name: { en: "Roasted chana / makhana", te: "పుట్నాలు / మఖానా", hi: "भुना चना / मखाना" } },
    nut_butter:     { cat: "pantry", unit: "g", round: 10, name: { en: "Peanut / almond butter & seeds", te: "పీనట్ బటర్ & గింజలు", hi: "पीनट बटर और बीज" } },
    oil:            { cat: "pantry", unit: "ml", round: 5, name: { en: "Cooking oil / olive oil", te: "వంట నూనె / ఆలివ్ ఆయిల్", hi: "कुकिंग ऑयल / ऑलिव ऑयल" } }
  };

  // Diet hierarchy: vegan < veg < egg < nonveg
  const MEALS = [
    // ---------- BREAKFAST ----------
    {
      id: "bf_egg_bhurji", slot: "breakfast", diet: "egg", cuisines: ["south_indian", "north_indian"],
      proteins: ["egg"], tags: ["gluten"],
      kcal: 420, prot: 32, carbs: 34, fat: 16,
      title: { en: "High-Protein Egg Bhurji + Phulka", te: "హై-ప్రోటీన్ ఎగ్ భుర్జీ + ఫుల్కా", hi: "हाई-प्रोटीन एग भुर्जी + फुल्का" },
      sub: { en: "3 whole + 3 whites, onion-tomato, 1 phulka", te: "3 పూర్తి గుడ్లు + 3 తెల్లసొనలు, 1 ఫుల్కా", hi: "3 पूरे अंडे + 3 सफेदी, 1 फुल्का" },
      items: [{ id: "eggs", qty: 6 }, { id: "onions", qty: 50 }, { id: "tomatoes", qty: 50 }, { id: "atta", qty: 35 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Heat ½ tsp oil on non-stick pan; sauté onion & green chili 2 min.", "Add tomato, turmeric, chili powder & salt; cook 2 min.", "Pour whisked eggs (3 whole + 3 whites); scramble gently 2–3 min and serve with hot phulka."],
        te: ["½ స్పూన్ నూనెలో ఉల్లి, పచ్చిమిర్చి 2 నిమిషాలు వేయించండి.", "టమాటా, పసుపు, కారం, ఉప్పు వేసి 2 నిమిషాలు ఉడికించండి.", "గిలకొట్టిన గుడ్లు పోసి 2–3 నిమిషాలు ఉడికించి ఫుల్కాతో తినండి."],
        hi: ["½ चम्मच तेल में प्याज़ और हरी मिर्च 2 मिनट भूनें।", "टमाटर, हल्दी, लाल मिर्च और नमक डालकर 2 मिनट पकाएँ।", "फेंटे हुए अंडे डालकर धीमी आंच पर 2–3 मिनट पकाएँ और फुल्के के साथ खाएँ।"]
      }
    },
    {
      id: "bf_paneer_bhurji", slot: "breakfast", diet: "veg", cuisines: ["north_indian", "south_indian"],
      proteins: ["paneer"], tags: ["dairy", "gluten"],
      kcal: 430, prot: 27, carbs: 36, fat: 18,
      title: { en: "Spiced Low-Fat Paneer Bhurji + Phulka", te: "మసాలా లో-ఫ్యాట్ పనీర్ భుర్జీ + ఫుల్కా", hi: "मसाला लो-फैट पनीर भुर्जी + फुल्का" },
      sub: { en: "120 g low-fat paneer, onion-tomato, 1 phulka", te: "120 g పనీర్, ఉల్లి-టమాటా, 1 ఫుల్కా", hi: "120 g पनीर, प्याज़-टमाटर, 1 फुल्का" },
      items: [{ id: "paneer", qty: 120 }, { id: "onions", qty: 50 }, { id: "tomatoes", qty: 50 }, { id: "atta", qty: 35 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Sauté onion, tomato, turmeric, garam masala & salt in ½ tsp oil.", "Crumble low-fat paneer + 2 tbsp water; simmer 3 min.", "Finish with chaat masala & coriander; serve with phulka."],
        te: ["½ స్పూన్ నూనెలో ఉల్లి, టమాటా, మసాలాలు వేయించండి.", "తురిమిన పనీర్ + 2 స్పూన్ల నీళ్లు వేసి 3 నిమిషాలు ఉడికించండి.", "కొత్తిమీర చల్లి ఫుల్కాతో తినండి."],
        hi: ["½ चम्मच तेल में प्याज़, टमाटर और मसाले भूनें।", "क्रम्बल किया पनीर और 2 चम्मच पानी डालकर 3 मिनट पकाएँ।", "धनिया और चाट मसाला छिड़ककर फुल्के के साथ परोसें।"]
      }
    },
    {
      id: "bf_pesarattu", slot: "breakfast", diet: "veg", cuisines: ["south_indian"],
      proteins: ["dal", "paneer"], tags: ["dairy"],
      kcal: 450, prot: 31, carbs: 48, fat: 13,
      title: { en: "Moong Dal Pesarattu + Grated Paneer", te: "పెసరట్టు + తురిమిన పనీర్", hi: "मूंग दाल पेसरट्टू + पनीर स्टफिंग" },
      sub: { en: "2 crisp green moong dosas + 80 g paneer + chutney", te: "2 పెసరట్లు + 80 g పనీర్ + చట్నీ", hi: "2 मूंग डोसा + 80 g पनीर + चटनी" },
      items: [{ id: "green_moong", qty: 70 }, { id: "paneer", qty: 80 }, { id: "onions", qty: 40 }, { id: "aromatics", qty: 15 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Grind soaked green moong with ginger, chili, cumin & salt to smooth batter.", "Spread thin on hot tawa; top with chopped onion & grated paneer.", "Drizzle ¼ tsp oil per dosa; cook crisp 2 min and serve with mint chutney."],
        te: ["నానబెట్టిన పచ్చ పెసలు, అల్లం, మిర్చి, జీలకర్ర కలిపి పిండిలా గ్రైండ్ చేయండి.", "వేడి తవాపై పలుచగా పోసి ఉల్లి, పనీర్ చల్లండి.", "కొద్దిగా నూనె వేసి క్రిస్పీగా కాల్చి చట్నీతో తినండి."],
        hi: ["भीगी हरी मूंग को अदरक, मिर्च और जीरा के साथ पीस लें।", "गरम तवे पर पतला फैलाएँ और ऊपर प्याज़ व कद्दूकस पनीर डालें।", "हल्के तेल में क्रिस्पी सेककर हरी चटनी के साथ खाएँ।"]
      }
    },
    {
      id: "bf_oats_whey", slot: "breakfast", diet: "veg", cuisines: ["global", "north_indian", "south_indian"],
      proteins: ["whey", "oats"], tags: ["dairy", "nuts"],
      kcal: 430, prot: 34, carbs: 50, fat: 10,
      title: { en: "High-Protein Overnight / Cooked Oats", te: "హై-ప్రోటీన్ ఓట్స్ & ప్రోటీన్ బౌల్", hi: "हाई-प्रोटीन ओट्स बाउल" },
      sub: { en: "55 g oats, 1 scoop protein, fruit & 1 tsp nut butter", te: "55 g ఓట్స్, 1 స్కూప్ ప్రోటీన్, పండు & పీనట్ బటర్", hi: "55 g ओट्स, 1 स्कूप प्रोटीन, फल और पीनट बटर" },
      items: [{ id: "oats", qty: 55 }, { id: "whey", qty: 1 }, { id: "fruit", qty: 1 }, { id: "toned_milk", qty: 150 }, { id: "nut_butter", qty: 10 }],
      steps: {
        en: ["Cook rolled oats in water/milk 4 min (or soak overnight in fridge).", "Stir in 1 scoop protein powder once slightly cooled so it stays creamy.", "Top with sliced banana/apple, cinnamon & 1 tsp nut butter."],
        te: ["ఓట్స్‌ను పాలు/నీటిలో 4 నిమిషాలు ఉడికించండి (లేదా రాత్రంతా నానబెట్టండి).", "కొంచెం చల్లారిన తర్వాత 1 స్కూప్ ప్రోటీన్ కలపండి.", "పండు ముక్కలు, కొద్దిగా పీనట్ బటర్ వేసి తినండి."],
        hi: ["रोल्ड ओट्स को दूध या पानी में 4 मिनट पकाएँ (या रात भर भिगोएँ)।", "हल्का ठंडा होने पर 1 स्कूप प्रोटीन पाउडर मिलाएँ।", "ऊपर कटे फल और 1 छोटा चम्मच पीनट बटर डालें।"]
      }
    },
    {
      id: "bf_egg_toast", slot: "breakfast", diet: "egg", cuisines: ["global"],
      proteins: ["egg"], tags: ["gluten"],
      kcal: 420, prot: 32, carbs: 35, fat: 16,
      title: { en: "Veggie Omelette + Whole-Grain Toast", te: "వెజ్ ఆమ్లెట్ + హోల్-గ్రెయిన్ టోస్ట్", hi: "वेज ऑमलेट + होल-ग्रेन टोस्ट" },
      sub: { en: "3 whole + 3 egg whites, spinach/tomato, 2 toasts", te: "3 పూర్తి గుడ్లు + 3 తెల్లసొనలు, 2 టోస్ట్‌లు", hi: "3 पूरे अंडे + 3 सफेदी, पालक-टमाटर, 2 टोस्ट" },
      items: [{ id: "eggs", qty: 6 }, { id: "tomatoes", qty: 40 }, { id: "stirfry_veg", qty: 40 }, { id: "bread", qty: 2 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Whisk 3 whole eggs + 3 whites with salt, pepper & herbs.", "Sauté chopped spinach/tomato in ½ tsp oil for 1 min, pour eggs over.", "Fold when set and serve alongside 2 whole-grain toasts."],
        te: ["3 పూర్తి గుడ్లు + 3 తెల్లసొనలను ఉప్పు, మిరియాలతో గిలకొట్టండి.", "½ స్పూన్ నూనెలో పాలకూర, టమాటా వేసి గుడ్లు పోయండి.", "రెండు వైపులా కాల్చి 2 టోస్ట్‌లతో తినండి."],
        hi: ["3 पूरे अंडे और 3 सफेदी को नमक-काली मिर्च के साथ फेंटें।", "½ चम्मच तेल में पालक-टमाटर डालकर अंडे फैलाएँ।", "पकने पर 2 होल-ग्रेन टोस्ट के साथ खाएँ।"]
      }
    },
    {
      id: "bf_greek_bowl", slot: "breakfast", diet: "veg", cuisines: ["global"],
      proteins: ["curd", "oats"], tags: ["dairy", "nuts"],
      kcal: 410, prot: 28, carbs: 46, fat: 11,
      title: { en: "Protein Greek Yogurt & Fruit Parfait", te: "హై-ప్రోటీన్ యోగర్ట్ & ఫ్రూట్ బౌల్", hi: "प्रोटीन ग्रीक योगर्ट और फ्रूट बाउल" },
      sub: { en: "250 g thick curd/yogurt, 35 g oats, fruit & seeds", te: "250 g గట్టి పెరుగు/యోగర్ట్, 35 g ఓట్స్ & పండు", hi: "250 g गाढ़ा दही/योगर्ट, 35 g ओट्स और फल" },
      items: [{ id: "curd", qty: 250 }, { id: "oats", qty: 35 }, { id: "fruit", qty: 1 }, { id: "nut_butter", qty: 10 }],
      steps: {
        en: ["Add thick Greek yogurt / hung curd to a chilled bowl.", "Layer toasted oats, diced fruit, and a drizzle of nut butter or seeds.", "Dust with cinnamon for zero-sugar natural sweetness."],
        te: ["గట్టి పెరుగు లేదా గ్రీక్ యోగర్ట్ బౌల్‌లో వేయండి.", "వేయించిన ఓట్స్, పండు ముక్కలు, కొద్దిగా పీనట్ బటర్ కలపండి.", "దాల్చినచెక్క పొడి చల్లి తినండి."],
        hi: ["बाउल में गाढ़ा ग्रीक योगर्ट या हंग कर्ड लें।", "ऊपर भुने ओट्स, कटे फल और थोड़ा पीनट बटर/बीज डालें।", "हल्की दालचीनी छिड़ककर परोसें।"]
      }
    },
    {
      id: "bf_tofu_scramble", slot: "breakfast", diet: "vegan", cuisines: ["global", "north_indian", "south_indian"],
      proteins: ["tofu"], tags: ["soy"],
      kcal: 410, prot: 28, carbs: 42, fat: 14,
      title: { en: "Spiced Tofu Bhurji / Scramble + Toast or Roti", te: "మసాలా టోఫు భుర్జీ + రోటీ/టోస్ట్", hi: "मसाला टोफू भुर्जी + रोटी/टोस्ट" },
      sub: { en: "150 g firm tofu, turmeric-onion-tomato, 2 toasts/1 roti", te: "150 g టోఫు, ఉల్లి-టమాటా, 1 రోటీ", hi: "150 g टोफू, प्याज़-टमाटर, 1 रोटी" },
      items: [{ id: "tofu", qty: 150 }, { id: "onions", qty: 50 }, { id: "tomatoes", qty: 50 }, { id: "atta", qty: 40 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Press and crumble firm tofu with a fork.", "Sauté onion, tomato, turmeric, cumin & chili in ½ tsp oil for 3 min.", "Toss in tofu + 2 tbsp water, cook 4 min and serve hot."],
        te: ["టోఫును చేతితో తురిమి పెట్టుకోండి.", "½ స్పూన్ నూనెలో ఉల్లి, టమాటా, పసుపు, జీలకర్ర వేయించండి.", "టోఫు వేసి 4 నిమిషాలు ఉడికించి వేడిగా తినండి."],
        hi: ["फर्म टोफू को दबाकर क्रम्बल कर लें।", "½ चम्मच तेल में प्याज़, टमाटर, हल्दी और जीरा भूनें।", "टोफू और थोड़ा पानी डालकर 4 मिनट पकाएँ।"]
      }
    },
    {
      id: "bf_sprouts_chilla", slot: "breakfast", diet: "vegan", cuisines: ["south_indian", "north_indian"],
      proteins: ["dal"], tags: [],
      kcal: 400, prot: 24, carbs: 56, fat: 8,
      title: { en: "Moong Dal Chilla / Pesarattu + Sprouts", te: "పెసరట్టు / మూంగ్ చిల్లా + మొలకలు", hi: "मूंग दाल चीला + स्प्राउट्स चाट" },
      sub: { en: "90 g green moong (dosas + sprouts chaat with lemon)", te: "90 g పచ్చ పెసలు (2 పెసరట్లు + మొలకల చాట్)", hi: "90 g हरी मूंग (2 चीले + स्प्राउट्स चाट)" },
      items: [{ id: "green_moong", qty: 90 }, { id: "onions", qty: 40 }, { id: "tomatoes", qty: 40 }, { id: "aromatics", qty: 15 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Grind 60 g soaked green moong with ginger, chili & cumin; cook 2 crisp chillas with ½ tsp oil.", "Toss 30 g steamed sprouts with chopped onion, tomato, lemon & coriander.", "Serve hot together for a high-fiber plant-protein breakfast."],
        te: ["60 g నానబెట్టిన పెసలతో 2 పెసరట్లు వేయండి.", "30 g మొలకల్లో ఉల్లి, టమాటా, నిమ్మరసం, కొత్తిమీర కలిపి చాట్ చేయండి.", "రెండూ కలిపి తినండి."],
        hi: ["60 g भीगी मूंग पीसकर ½ चम्मच तेल में 2 क्रिस्पी चीले सेकें।", "30 g स्प्राउट्स में प्याज़, टमाटर, नींबू और धनिया मिलाकर साथ खाएँ।"]
      }
    },

    // ---------- LUNCH ----------
    {
      id: "ln_tawa_chicken", slot: "lunch", diet: "nonveg", cuisines: ["south_indian", "north_indian"],
      proteins: ["chicken"], tags: ["dairy"],
      kcal: 590, prot: 46, carbs: 62, fat: 14,
      title: { en: "Low-Oil Tawa Chicken + Dal + Rice", te: "లో-ఆయిల్ తవా చికెన్ + పప్పు + అన్నం", hi: "लो-ऑयल तवा चिकन + दाल + चावल" },
      sub: { en: "150 g chicken breast, 1 cup dal, 150 g cooked rice + salad", te: "150 g చికెన్, 1 కప్పు పప్పు, 150 g అన్నం + సలాడ్", hi: "150 g चिकन, 1 कप दाल, 150 g पके चावल + सलाद" },
      items: [{ id: "chicken_breast", qty: 150 }, { id: "dal_dry", qty: 50 }, { id: "rice_dry", qty: 50 }, { id: "curd", qty: 30 }, { id: "salad_veg", qty: 100 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Marinate 150 g chicken breast in 2 tbsp curd, ginger-garlic, turmeric, chili, garam masala & lemon.", "Brush ½ tsp oil on hot non-stick tawa; sear 4 min, flip, cover 4 min till juicy.", "Serve alongside 1 cup cooked dal (50 g dry), 150 g cooked rice (50 g dry) & fresh salad."],
        te: ["150 g చికెన్‌కు పెరుగు, అల్లం-వెల్లుల్లి, మసాలాలు, నిమ్మరసం పట్టించండి.", "½ స్పూన్ నూనెతో వేడి తవాపై 4 నిమిషాలు కాల్చి, తిప్పి మూత పెట్టి 4 నిమిషాలు ఉడికించండి.", "1 కప్పు పప్పు, 150 g అన్నం & సలాడ్‌తో తినండి."],
        hi: ["150 g चिकन को दही, अदरक-लहसुन, हल्दी, मिर्च, गरम मसाला और नींबू में मैरिनेट करें।", "½ चम्मच तेल में तवे पर 4-4 मिनट दोनों तरफ ढककर पकाएँ।", "1 कप दाल (50 g सूखी), 150 g पके चावल और सलाद के साथ खाएँ।"]
      }
    },
    {
      id: "ln_pepper_chicken_roti", slot: "lunch", diet: "nonveg", cuisines: ["south_indian", "north_indian"],
      proteins: ["chicken"], tags: ["gluten"],
      kcal: 580, prot: 45, carbs: 58, fat: 15,
      title: { en: "Pepper Chicken + 2 Rotis + Salad", te: "పెప్పర్ చికెన్ + 2 రోటీలు + సలాడ్", hi: "पेपर चिकन + 2 रोटी + सलाद" },
      sub: { en: "150 g cracked-pepper chicken, 2 wheat/jowar rotis, cucumber salad", te: "150 g పెప్పర్ చికెన్, 2 రోటీలు, సలాడ్", hi: "150 g पेपर चिकन, 2 रोटी, सलाद" },
      items: [{ id: "chicken_breast", qty: 150 }, { id: "atta", qty: 70 }, { id: "onions", qty: 50 }, { id: "salad_veg", qty: 120 }, { id: "oil", qty: 4 }],
      steps: {
        en: ["Coat chicken with cracked black pepper, coriander powder, ginger-garlic, lemon & salt.", "Sear on hot tawa with ½ tsp oil 4 min per side until lightly charred.", "Serve with 2 soft wheat/jowar rotis and crunchy cucumber-carrot salad."],
        te: ["చికెన్‌కు మిరియాల పొడి, ధనియాల పొడి, అల్లం-వెల్లుల్లి, నిమ్మరసం కలపండి.", "½ స్పూన్ నూనెతో తవాపై రెండు వైపులా 4 నిమిషాలు కాల్చండి.", "2 గోధుమ/జొన్న రోటీలు & సలాడ్‌తో తినండి."],
        hi: ["चिकन में कुटी काली मिर्च, धनिया पाउडर, अदरक-लहसुन और नींबू लगाएँ।", "½ चम्मच तेल में तवे पर दोनों तरफ 4-4 मिनट सेकें।", "2 रोटी और ताज़ा सलाद के साथ परोसें।"]
      }
    },
    {
      id: "ln_masala_fish", slot: "lunch", diet: "nonveg", cuisines: ["south_indian", "north_indian"],
      proteins: ["fish"], tags: [],
      kcal: 575, prot: 44, carbs: 60, fat: 14,
      title: { en: "Pan-Seared Masala Fish + Dal + Rice", te: "పాన్-సియర్డ్ మసాలా చేప + పప్పు + అన్నం", hi: "पैन-सियर्ड मसाला फिश + दाल + चावल" },
      sub: { en: "150 g fish fillet, 1 cup dal, 150 g cooked rice + salad", te: "150 g చేప ముక్కలు, 1 కప్పు పప్పు, 150 g అన్నం + సలాడ్", hi: "150 g फिश फिलेट, 1 कप दाल, 150 g चावल + सलाद" },
      items: [{ id: "fish_fillet", qty: 150 }, { id: "dal_dry", qty: 50 }, { id: "rice_dry", qty: 50 }, { id: "salad_veg", qty: 100 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Pat fish dry; rub chili, turmeric, coriander, ginger-garlic, lemon & salt; rest 10 min.", "Sear on hot non-stick tawa with ½ tsp oil for 3–4 min/side until flaky.", "Pair with 1 cup cooked dal, 150 g cooked rice & salad."],
        te: ["చేపను తుడిచి మసాలాలు, అల్లం-వెల్లుల్లి, నిమ్మరసం పట్టించి 10 నిమిషాలు ఉంచండి.", "½ స్పూన్ నూనెతో తవాపై రెండు వైపులా 3–4 నిమిషాలు కాల్చండి.", "పప్పు, అన్నం & సలాడ్‌తో తినండి."],
        hi: ["मछली को सुखाकर हल्दी, मिर्च, धनिया, अदरक-लहसुन और नींबू लगाएँ।", "½ चम्मच तेल में तवे पर दोनों तरफ 3–4 मिनट पकाएँ।", "दाल, चावल और सलाद के साथ खाएँ।"]
      }
    },
    {
      id: "ln_chicken_bowl", slot: "lunch", diet: "nonveg", cuisines: ["global"],
      proteins: ["chicken"], tags: [],
      kcal: 585, prot: 46, carbs: 58, fat: 15,
      title: { en: "Herb Grilled Chicken & Rice / Quinoa Bowl", te: "హెర్బ్ గ్రిల్డ్ చికెన్ & రైస్ బౌల్", hi: "हर्ब ग्रिल्ड चिकन और राइस/क्विनोआ बाउल" },
      sub: { en: "150 g grilled chicken, 180 g cooked rice/quinoa, roasted veggies", te: "150 g గ్రిల్డ్ చికెన్, 180 g అన్నం/క్వినోవా, కూరగాయలు", hi: "150 g ग्रिल्ड चिकन, 180 g चावल/क्विनोआ, भुनी सब्ज़ियाँ" },
      items: [{ id: "chicken_breast", qty: 150 }, { id: "rice_dry", qty: 65 }, { id: "stirfry_veg", qty: 130 }, { id: "salad_veg", qty: 80 }, { id: "oil", qty: 5 }],
      steps: {
        en: ["Season chicken with garlic powder, paprika, oregano, lemon & salt; grill/sear 4 min per side.", "Sauté broccoli, French beans & greens in ½ tsp olive oil.", "Assemble warm rice/quinoa bowl topped with sliced chicken, veggies & lemon."],
        te: ["చికెన్‌కు వెల్లుల్లి పొడి, మిరియాలు, నిమ్మరసం పట్టించి 4 నిమిషాలు గ్రిల్ చేయండి.", "½ స్పూన్ నూనెలో బ్రోకలీ, ఫ్రెంచ్ బీన్స్ వేయించండి.", "అన్నం/క్వినోవాపై చికెన్, కూరగాయలు వేసి బౌల్ సిద్ధం చేయండి."],
        hi: ["चिकन पर लहसुन पाउडर, काली मिर्च, ऑरिगैनो और नींबू लगाकर 4-4 मिनट ग्रिल करें।", "½ चम्मच ऑलिव ऑयल में ब्रोकली और बीन्स भूनें।", "चावल/क्विनोआ बाउल में चिकन और सब्ज़ियाँ सजाकर खाएँ।"]
      }
    },
    {
      id: "ln_fish_bowl", slot: "lunch", diet: "nonveg", cuisines: ["global"],
      proteins: ["fish"], tags: [],
      kcal: 570, prot: 42, carbs: 56, fat: 16,
      title: { en: "Lemon-Garlic Seared Fish & Quinoa Bowl", te: "లెమన్-గార్లిక్ ఫిష్ & క్వినోవా బౌల్", hi: "लेमन-गार्लिक फिश और क्विनोआ बाउल" },
      sub: { en: "150 g seared fish, quinoa/rice, greens & cucumber", te: "150 g చేప, క్వినోవా/అన్నం, సలాడ్", hi: "150 g सियर्ड फिश, क्विनोआ/चावल और सलाद" },
      items: [{ id: "fish_fillet", qty: 150 }, { id: "quinoa_dry", qty: 65 }, { id: "stirfry_veg", qty: 120 }, { id: "salad_veg", qty: 80 }, { id: "oil", qty: 5 }],
      steps: {
        en: ["Cook quinoa/rice until fluffy (12 min).", "Sear lemon-garlic seasoned fish fillet 3–4 min per side in ½ tsp olive oil.", "Serve over quinoa with steamed greens & crunchy cucumber."],
        te: ["క్వినోవా/బియ్యం ఉడికించండి.", "½ స్పూన్ నూనెలో వెల్లుల్లి-నిమ్మరసం చేపను 3–4 నిమిషాలు కాల్చండి.", "క్వినోవా, కూరగాయలతో కలిపి తినండి."],
        hi: ["क्विनोआ या चावल उबाल लें।", "½ चम्मच तेल में लहसुन-नींबू वाली फिश 3-4 मिनट दोनों तरफ पकाएँ।", "क्विनोआ और हरी सब्ज़ियों के साथ परोसें।"]
      }
    },
    {
      id: "ln_soya_masala", slot: "lunch", diet: "vegan", cuisines: ["south_indian", "north_indian"],
      proteins: ["soya", "dal"], tags: ["soy"],
      kcal: 585, prot: 40, carbs: 74, fat: 11,
      title: { en: "Soya Chunks Masala + Dal + Rice", te: "సోయా చంక్స్ మసాలా + పప్పు + అన్నం", hi: "सोया चंक्स मसाला + दाल + चावल" },
      sub: { en: "50 g dry soya chunks, 1 cup dal, 150 g cooked rice + salad", te: "50 g పొడి సోయా చంక్స్, 1 కప్పు పప్పు, 150 g అన్నం", hi: "50 g सूखे सोया चंक्स, 1 कप दाल, 150 g चावल" },
      items: [{ id: "soya_chunks", qty: 50 }, { id: "dal_dry", qty: 50 }, { id: "rice_dry", qty: 50 }, { id: "onions", qty: 60 }, { id: "tomatoes", qty: 60 }, { id: "salad_veg", qty: 100 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Boil soya chunks in salted water 5 min, rinse cold, squeeze completely dry.", "Sauté cumin, onion, ginger-garlic, tomato & spices in ½ tsp oil.", "Toss in soya + 3 tbsp water, cover 5 min; serve with dal, rice & salad."],
        te: ["సోయా చంక్స్ 5 నిమిషాలు ఉడికించి నీరంతా గట్టిగా పిండండి.", "½ స్పూన్ నూనెలో జీలకర్ర, ఉల్లి, టమాటా, మసాలాలు వేయించండి.", "సోయా వేసి 5 నిమిషాలు మగ్గించి పప్పు, అన్నంతో తినండి."],
        hi: ["सोया चंक्स को नमक वाले पानी में 5 मिनट उबालकर सारा पानी निचोड़ लें।", "½ चम्मच तेल में जीरा, प्याज़, अदरक-लहसुन, टमाटर और मसाले भूनें।", "सोया और थोड़ा पानी डालकर 5 मिनट ढककर पकाएँ; दाल-चावल के साथ खाएँ।"]
      }
    },
    {
      id: "ln_paneer_dal_rice", slot: "lunch", diet: "veg", cuisines: ["north_indian", "south_indian"],
      proteins: ["paneer", "dal"], tags: ["dairy"],
      kcal: 600, prot: 37, carbs: 64, fat: 18,
      title: { en: "Paneer Bhurji / Tikka + Moong Dal + Rice", te: "పనీర్ టిక్కా/భుర్జీ + పెసరపప్పు + అన్నం", hi: "पनीर टिक्का/भुर्जी + मूंग दाल + चावल" },
      sub: { en: "120 g low-fat paneer, 1 cup dal, 150 g cooked rice + salad", te: "120 g లో-ఫ్యాట్ పనీర్, 1 కప్పు పప్పు, 150 g అన్నం", hi: "120 g लो-फैट पनीर, 1 कप दाल, 150 g चावल" },
      items: [{ id: "paneer", qty: 120 }, { id: "dal_dry", qty: 50 }, { id: "rice_dry", qty: 50 }, { id: "onions", qty: 50 }, { id: "tomatoes", qty: 50 }, { id: "salad_veg", qty: 100 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Toss cubed paneer with curd, garam masala, chili & turmeric; sear 3 min/side in ½ tsp oil.", "Prepare simple 3-whistle moong/toor dal with minimal tadka.", "Serve with 150 g cooked rice and cucumber-carrot salad."],
        te: ["పనీర్ ముక్కలకు పెరుగు, మసాలాలు కలిపి ½ స్పూన్ నూనెతో 3 నిమిషాలు కాల్చండి.", "పెసర/కందిపప్పు, 150 g అన్నం & సలాడ్‌తో తినండి."],
        hi: ["पनीर टुकड़ों को दही-मसाले में लपेटकर ½ चम्मच तेल में दोनों तरफ सेकें।", "1 कप मूंग दाल, 150 g पके चावल और सलाद के साथ खाएँ।"]
      }
    },
    {
      id: "ln_chickpea_quinoa", slot: "lunch", diet: "vegan", cuisines: ["global", "north_indian"],
      proteins: ["dal", "tofu"], tags: ["soy"],
      kcal: 575, prot: 34, carbs: 68, fat: 15,
      title: { en: "Crispy Tofu & Chickpea Power Bowl", te: "క్రిస్పీ టోఫు & శనగల పవర్ బౌల్", hi: "क्रिस्पी टोफू और चना पावर बाउल" },
      sub: { en: "130 g seared tofu, spiced chickpeas, rice/quinoa & greens", te: "130 g టోఫు, ఉడికించిన శనగలు, అన్నం/క్వినోవా & సలాడ్", hi: "130 g टोफू, मसाला चना, चावल/क्विनोआ और सलाद" },
      items: [{ id: "tofu", qty: 130 }, { id: "chickpeas_dry", qty: 45 }, { id: "quinoa_dry", qty: 50 }, { id: "salad_veg", qty: 120 }, { id: "oil", qty: 5 }],
      steps: {
        en: ["Pan-sear seasoned tofu cubes in ½ tsp oil until golden crisp.", "Warm cooked chickpeas with cumin, smoked paprika & lemon.", "Layer over quinoa/rice with crisp cucumber, tomato & leafy greens."],
        te: ["టోఫు ముక్కలను ½ స్పూన్ నూనెలో బంగారు రంగు వచ్చే వరకు వేయించండి.", "ఉడికించిన శనగలకు జీలకర్ర, నిమ్మరసం కలపండి.", "క్వినోవా/అన్నం & సలాడ్‌తో బౌల్ సిద్ధం చేయండి."],
        hi: ["टोफू टुकड़ों को ½ चम्मच तेल में सुनहरा होने तक सेकें।", "उबले चने में जीरा, मिर्च और नींबू मिलाएँ।", "क्विनोआ/चावल और ताज़ा सलाद के साथ बाउल बनाएँ।"]
      }
    },
    {
      id: "ln_rajma_rice", slot: "lunch", diet: "vegan", cuisines: ["north_indian", "south_indian"],
      proteins: ["dal"], tags: [],
      kcal: 560, prot: 26, carbs: 86, fat: 10,
      title: { en: "High-Protein Rajma / Chana Masala + Rice", te: "రాజ్మా / శనగల కర్రీ + అన్నం + సలాడ్", hi: "राजमा / छोले मसाला + चावल + सलाद" },
      sub: { en: "80 g dry rajma/chickpeas, 150 g cooked rice, onion-cucumber salad", te: "80 g రాజ్మా/శనగలు, 150 g అన్నం, సలాడ్", hi: "80 g सूखे राजमा/चने, 150 g चावल, सलाद" },
      items: [{ id: "chickpeas_dry", qty: 80 }, { id: "rice_dry", qty: 50 }, { id: "onions", qty: 60 }, { id: "tomatoes", qty: 70 }, { id: "salad_veg", qty: 120 }, { id: "oil", qty: 4 }],
      steps: {
        en: ["Pressure-cook soaked rajma/chickpeas until tender.", "Simmer in low-oil onion-tomato-ginger-garlic masala for 8 min.", "Serve with 150 g cooked rice and crunchy salad."],
        te: ["నానబెట్టిన రాజ్మా/శనగలను మెత్తగా ఉడికించండి.", "తక్కువ నూనెతో ఉల్లి-టమాటా మసాలాలో 8 నిమిషాలు ఉడికించండి.", "150 g అన్నం & సలాడ్‌తో తినండి."],
        hi: ["भीगे राजमा या चने को प्रेशर कुक कर लें।", "कम तेल के प्याज़-टमाटर मसाले में 8 मिनट पकाएँ।", "150 g पके चावल और सलाद के साथ खाएँ।"]
      }
    },

    // ---------- DINNER ----------
    {
      id: "dn_tawa_chicken_veg", slot: "dinner", diet: "nonveg", cuisines: ["south_indian", "north_indian"],
      proteins: ["chicken"], tags: ["gluten"],
      kcal: 510, prot: 36, carbs: 46, fat: 14,
      title: { en: "Tawa Chicken + Sautéed Veggies + Phulka", te: "తవా చికెన్ + కూరగాయల వేపుడు + ఫుల్కా", hi: "तवा चिकन + भुनी सब्ज़ियाँ + फुल्का" },
      sub: { en: "150 g Tawa Chicken, French beans/palak/broccoli, 1–2 phulkas", te: "150 g తవా చికెన్, ఫ్రెంచ్ బీన్స్/పాలకూర, 1–2 ఫుల్కాలు", hi: "150 g तवा चिकन, फ्रेंच बीन्स/पालक, 1–2 फुल्के" },
      items: [{ id: "chicken_breast", qty: 150 }, { id: "stirfry_veg", qty: 150 }, { id: "atta", qty: 45 }, { id: "oil", qty: 4 }],
      steps: {
        en: ["Cook marinated chicken breast 4 min per side (or reheat lunch batch!).", "Stir-fry French beans, carrots, broccoli or palak in ½ tsp oil with garlic & pepper.", "Serve with hot phulka."],
        te: ["మ్యారినేట్ చేసిన చికెన్‌ను తవాపై కాల్చండి (లేదా లంచ్ బ్యాచ్ వేడి చేయండి).", "½ స్పూన్ నూనెలో ఫ్రెంచ్ బీన్స్/పాలకూర/బ్రోకలీ వేయించి ఫుల్కాతో తినండి."],
        hi: ["मैरिनेटेड चिकन तवे पर पकाएँ (या लंच वाला बैच गरम करें)।", "½ चम्मच तेल में फ्रेंच बीन्स/पालक/ब्रोकली भूनकर फुल्के के साथ खाएँ।"]
      }
    },
    {
      id: "dn_fish_veg", slot: "dinner", diet: "nonveg", cuisines: ["south_indian", "north_indian", "global"],
      proteins: ["fish"], tags: ["gluten"],
      kcal: 500, prot: 35, carbs: 44, fat: 14,
      title: { en: "Masala / Herb Seared Fish + Greens + Roti", te: "మసాలా చేప + ఆకుకూరలు + ఫుల్కా", hi: "मसाला/हर्ब फिश + हरी सब्ज़ियाँ + रोटी" },
      sub: { en: "150 g fish fillet, French beans & broccoli, 1–2 phulkas", te: "150 g చేప, ఫ్రెంచ్ బీన్స్ & బ్రోకలీ, 1–2 ఫుల్కాలు", hi: "150 g फिश, फ्रेंच बीन्स व ब्रोकली, 1–2 रोटी" },
      items: [{ id: "fish_fillet", qty: 150 }, { id: "stirfry_veg", qty: 150 }, { id: "atta", qty: 45 }, { id: "oil", qty: 4 }],
      steps: {
        en: ["Sear spiced fish fillet 3–4 min per side on hot non-stick pan.", "Toss French beans & broccoli in the same pan with garlic, lemon & pinch of salt.", "Serve with phulka or toast."],
        te: ["మసాలా చేపను నాన్-స్టిక్ పాన్‌పై రెండు వైపులా 3–4 నిమిషాలు కాల్చండి.", "అదే పాన్‌లో ఫ్రెంచ్ బీన్స్, బ్రోకలీ వెల్లుల్లితో వేయించి ఫుల్కాతో తినండి."],
        hi: ["मसाला मछली को नॉन-स्टिक पैन पर दोनों तरफ 3–4 मिनट सेकें।", "उसी पैन में लहसुन और नींबू के साथ बीन्स व ब्रोकली भूनकर रोटी के साथ खाएँ।"]
      }
    },
    {
      id: "dn_chicken_wrap", slot: "dinner", diet: "nonveg", cuisines: ["global"],
      proteins: ["chicken"], tags: ["gluten", "dairy"],
      kcal: 515, prot: 40, carbs: 48, fat: 14,
      title: { en: "Grilled Chicken & Yogurt-Herb Wrap", te: "గ్రిల్డ్ చికెన్ & హెర్బ్ రాప్", hi: "ग्रिल्ड चिकन और योगर्ट-हर्ब रैप" },
      sub: { en: "150 g spiced chicken, whole-wheat wrap, greens & garlic yogurt", te: "150 g చికెన్, హోల్-వీట్ రాప్, సలాడ్ & యోగర్ట్ సాస్", hi: "150 g चिकन, होल-व्हीट रैप, सलाद और योगर्ट सॉस" },
      items: [{ id: "chicken_breast", qty: 150 }, { id: "bread", qty: 2 }, { id: "curd", qty: 40 }, { id: "salad_veg", qty: 100 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Slice pan-seared chicken strips; mix thick curd with garlic, lemon & mint.", "Spread sauce onto warm whole-wheat wrap, pile on chicken, tomato & greens.", "Roll tight and toast 1 min on dry tawa."],
        te: ["కాల్చిన చికెన్ ముక్కలు చేసి, పెరుగులో వెల్లుల్లి-పుదీనా-నిమ్మరసం కలపండి.", "రాప్‌పై సాస్ రాసి చికెన్, సలాడ్ పెట్టి చుట్టి తవాపై 1 నిమిషం కాల్చండి."],
        hi: ["ग्रिल्ड चिकन के टुकड़े करें; दही में लहसुन, नींबू और पुदीना मिलाएँ।", "रैप पर सॉस फैलाकर चिकन व सलाद भरें और तवे पर 1 मिनट सेक लें।"]
      }
    },
    {
      id: "dn_paneer_tikka", slot: "dinner", diet: "veg", cuisines: ["north_indian", "south_indian"],
      proteins: ["paneer"], tags: ["dairy", "gluten"],
      kcal: 510, prot: 30, carbs: 46, fat: 18,
      title: { en: "Paneer & Onion-Tomato Tikka + Veggies + Phulka", te: "పనీర్ ఉల్లి-టమాటా టిక్కా + కూరగాయలు + ఫుల్కా", hi: "पनीर टिक्का + सब्ज़ियाँ + फुल्का" },
      sub: { en: "120 g low-fat paneer tikka, sautéed veggies, 1–2 phulkas", te: "120 g పనీర్ టిక్కా, కూరగాయలు, 1–2 ఫుల్కాలు", hi: "120 g पनीर टिक्का, भुनी सब्ज़ियाँ, 1–2 फुल्के" },
      items: [{ id: "paneer", qty: 120 }, { id: "curd", qty: 30 }, { id: "onions", qty: 50 }, { id: "tomatoes", qty: 50 }, { id: "stirfry_veg", qty: 120 }, { id: "atta", qty: 45 }, { id: "oil", qty: 4 }],
      steps: {
        en: ["Toss paneer cubes, onion & tomato in curd, garam masala, chili & turmeric.", "Sear on hot tawa with ½ tsp oil 3 min per side till lightly charred.", "Serve with sautéed greens and phulka."],
        te: ["పనీర్, ఉల్లి, టమాటాకు పెరుగు & మసాలాలు కలిపి ½ స్పూన్ నూనెతో 3 నిమిషాలు కాల్చండి.", "కూరగాయల వేపుడు & ఫుల్కాతో తినండి."],
        hi: ["पनीर, प्याज़ और टमाटर को दही व मसालों में लपेटकर ½ चम्मच तेल में दोनों तरफ सेकें।", "भुनी सब्ज़ियों और फुल्के के साथ खाएँ।"]
      }
    },
    {
      id: "dn_egg_curry", slot: "dinner", diet: "egg", cuisines: ["south_indian", "north_indian"],
      proteins: ["egg"], tags: [],
      kcal: 495, prot: 30, carbs: 50, fat: 15,
      title: { en: "Low-Oil Egg Curry + Rice + Palak", te: "లో-ఆయిల్ ఎగ్ కర్రీ + అన్నం + పాలకూర", hi: "लो-ऑयल एग करी + चावल + पालक" },
      sub: { en: "2 whole + 4 whites, 120 g cooked rice, sautéed palak", te: "2 పూర్తి గుడ్లు + 4 తెల్లసొనలు, 120 g అన్నం, పాలకూర", hi: "2 पूरे अंडे + 4 सफेदी, 120 g चावल, पालक" },
      items: [{ id: "eggs", qty: 6 }, { id: "rice_dry", qty: 40 }, { id: "onions", qty: 50 }, { id: "tomatoes", qty: 60 }, { id: "stirfry_veg", qty: 120 }, { id: "oil", qty: 4 }],
      steps: {
        en: ["Simmer onion, tomato, ginger-garlic & spices in ½ tsp oil + water into thick gravy.", "Halve boiled eggs (2 whole + 4 whites) and simmer 3 min in gravy.", "Serve with 120 g cooked rice and garlic-sautéed palak."],
        te: ["½ స్పూన్ నూనెలో ఉల్లి, టమాటా, మసాలాలు వేసి గ్రేవీ చేయండి.", "ఉడికించిన గుడ్లు (2 పూర్తి + 4 తెల్లసొనలు) వేసి 3 నిమిషాలు ఉడికించండి.", "120 g అన్నం & పాలకూర వేపుడుతో తినండి."],
        hi: ["½ चम्मच तेल में प्याज़, टमाटर और मसालों की गाढ़ी ग्रेवी बनाएँ।", "उबले अंडे (2 पूरे + 4 सफेदी) डालकर 3 मिनट पकाएँ।", "120 g पके चावल और पालक के साथ खाएँ।"]
      }
    },
    {
      id: "dn_pesarattu_curd", slot: "dinner", diet: "veg", cuisines: ["south_indian"],
      proteins: ["dal", "curd"], tags: ["dairy"],
      kcal: 485, prot: 31, carbs: 60, fat: 10,
      title: { en: "2 Moong Dal Pesarattu + Curd + Palak", te: "2 పెసరట్లు + పెరుగు + పాలకూర వేపుడు", hi: "2 मूंग दाल पेसरट्टू + दही + पालक" },
      sub: { en: "2 green moong dosas, 150 g curd, mint chutney & greens", te: "2 పెసరట్లు, 150 g పెరుగు, పుదీనా చట్నీ & పాలకూర", hi: "2 मूंग डोसा, 150 g दही, चटनी और पालक" },
      items: [{ id: "green_moong", qty: 75 }, { id: "curd", qty: 150 }, { id: "stirfry_veg", qty: 120 }, { id: "onions", qty: 40 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Cook 2 crisp green moong pesarattus topped with onion & coriander.", "Sauté palak/beans quickly with garlic and cumin.", "Serve with 150 g chilled curd and fresh mint chutney."],
        te: ["ఉల్లి, కొత్తిమీర చల్లి 2 క్రిస్పీ పెసరట్లు వేయండి.", "పాలకూర/బీన్స్ వేపుడు & 150 g పెరుగుతో తినండి."],
        hi: ["प्याज़-धनिया डालकर 2 क्रिस्पी पेसरट्टू सेकें।", "हल्के भुने पालक और 150 g दही के साथ खाएँ।"]
      }
    },
    {
      id: "dn_soya_stirfry", slot: "dinner", diet: "vegan", cuisines: ["north_indian", "south_indian", "global"],
      proteins: ["soya"], tags: ["soy", "gluten"],
      kcal: 470, prot: 32, carbs: 56, fat: 10,
      title: { en: "Soya Chunks & Cabbage Stir-Fry + Phulka", te: "సోయా చంక్స్ క్యాబేజీ వేపుడు + ఫుల్కా", hi: "सोया चंक्स और सब्ज़ी स्टर-फ्राई + फुल्का" },
      sub: { en: "50 g dry soya chunks, crunchy veggies, 1–2 phulkas", te: "50 g పొడి సోయా చంక్స్, కూరగాయలు, 1–2 ఫుల్కాలు", hi: "50 g सूखे सोया चंक्स, सब्ज़ियाँ, 1–2 फुल्के" },
      items: [{ id: "soya_chunks", qty: 50 }, { id: "stirfry_veg", qty: 160 }, { id: "onions", qty: 50 }, { id: "atta", qty: 45 }, { id: "oil", qty: 4 }],
      steps: {
        en: ["Boil & squeeze soya chunks dry.", "Stir-fry onion, cabbage, French beans & broccoli on high heat in ½ tsp oil.", "Toss in soya, garlic, pepper & spices 4 min; serve with phulka."],
        te: ["సోయా చంక్స్ ఉడికించి నీరు పిండి, క్యాబేజీ & ఫ్రెంచ్ బీన్స్‌తో హై-ఫ్లేమ్‌పై వేయించండి.", "ఫుల్కాతో వేడిగా తినండి."],
        hi: ["उबले व निचोड़े सोया चंक्स को तेज़ आंच पर पत्तागोभी, बीन्स और प्याज़ के साथ 4 मिनट भूनें।", "गरम फुल्के के साथ परोसें।"]
      }
    },
    {
      id: "dn_tofu_stirfry", slot: "dinner", diet: "vegan", cuisines: ["global", "south_indian", "north_indian"],
      proteins: ["tofu"], tags: ["soy"],
      kcal: 485, prot: 30, carbs: 52, fat: 15,
      title: { en: "Garlic-Ginger Tofu & Broccoli Stir-Fry + Rice", te: "గార్లిక్ టోఫు & బ్రోకలీ వేపుడు + అన్నం", hi: "गार्लिक-जिंजर टोफू और ब्रोकली स्टर-फ्राई + चावल" },
      sub: { en: "150 g firm tofu, broccoli & beans, 120 g cooked rice", te: "150 g టోఫు, బ్రోకలీ & బీన్స్, 120 g అన్నం", hi: "150 g टोफू, ब्रोकली-बीन्स, 120 g चावल" },
      items: [{ id: "tofu", qty: 150 }, { id: "stirfry_veg", qty: 160 }, { id: "rice_dry", qty: 40 }, { id: "aromatics", qty: 15 }, { id: "oil", qty: 5 }],
      steps: {
        en: ["Crisp cubed tofu on non-stick pan with ½ tsp oil; set aside.", "Flash-cook ginger, garlic, broccoli & French beans with splash of water & soy sauce.", "Return tofu, toss 1 min and serve over warm rice."],
        te: ["టోఫు ముక్కలను ½ స్పూన్ నూనెలో క్రిస్పీగా వేయించండి.", "అల్లం, వెల్లుల్లి, బ్రోకలీ, బీన్స్ వేయించి టోఫు కలిపి అన్నంతో తినండి."],
        hi: ["टोफू को ½ चम्मच तेल में क्रिस्पी सेकें।", "अदरक-लहसुन के साथ ब्रोकली व बीन्स भूनकर टोफू मिलाएँ और चावल के साथ खाएँ।"]
      }
    },
    {
      id: "dn_dal_soup_paneer", slot: "dinner", diet: "vegan", cuisines: ["south_indian", "north_indian"],
      proteins: ["dal"], tags: [],
      kcal: 470, prot: 25, carbs: 72, fat: 8,
      title: { en: "Thick Spiced Lentil Soup + Roasted Veggies + Rice", te: "మసాలా పప్పు సూప్ + కూరగాయలు + అన్నం", hi: "गाढ़ी दाल सूप + भुनी सब्ज़ियाँ + चावल" },
      sub: { en: "75 g dry moong/toor dal, roasted veggies, 120 g cooked rice", te: "75 g పొడి పప్పు, కూరగాయలు, 120 g అన్నం", hi: "75 g सूखी दाल, भुनी सब्ज़ियाँ, 120 g चावल" },
      items: [{ id: "dal_dry", qty: 75 }, { id: "stirfry_veg", qty: 150 }, { id: "rice_dry", qty: 40 }, { id: "tomatoes", qty: 50 }, { id: "oil", qty: 3 }],
      steps: {
        en: ["Pressure-cook 75 g dry dal with tomato, turmeric & garlic for 3 whistles.", "Season with roasted cumin, black pepper & lemon juice.", "Serve with sautéed veggies and a small portion of rice."],
        te: ["75 g పప్పు, టమాటా, పసుపు, వెల్లుల్లితో 3 విజిల్స్ ఉడికించండి.", "జీలకర్ర, మిరియాలు, నిమ్మరసం కలిపి కూరగాయలు & అన్నంతో తినండి."],
        hi: ["75 g दाल को टमाटर, हल्दी और लहसुन के साथ उबाल लें।", "भुना जीरा, काली मिर्च और नींबू मिलाकर सब्ज़ियों व चावल के साथ खाएँ।"]
      }
    },

    // ---------- PRE-WORKOUT ----------
    {
      id: "pre_fruit", slot: "pre", diet: "vegan", cuisines: ["south_indian", "north_indian", "global"],
      proteins: [], tags: [],
      kcal: 110, prot: 2, carbs: 26, fat: 0,
      title: { en: "1 Banana or Apple (Quick Workout Fuel)", te: "1 అరటిపండు లేదా ఆపిల్", hi: "1 केला या सेब (प्री-वर्कआउट एनर्जी)" },
      sub: { en: "Clean fast-digesting carbs 30 min before training", te: "వర్కౌట్‌కు 30 నిమిషాల ముందు తక్షణ శక్తి", hi: "वर्कआउट से 30 मिनट पहले तेज़ एनर्जी" },
      items: [{ id: "fruit", qty: 1 }],
      steps: {
        en: ["Eat 1 medium banana or apple 30 minutes before your workout with a glass of water."],
        te: ["వర్కౌట్‌కు 30 నిమిషాల ముందు 1 అరటిపండు లేదా ఆపిల్ & గ్లాసు నీళ్లు తాగండి."],
        hi: ["वर्कआउट से 30 मिनट पहले 1 केला या सेब खाएँ और एक गिलास पानी पिएँ।"]
      }
    },
    {
      id: "pre_oats_banana", slot: "pre", diet: "vegan", cuisines: ["global", "north_indian", "south_indian"],
      proteins: ["oats"], tags: [],
      kcal: 200, prot: 6, carbs: 40, fat: 3,
      title: { en: "Banana + Mini Oats Energy Bowl", te: "అరటిపండు + మినీ ఓట్స్ బౌల్", hi: "केला + मिनी ओट्स एनर्जी बाउल" },
      sub: { en: "1 banana + 30 g oats for higher-calorie / bulk training", te: "1 అరటిపండు + 30 g ఓట్స్", hi: "1 केला + 30 g ओट्स" },
      items: [{ id: "fruit", qty: 1 }, { id: "oats", qty: 30 }],
      steps: {
        en: ["Microwave 30 g oats with water for 90 sec and top with sliced banana + cinnamon."],
        te: ["30 g ఓట్స్ నీటిలో ఉడికించి అరటిపండు ముక్కలతో తినండి."],
        hi: ["30 g ओट्स को पानी में 2 मिनट पकाएँ और ऊपर कटा केला डालें।"]
      }
    },

    // ---------- POST-WORKOUT ----------
    {
      id: "post_whey", slot: "post", diet: "veg", cuisines: ["south_indian", "north_indian", "global"],
      proteins: ["whey"], tags: ["dairy"],
      kcal: 130, prot: 25, carbs: 4, fat: 2,
      title: { en: "1 Scoop Whey / Protein Shake in Water", te: "1 స్కూప్ వే ప్రోటీన్ షేక్", hi: "1 स्कूप व्हे प्रोटीन शेक (पानी में)" },
      sub: { en: "Fast-absorbing 25 g protein within 45 min after workout", te: "వర్కౌట్ తర్వాత 25 g ప్రోటీన్", hi: "वर्कआउट के बाद तेज़ 25 g प्रोटीन" },
      items: [{ id: "whey", qty: 1 }],
      steps: {
        en: ["Shake 1 scoop whey (or plant protein) in 250–300 ml cold water."],
        te: ["1 స్కూప్ ప్రోటీన్ పొడిని 250 ml చల్లటి నీటిలో కలిపి తాగండి."],
        hi: ["1 स्कूप प्रोटीन को 250–300 ml ठंडे पानी में शेक करके पिएँ।"]
      }
    },
    {
      id: "post_curd_chana", slot: "post", diet: "veg", cuisines: ["south_indian", "north_indian"],
      proteins: ["curd"], tags: ["dairy"],
      kcal: 210, prot: 16, carbs: 24, fat: 5,
      title: { en: "200 g Curd / Greek Yogurt + 25 g Roasted Chana", te: "200 g పెరుగు + 25 g పుట్నాలు", hi: "200 g दही / ग्रीक योगर्ट + 25 g भुना चना" },
      sub: { en: "Whole-food post-workout recovery (no supplement needed)", te: "సహజమైన పోస్ట్-వర్కౌట్ ప్రోటీన్", hi: "बिना सप्लीमेंट नेचुरल पोस्ट-वर्कआउट प्रोटीन" },
      items: [{ id: "curd", qty: 200 }, { id: "roasted_chana", qty: 25 }],
      steps: {
        en: ["Pair 200 g plain curd or Greek yogurt (sprinkle roasted cumin) with 25 g crunchy roasted chana."],
        te: ["200 g పెరుగులో చిటికెడు జీలకర్ర పొడి వేసుకుని 25 g పుట్నాలతో తినండి."],
        hi: ["200 g दही या ग्रीक योगर्ट में भुना जीरा डालें और 25 g भुने चने के साथ खाएँ।"]
      }
    },
    {
      id: "post_plant_shake", slot: "post", diet: "vegan", cuisines: ["south_indian", "north_indian", "global"],
      proteins: ["whey"], tags: [],
      kcal: 140, prot: 24, carbs: 6, fat: 2,
      title: { en: "1 Scoop Plant Protein Shake (Pea / Soy)", te: "1 స్కూప్ ప్లాంట్ ప్రోటీన్ షేక్", hi: "1 स्कूप प्लांट प्रोटीन शेक" },
      sub: { en: "100% dairy-free recovery shake", te: "100% డైరీ-ఫ్రీ ప్రోటీన్ షేక్", hi: "100% डेयरी-फ्री रिकवरी शेक" },
      items: [{ id: "whey", qty: 1 }],
      steps: {
        en: ["Blend or shake 1 scoop plant protein in 300 ml cold water or unsweetened soy milk."],
        te: ["1 స్కూప్ ప్లాంట్ ప్రోటీన్ 300 ml నీటిలో కలిపి తాగండి."],
        hi: ["1 स्कूप प्लांट प्रोटीन को 300 ml ठंडे पानी में शेक करके पिएँ।"]
      }
    },
    {
      id: "post_egg_whites", slot: "post", diet: "egg", cuisines: ["south_indian", "north_indian", "global"],
      proteins: ["egg"], tags: [],
      kcal: 140, prot: 24, carbs: 3, fat: 3,
      title: { en: "6 Boiled Egg Whites (or 1 Whole + 4 Whites)", te: "6 ఉడికించిన గుడ్డు తెల్లసొనలు", hi: "6 उबले अंडे की सफेदी" },
      sub: { en: "Zero-supplement lean recovery protein", te: "తక్కువ కేలరీలు, ఎక్కువ ప్రోటీన్", hi: "कम कैलोरी, हाई प्रोटीन रिकवरी" },
      items: [{ id: "eggs", qty: 6 }],
      steps: {
        en: ["Peel pre-boiled eggs, season with cracked black pepper, salt & lemon juice."],
        te: ["ఉడికించిన గుడ్లపై మిరియాల పొడి, ఉప్పు, నిమ్మరసం చల్లి తినండి."],
        hi: ["उबले अंडों पर काली मिर्च, नमक और नींबू निचोड़कर खाएँ।"]
      }
    },

    // ---------- SNACK ----------
    {
      id: "sn_chana", slot: "snack", diet: "vegan", cuisines: ["south_indian", "north_indian"],
      proteins: ["dal"], tags: [],
      kcal: 110, prot: 7, carbs: 18, fat: 2,
      title: { en: "25 g Roasted Chana + Jeera / Herbal Tea", te: "25 g పుట్నాలు + జీలకర్ర/హెర్బల్ టీ", hi: "25 g भुना चना + जीरा/हर्बल टी" },
      sub: { en: "Light crunchy high-fiber snack", te: "తేలికైన ఫైబర్ స్నాక్", hi: "हल्का क्रंची हाई-फाइबर स्नैक" },
      items: [{ id: "roasted_chana", qty: 25 }],
      steps: {
        en: ["Enjoy pre-portioned 25 g roasted chana with warm caffeine-free jeera or herbal tea."],
        te: ["25 g పుట్నాలను వేడి జీలకర్ర లేదా హెర్బల్ టీతో తినండి."],
        hi: ["25 g भुना चना बिना कैफीन वाली जीरा या हर्बल टी के साथ खाएँ।"]
      }
    },
    {
      id: "sn_egg_whites", slot: "snack", diet: "egg", cuisines: ["south_indian", "north_indian", "global"],
      proteins: ["egg"], tags: [],
      kcal: 70, prot: 11, carbs: 2, fat: 0,
      title: { en: "3 Boiled Egg Whites + Cucumber", te: "3 ఉడికించిన గుడ్డు తెల్లసొనలు + దోసకాయ", hi: "3 उबले अंडे की सफेदी + खीरा" },
      sub: { en: "Ultra-lean late-shift protein snack", te: "అతి తక్కువ కేలరీ ప్రోటీన్ స్నాక్", hi: "अल्ट्रा-लीन प्रोटीन स्नैक" },
      items: [{ id: "eggs", qty: 3 }, { id: "salad_veg", qty: 60 }],
      steps: {
        en: ["Slice 3 boiled egg whites and cucumber; top with black pepper & rock salt."],
        te: ["3 ఉడికించిన గుడ్డు తెల్లసొనలు, దోసకాయ ముక్కలపై మిరియాల పొడి చల్లి తినండి."],
        hi: ["3 उबले अंडे की सफेदी और खीरे पर काली मिर्च और काला नमक छिड़कें।"]
      }
    },
    {
      id: "sn_makhana_curd", slot: "snack", diet: "veg", cuisines: ["north_indian", "south_indian"],
      proteins: ["curd"], tags: ["dairy"],
      kcal: 135, prot: 9, carbs: 16, fat: 4,
      title: { en: "Roasted Makhana + 100 g Curd / Buttermilk", te: "వేయించిన మఖానా + 100 g పెరుగు/మజ్జిగ", hi: "भुना मखाना + 100 g दही/छाछ" },
      sub: { en: "Gut-friendly light snack", te: "జీర్ణక్రియకు మంచి స్నాక్", hi: "हल्का और पाचन-अनुकूल स्नैक" },
      items: [{ id: "roasted_chana", qty: 20 }, { id: "curd", qty: 100 }],
      steps: {
        en: ["Dry-roast 1 cup makhana with pinch of turmeric & salt; pair with 100 g curd or spiced buttermilk."],
        te: ["మఖానాను చిటికెడు పసుపు, ఉప్పుతో వేయించి 100 g పెరుగు లేదా మజ్జిగతో తినండి."],
        hi: ["मखाने को हल्दी-नमक के साथ ड्राई रोस्ट करें और दही या मसाला छाछ के साथ लें।"]
      }
    },
    {
      id: "sn_pb_fruit", slot: "snack", diet: "vegan", cuisines: ["global"],
      proteins: ["oats"], tags: ["nuts"],
      kcal: 190, prot: 6, carbs: 24, fat: 9,
      title: { en: "Apple / Banana + 1 tbsp Peanut Butter", te: "ఆపిల్/అరటిపండు + 1 స్పూన్ పీనట్ బటర్", hi: "सेब/केला + 1 चम्मच पीनट बटर" },
      sub: { en: "Satiating healthy-fat snack", te: "ఆకలిని తగ్గించే ఆరోగ్యకరమైన స్నాక్", hi: "हेल्दी-फैट और फाइबर स्नैक" },
      items: [{ id: "fruit", qty: 1 }, { id: "nut_butter", qty: 16 }],
      steps: {
        en: ["Slice 1 crisp apple or banana and dip into 1 tbsp unsweetened peanut or almond butter."],
        te: ["ఆపిల్ లేదా అరటిపండు ముక్కలను 1 స్పూన్ పీనట్ బటర్‌తో తినండి."],
        hi: ["सेब या केले के स्लाइस को 1 चम्मच बिना चीनी वाले पीनट बटर के साथ खाएँ।"]
      }
    }
  ];

  // 100% VERIFIED, oEmbed & Embed-checked YouTube Form Tutorials across ALL equipment types
  const EXERCISES = {
    bb_bench: {
      name: { en: "Barbell Bench Press", te: "బార్‌బెల్ బెంచ్ ప్రెస్", hi: "बारबेल बेंच प्रेस" },
      reps: "8–10", load: "25 kg", numericKg: true, vid: "vcBig73ojpE", channel: "Jeff Nippard", query: "barbell bench press proper form",
      muscles: { en: ["Chest", "Shoulders", "Triceps"], te: ["ఛాతీ", "భుజాలు", "ట్రైసెప్స్"], hi: ["छाती", "कंधे", "ट्राइसेप्स"] },
      steps: {
        en: ["Plant feet firmly, pinch shoulder blades down & together into bench.", "Lower bar smoothly to mid-chest with elbows tucked ~45°.", "Pause lightly without bouncing, press strongly back up."],
        te: ["పాదాలు నేలపై గట్టిగా పెట్టి భుజాలను వెనక్కి లాక్ చేయండి.", "మోచేతులు ~45° ఉంచి బార్‌ను ఛాతీ మధ్యకు నెమ్మదిగా దించండి.", "బౌన్స్ చేయకుండా బలంగా పైకి నెట్టండి."],
        hi: ["पैर ज़मीन पर टिकाएँ और कंधे के ब्लेड बेंच में लॉक करें।", "कोहनियों को ~45° अंदर रखकर बार को छाती के बीच लाएँ।", "बिना बाउंस किए कंट्रोल के साथ ऊपर प्रेस करें।"]
      },
      breath: { en: "Inhale & brace at top → lower → exhale pressing up.", te: "పైన గాలి పీల్చి బిగించండి → కిందకి దించి → పైకి నెట్టేటప్పుడు వదలండి.", hi: "ऊपर साँस लेकर कोर टाइट करें → नीचे लाएँ → ऊपर प्रेस करते समय छोड़ें।" },
      avoid: { en: ["Flaring elbows to 90° or bouncing bar off chest."], te: ["మోచేతులు 90° చాపకండి, ఛాతీపై బౌన్స్ చేయకండి."], hi: ["कोहनियों को 90° बाहर न फैलाएँ और बार छाती पर न पटकेँ।"] }
    },
    bb_row: {
      name: { en: "Bent-Over Barbell Rows", te: "బెంట్-ఓవర్ బార్‌బెల్ రోస్", hi: "बेंट-ओवर बारबेल रो" },
      reps: "10–12", load: "25 kg", numericKg: true, vid: "6FZHJGzMFEc", channel: "Renaissance Periodization", query: "bent over barbell row form",
      muscles: { en: ["Upper Back", "Lats", "Biceps"], te: ["వీపు", "ల్యాట్స్", "బైసెప్స్"], hi: ["पीठ", "लैट्स", "बाइसेप्स"] },
      steps: {
        en: ["Hinge hips back ~45° with a completely flat, neutral spine.", "Pull bar toward lower chest / upper belly driving elbows back.", "Squeeze shoulder blades 1s, lower under full control."],
        te: ["వీపు నిటారుగా ఉంచి 45° ముందుకు వంగండి.", "మోచేతులను వెనక్కి లాగుతూ బార్‌ను పొట్ట పైభాగానికి లాగండి.", "పైన 1 సెకను బిగించి నెమ్మదిగా దించండి."],
        hi: ["पीठ बिल्कुल सीधी रखकर हिप्स से ~45° झुकें।", "कोहनियाँ पीछे खींचते हुए बार को ऊपरी पेट की ओर लाएँ।", "1 सेकंड स्क्वीज़ करके धीरे-धीरे नीचे लाएँ।"]
      },
      breath: { en: "Exhale pulling up → inhale lowering slowly.", te: "లాగేటప్పుడు గాలి వదలండి → దించేటప్పుడు పీల్చండి.", hi: "ऊपर खींचते समय साँस छोड़ें → नीचे लाते समय लें।" },
      avoid: { en: ["Rounding your lower back or jerking torso upright."], te: ["వీపు కింది భాగం వంచకండి."], hi: ["कमर गोल न करें और झटके से वज़न न उठाएँ।"] }
    },
    bb_ohp: {
      name: { en: "Overhead Barbell Press", te: "ఓవర్‌హెడ్ బార్‌బెల్ ప్రెస్", hi: "ओवरहेड बारबेल प्रेस" },
      reps: "8–10", load: "20 kg", numericKg: true, vid: "G2qpTG1Eh40", channel: "Renaissance Periodization", query: "standing barbell overhead press form",
      muscles: { en: ["Shoulders", "Triceps", "Core"], te: ["భుజాలు", "ట్రైసెప్స్", "కోర్"], hi: ["कंधे", "ट्राइसेप्स", "कोर"] },
      steps: {
        en: ["Start bar at collarbone, forearms vertical, glutes & abs braced tight.", "Tuck chin slightly back and press straight overhead.", "Lower smoothly back to collarbone under control."],
        te: ["బార్‌ను కాలర్‌బోన్ వద్ద ఉంచి పొట్ట & గ్లూట్స్ గట్టిగా బిగించండి.", "గడ్డం కొద్దిగా వెనక్కి జరిపి నిటారుగా తలపైకి నెట్టండి.", "నెమ్మదిగా తిరిగి కిందకు దించండి."],
        hi: ["बार को कॉलरबोन पर रखें, ग्लूट्स और कोर टाइट करें।", "ठुड्डी हल्की पीछे करके बार सीधा सिर के ऊपर प्रेस करें।", "कंट्रोल के साथ वापस नीचे लाएँ।"]
      },
      breath: { en: "Inhale & brace at bottom → exhale at lockout.", te: "కింద గాలి పీల్చి → పైకి నెట్టి వదలండి.", hi: "नीचे साँस लेकर कोर टाइट करें → ऊपर छोड़ें।" },
      avoid: { en: ["Leaning back and arching your lower back."], te: ["వెనక్కి వంగి నడుము వంచకండి."], hi: ["पीछे झुककर कमर में ज़्यादा आर्च न बनाएँ।"] }
    },
    bb_curl: {
      name: { en: "Barbell / Dumbbell Bicep Curls", te: "బైసెప్ కర్ల్స్", hi: "बाइसेप कर्ल्स" },
      reps: "10–12", load: "15 kg", numericKg: true, vid: "QZEqB6wUPxQ", channel: "ScottHermanFitness", query: "barbell bicep curl proper form",
      muscles: { en: ["Biceps", "Forearms"], te: ["బైసెప్స్", "ముంజేతులు"], hi: ["बाइसेप्स", "फोरआर्म्स"] },
      steps: {
        en: ["Stand tall with elbows pinned beside your ribs.", "Curl smoothly to chest without swinging hips.", "Squeeze 1s at top, lower over 2–3 seconds to full stretch."],
        te: ["మోచేతులను పక్కటెముకల వద్ద స్థిరంగా ఉంచి బరువు పైకి ఎత్తండి.", "నడుము ఊపకుండా 2–3 సెకన్లు నెమ్మదిగా కిందకు దించండి."],
        hi: ["कोहनियों को कमर के पास स्थिर रखकर वज़न ऊपर कर्ल करें।", "हिप्स न हिलाएँ और 2–3 सेकंड में धीरे-धीरे नीचे लाएँ।"]
      },
      breath: { en: "Exhale curling up → inhale lowering.", te: "పైకి ఎత్తేటప్పుడు వదలండి → దించేటప్పుడు పీల్చండి.", hi: "ऊपर लाते समय साँस छोड़ें → नीचे ले जाते समय लें।" },
      avoid: { en: ["Swinging torso for momentum."], te: ["శరీరాన్ని ఊపుతూ ఎత్తకండి."], hi: ["शरीर झुलाकर मोमेंटम न बनाएँ।"] }
    },
    bench_dips: {
      name: { en: "Bench Tricep Dips", te: "బెంచ్ ట్రైసెప్ డిప్స్", hi: "बेंच ट्राइसेप डिप्स" },
      reps: "12–15", load: "BW", vid: "WVeZDBhZwLA", channel: "NASM", query: "bench tricep dips proper form",
      muscles: { en: ["Triceps", "Shoulders"], te: ["ట్రైసెప్స్", "భుజాలు"], hi: ["ट्राइसेप्स", "कंधे"] },
      steps: {
        en: ["Hands on bench edge beside hips, chest proud, back close to bench.", "Bend elbows straight back to ~90° (bend knees to make easier).", "Press strongly through palms back to start."],
        te: ["బెంచ్ అంచుపై చేతులు పెట్టి వీపు బెంచ్‌కు దగ్గరగా ఉంచండి.", "మోచేతులు 90° వరకు కిందకు దిగి బలంగా పైకి లేవండి."],
        hi: ["हाथ बेंच के किनारे रखें और पीठ बेंच के पास रखें।", "कोहनियों को ~90° तक मोड़कर नीचे जाएँ, फिर हथेलियों से ऊपर पुश करें।"]
      },
      breath: { en: "Inhale down → exhale pressing up.", te: "కిందకు దిగేటప్పుడు పీల్చండి → పైకి వదలండి.", hi: "नीचे जाते समय साँस लें → ऊपर आते समय छोड़ें।" },
      avoid: { en: ["Dropping far below 90° or shrugging shoulders."], te: ["90° కంటే మరీ కిందకు దిగకండి."], hi: ["90° से ज़्यादा नीचे न गिरें और कंधे ऊपर न उचकाएँ।"] }
    },
    bench_leg_raise: {
      name: { en: "Leg Raises / Knee Tucks", te: "లెగ్ రైజెస్ / నీ టక్స్", hi: "लेग रेज़ेज़ / नी टक्स" },
      reps: "12–15", load: "BW", vid: "2o1bwZT5nE0", channel: "Vivian Ngo", query: "lying leg raises proper form",
      muscles: { en: ["Lower Abs", "Core"], te: ["లోయర్ యాబ్స్", "కోర్"], hi: ["लोअर एब्स", "कोर"] },
      steps: {
        en: ["Lie flat on bench/floor; press lower back firmly down.", "Lift legs up smoothly (bend knees if back arches) and curl pelvis slightly at top.", "Lower slowly while keeping lower back glued flat."],
        te: ["వీపు కింది భాగం గట్టిగా అతుక్కునేలా ఉంచి కాళ్లను నెమ్మదిగా పైకి ఎత్తండి.", "నడుము పైకి లేవకుండా నియంత్రణతో కిందకు దించండి."],
        hi: ["कमर को नीचे चिपकाकर रखें और पैरों को धीरे-धीरे ऊपर उठाएँ।", "कंट्रोल के साथ नीचे लाएँ ताकि कमर में गैप न बने।"]
      },
      breath: { en: "Exhale lifting legs → inhale lowering.", te: "కాళ్లు ఎత్తేటప్పుడు వదలండి → దించేటప్పుడు పీల్చండి.", hi: "पैर उठाते समय साँस छोड़ें → नीचे लाते समय लें।" },
      avoid: { en: ["Arching lower back off the bench/floor."], te: ["నడుము కింద గ్యాప్ రానివ్వకండి."], hi: ["पीठ का निचला हिस्सा ऊपर न उठने दें।"] }
    },
    bb_squat: {
      name: { en: "Barbell Back Squats", te: "బార్‌బెల్ స్క్వాట్స్", hi: "बारबेल बैक स्क्वाट्स" },
      reps: "8–12", load: "30 kg", numericKg: true, vid: "bEv6CCg2BC8", channel: "Jeff Nippard", query: "barbell squat proper form",
      muscles: { en: ["Quads", "Glutes", "Core"], te: ["తొడలు", "గ్లూట్స్", "కోర్"], hi: ["क्वाड्स", "ग्लूट्स", "कोर"] },
      steps: {
        en: ["Rest bar on upper traps, feet shoulder-width, toes slightly out.", "Brace core and sit down between hips with knees tracking over toes.", "Hit parallel with whole foot flat, then drive evenly up."],
        te: ["బార్‌ను భుజాల పై కండరాలపై పెట్టి, మోకాళ్లు కాలి వేళ్ల దిశలో వెళ్లేలా కూర్చోండి.", "తొడలు నేలకు సమాంతరంగా రాగానే పాదంతో బలంగా పైకి లేవండి."],
        hi: ["बार को अपर ट्रैप्स पर रखें, पैर कंधों जितने चौड़े रखें।", "कोर टाइट कर घुटनों को पंजों की दिशा में रखते हुए नीचे बैठें और ऊपर उठें।"]
      },
      breath: { en: "Deep belly breath before descending → exhale near top.", te: "కిందకు దిగే ముందు గాలి పీల్చండి → పైకి లేచేటప్పుడు వదలండి.", hi: "नीचे जाने से पहले गहरी साँस लें → ऊपर आते हुए छोड़ें।" },
      avoid: { en: ["Knees caving inward or heels lifting."], te: ["మోకాళ్లు లోపలికి వంగకూడదు, మడమలు లేవకూడదు."], hi: ["घुटने अंदर न झुकें और एड़ियाँ ज़मीन से न उठें।"] }
    },
    bb_rdl: {
      name: { en: "Barbell Romanian Deadlifts (RDLs)", te: "బార్‌బెల్ రొమేనియన్ డెడ్‌లిఫ్ట్స్", hi: "बारबेल रोमानियन डेडलिफ्ट (RDL)" },
      reps: "10–12", load: "30 kg", numericKg: true, vid: "_oyxCn2iSjU", channel: "Jeff Nippard", query: "barbell romanian deadlift RDL form",
      muscles: { en: ["Hamstrings", "Glutes", "Lower Back"], te: ["హామ్‌స్ట్రింగ్స్", "గ్లూట్స్", "నడుము"], hi: ["हैमस्ट्रिंग्स", "ग्लूट्स", "लोअर बैक"] },
      steps: {
        en: ["Hold bar against thighs with soft ~15° fixed knee bend.", "Push hips straight back while sliding bar close along legs, flat back.", "Feel deep hamstring stretch below knees, then drive hips forward."],
        te: ["మోకాళ్లు కొద్దిగా వంచి, బార్ కాళ్లకు అతుక్కునేలా నడుమును వెనక్కి నెట్టండి.", "తొడ వెనుక స్ట్రెచ్ రాగానే నడుమును ముందుకు నెట్టి నిలబడండి."],
        hi: ["घुटने हल्के मुड़े रखकर हिप्स सीधा पीछे धकेलें और बार पैरों से सटाकर नीचे लाएँ।", "हैमस्ट्रिंग में खिंचाव महसूस होते ही हिप्स आगे धकेलकर खड़े हों।"]
      },
      breath: { en: "Inhale & brace at top → exhale standing up.", te: "పైన గాలి పీల్చి → పైకి లేచేటప్పుడు వదలండి.", hi: "ऊपर साँस लेकर कोर टाइट करें → खड़े होते समय छोड़ें।" },
      avoid: { en: ["Bar drifting away from legs or rounding lower back."], te: ["బార్ కాళ్లకు దూరం వెళ్లనివ్వకండి, వీపు వంచకండి."], hi: ["बार पैरों से दूर न जाए और कमर गोल न हो।"] }
    },
    bss: {
      name: { en: "Bulgarian Split Squats", te: "బల్గేరియన్ స్ప్లిట్ స్క్వాట్స్", hi: "बल्गेरियन स्प्लिट स्क्वाट्स" },
      reps: "10 / leg", load: "BW", vid: "rah3eJCPXHA", channel: "MuscleWiki", query: "bulgarian split squat form",
      muscles: { en: ["Quads", "Glutes", "Balance"], te: ["తొడలు", "గ్లూట్స్", "బ్యాలెన్స్"], hi: ["क्वाड्स", "ग्लूट्स", "बैलेंस"] },
      steps: {
        en: ["Stand ~2 ft ahead of bench/chair, back foot resting lightly behind you.", "Lower straight down till back knee hovers near floor.", "Drive strongly through front mid-foot back up."],
        te: ["బెంచ్‌కు 2 అడుగుల ముందు నిలబడి వెనక కాలు బెంచ్‌పై పెట్టండి.", "వెనక మోకాలు నేలకు దగ్గరగా దిగి ముందు కాలితో పైకి లేవండి."],
        hi: ["बेंच से ~2 फीट आगे खड़े होकर पिछला पैर बेंच पर टिकाएँ।", "सीधा नीचे जाएँ और अगले पैर से ज़ोर लगाकर ऊपर उठें।"]
      },
      breath: { en: "Inhale down → exhale driving up.", te: "కిందకు పీల్చండి → పైకి వదలండి.", hi: "नीचे जाते हुए साँस लें → ऊपर उठते हुए छोड़ें।" },
      avoid: { en: ["Front knee caving inward."], te: ["ముందు మోకాలు లోపలికి వంగకూడదు."], hi: ["आगे वाला घुटना अंदर की ओर न झुके।"] }
    },
    bb_hip_thrust: {
      name: { en: "Hip Thrusts / Glute Bridges", te: "హిప్ థ్రస్ట్స్ / గ్లూట్ బ్రిడ్జ్", hi: "हिप थ्रस्ट / ग्लूट ब्रिज" },
      reps: "12–15", load: "25 kg", numericKg: true, vid: "eutQE64svRE", channel: "Ben Yanes", query: "barbell hip thrust form",
      muscles: { en: ["Glutes", "Hamstrings"], te: ["గ్లూట్స్", "హామ్‌స్ట్రింగ్స్"], hi: ["ग्लूट्स", "हैमस्ट्रिंग्स"] },
      steps: {
        en: ["Upper back against bench (or lie on floor for bodyweight bridge), feet planted for 90° knees at top.", "Tuck chin slightly, drive through heels and squeeze glutes hard at top."],
        te: ["వీపు పైభాగం బెంచ్‌కు ఆనించి మడమలతో నెడుతూ నడుమును పైకి ఎత్తి గ్లూట్స్ బిగించండి."],
        hi: ["ऊपरी पीठ बेंच से टिकाकर एड़ियों से पुश करें और ऊपर ग्लूट्स अच्छे से स्क्वीज़ करें।"]
      },
      breath: { en: "Exhale locking out hips at top.", te: "పైకి నెట్టేటప్పుడు గాలి వదలండి.", hi: "ऊपर हिप्स लॉक करते समय साँस छोड़ें।" },
      avoid: { en: ["Over-arching lower back at the top."], te: ["పైన నడుమును అతిగా పైకి వంచకండి."], hi: ["ऊपर कमर को ज़्यादा न मोड़ें।"] }
    },
    db_press: {
      name: { en: "Dumbbell Chest Press", te: "డంబెల్ చెస్ట్ ప్రెస్", hi: "डंबेल चेस्ट प्रेस" },
      reps: "10–12", load: "10 kg", numericKg: true, vid: "vcBig73ojpE", channel: "Jeff Nippard", query: "dumbbell bench press proper form",
      muscles: { en: ["Chest", "Shoulders", "Triceps"], te: ["ఛాతీ", "భుజాలు", "ట్రైసెప్స్"], hi: ["छाती", "कंधे", "ट्राइसेप्स"] },
      steps: {
        en: ["Lie on bench or floor, shoulder blades tucked back, elbows at ~45°.", "Lower dumbbells smoothly to chest level, then press up in a slight arc."],
        te: ["బెంచ్ లేదా నేలపై పడుకుని మోచేతులు ~45° ఉంచి డంబెల్స్ ఛాతీ వద్దకు దించి పైకి నెట్టండి."],
        hi: ["बेंच या मैट पर लेटकर कोहनियाँ ~45° रखकर डंबेल नीचे लाएँ और ऊपर प्रेस करें।"]
      },
      breath: { en: "Inhale lowering → exhale pressing up.", te: "కిందకు పీల్చండి → పైకి వదలండి.", hi: "नीचे लाते समय साँस लें → ऊपर प्रेस करते समय छोड़ें।" },
      avoid: { en: ["Banging dumbbells together or flaring elbows 90°."], te: ["డంబెల్స్ ఒకదానికొకటి కొట్టుకోకండి."], hi: ["डंबेल आपस में न टकराएँ और कोहनियाँ 90° न फैलाएँ।"] }
    },
    db_row: {
      name: { en: "Single-Arm Dumbbell Row", te: "సింగిల్-ఆర్మ్ డంబెల్ రో", hi: "सिंगल-आर्म डंबेल रो" },
      reps: "10–12 / side", load: "12.5 kg", numericKg: true, vid: "djKXLt7kv7Q", channel: "Jeff Nippard", query: "single arm dumbbell row form",
      muscles: { en: ["Lats", "Mid-Back", "Biceps"], te: ["ల్యాట్స్", "వీపు", "బైసెప్స్"], hi: ["लैट्स", "पीठ", "बाइसेप्स"] },
      steps: {
        en: ["Brace one hand on bench/chair with flat back.", "Let working arm stretch fully at bottom, then drive elbow back toward your hip pocket."],
        te: ["ఒక చెయ్యి బెంచ్‌పై ఆనించి, వీపు నిటారుగా ఉంచి మోచేతిని నడుము వైపు వెనక్కి లాగండి."],
        hi: ["एक हाथ बेंच पर टिकाकर पीठ सीधी रखें और कोहनी को हिप की ओर पीछे खींचें।"]
      },
      breath: { en: "Exhale pulling → inhale stretching down.", te: "లాగేటప్పుడు వదలండి → దించేటప్పుడు పీల్చండి.", hi: "खींचते समय साँस छोड़ें → नीचे ले जाते समय लें।" },
      avoid: { en: ["Twisting torso excessively or shrugging shoulder."], te: ["నడుమును అతిగా తిప్పకండి."], hi: ["धड़ ज़्यादा न घुमाएँ और कंधा न उचकाएँ।"] }
    },
    db_ohp: {
      name: { en: "Dumbbell Shoulder Press", te: "డంబెల్ షోల్డర్ ప్రెస్", hi: "डंबेल शोल्डर प्रेस" },
      reps: "10–12", load: "8 kg", numericKg: true, vid: "Raemd3qWgJc", channel: "Renaissance Periodization", query: "dumbbell shoulder press form",
      muscles: { en: ["Shoulders", "Triceps", "Core"], te: ["భుజాలు", "ట్రైసెప్స్", "కోర్"], hi: ["कंधे", "ट्राइसेप्स", "कोर"] },
      steps: {
        en: ["Hold dumbbells at ear height, elbows angled slightly forward (~30°).", "Brace core & glutes, press smoothly overhead without locking out violently."],
        te: ["డంబెల్స్ చెవుల వద్ద ఉంచి, కోర్ బిగించి నిటారుగా తలపైకి నెట్టండి."],
        hi: ["डंबेल कानों के स्तर पर रखकर कोर टाइट करें और सीधा ऊपर प्रेस करें।"]
      },
      breath: { en: "Exhale pressing up → inhale lowering.", te: "పైకి వదలండి → కిందకు పీల్చండి.", hi: "ऊपर प्रेस करते समय छोड़ें → नीचे लाते समय लें।" },
      avoid: { en: ["Arching lower back."], te: ["నడుము వెనక్కి వంచకండి."], hi: ["कमर को पीछे की ओर न मोड़ें।"] }
    },
    db_lat_raise: {
      name: { en: "Dumbbell Lateral Raises", te: "డంబెల్ ల్యాటరల్ రైజెస్", hi: "डंबेल लेटरल रेज़" },
      reps: "12–15", load: "5 kg", numericKg: true, vid: "NZsldrqqca8", channel: "Jeff Nippard / Jesse James West", query: "dumbbell lateral raise proper form",
      muscles: { en: ["Side Shoulders (Delts)"], te: ["సైడ్ షోల్డర్స్"], hi: ["साइड शोल्डर्स"] },
      steps: {
        en: ["Stand tall with slight forward lean; raise dumbbells out slightly forward of your sides to shoulder height.", "Lead with elbows, pause briefly, lower slowly over 2 seconds."],
        te: ["భుజాల ఎత్తు వరకు చేతులను పక్కకు ఎత్తి 2 సెకన్లు నెమ్మదిగా కిందకు దించండి."],
        hi: ["कंधों की ऊँचाई तक डंबेल साइड में उठाएँ और 2 सेकंड में धीरे-धीरे नीचे लाएँ।"]
      },
      breath: { en: "Exhale raising → inhale lowering.", te: "పైకి ఎత్తేటప్పుడు వదలండి.", hi: "उठाते समय साँस छोड़ें।" },
      avoid: { en: ["Shrugging traps or swinging heavy weight."], te: ["బరువు ఎక్కువ వేసి ఊపుతూ ఎత్తకండి."], hi: ["ज़्यादा भारी वज़न लेकर झटके न मारें।"] }
    },
    goblet_squat: {
      name: { en: "Dumbbell Goblet Squats", te: "డంబెల్ గోబ్లెట్ స్క్వాట్స్", hi: "डंबेल गॉबलेट स्क्वाट्स" },
      reps: "12–15", load: "12.5 kg", numericKg: true, vid: "spH48D1Nw9I", channel: "MuscleWiki", query: "goblet squat proper form",
      muscles: { en: ["Quads", "Glutes", "Core"], te: ["తొడలు", "గ్లూట్స్", "కోర్"], hi: ["क्वाड्स", "ग्लूट्स", "कोर"] },
      steps: {
        en: ["Cup one heavy dumbbell vertically against your chest, elbows tucked.", "Squat deep between hips with heels flat and torso upright, then drive up."],
        te: ["డంబెల్‌ను ఛాతీకి దగ్గరగా పట్టుకుని మడమలు లేవకుండా లోతుగా కూర్చుని పైకి లేవండి."],
        hi: ["डंबेल को छाती के पास पकड़कर एड़ियाँ टिकाए रखें, गहरा बैठें और ऊपर उठें।"]
      },
      breath: { en: "Inhale lowering → exhale driving up.", te: "కిందకు పీల్చండి → పైకి వదలండి.", hi: "नीचे जाते समय लें → ऊपर आते समय छोड़ें।" },
      avoid: { en: ["Letting elbows flare or heels lift."], te: ["మడమలు పైకి లేవకూడదు."], hi: ["एड़ियाँ ज़मीन से न उठाएँ।"] }
    },
    db_rdl: {
      name: { en: "Dumbbell Romanian Deadlifts", te: "డంబెల్ రొమేనియన్ డెడ్‌లిఫ్ట్స్", hi: "डंबेल रोमानियन डेडलिफ्ट" },
      reps: "10–12", load: "12.5 kg", numericKg: true, vid: "gW-7wKSAhEY", channel: "Live Lean TV", query: "dumbbell romanian deadlift form",
      muscles: { en: ["Hamstrings", "Glutes"], te: ["హామ్‌స్ట్రింగ్స్", "గ్లూట్స్"], hi: ["हैमस्ट्रिंग्स", "ग्लूट्स"] },
      steps: {
        en: ["Keep dumbbells grazing front of thighs, soft knee bend, flat back.", "Push hips straight back till strong hamstring stretch, then squeeze glutes to stand."],
        te: ["డంబెల్స్ తొడలకు దగ్గరగా ఉంచి వీపు నిటారుగా నడుమును వెనక్కి నెట్టి మళ్లీ పైకి లేవండి."],
        hi: ["डंबेल जांघों के पास रखकर हिप्स पीछे धकेलें, हैमस्ट्रिंग स्ट्रेच होने पर सीधे खड़े हों।"]
      },
      breath: { en: "Inhale down → exhale driving hips forward.", te: "కిందకు పీల్చండి → పైకి వదలండి.", hi: "नीचे लें → ऊपर खड़े होते समय छोड़ें।" },
      avoid: { en: ["Rounding lower back."], te: ["నడుము వంచకండి."], hi: ["कमर गोल न करें।"] }
    },
    lunges: {
      name: { en: "Walking / Reverse Lunges", te: "లంజెస్ (Lunges)", hi: "वॉकिंग / रिवर्स लंजेस" },
      reps: "10 / leg", load: "BW", vid: "DlhojghkaQ0", channel: "CrossFit", query: "walking lunges proper form",
      muscles: { en: ["Quads", "Glutes", "Core"], te: ["తొడలు", "గ్లూట్స్", "కోర్"], hi: ["क्वाड्स", "ग्लूट्स", "कोर"] },
      steps: {
        en: ["Step smoothly forward or backward with tall torso.", "Drop back knee gently toward floor keeping front shin steady, then drive up."],
        te: ["నిటారుగా ఉండి ఒక అడుగు వేసి వెనక మోకాలు నేలకు దగ్గరగా దిగి పైకి లేవండి."],
        hi: ["सीधे रहकर कदम बढ़ाएँ, पिछला घुटना नीचे लाएँ और अगले पैर से ऊपर उठें।"]
      },
      breath: { en: "Inhale stepping down → exhale standing up.", te: "కిందకు పీల్చండి → పైకి వదలండి.", hi: "नीचे जाते हुए लें → ऊपर आते हुए छोड़ें।" },
      avoid: { en: ["Slamming back knee into the floor."], te: ["వెనక మోకాలిని నేలకు గట్టిగా కొట్టకండి."], hi: ["पिछले घुटने को ज़मीन पर न पटकें।"] }
    },
    pushups: {
      name: { en: "Push-Ups (Standard or Incline)", te: "పుష్-అప్స్", hi: "पुश-अप्स (स्टैंडर्ड या इंक्लाइन)" },
      reps: "10–15", load: "BW", vid: "vh72hbUqqfs", channel: "ScottHermanFitness", query: "push up proper form",
      muscles: { en: ["Chest", "Triceps", "Core"], te: ["ఛాతీ", "ట్రైసెప్స్", "కోర్"], hi: ["छाती", "ट्राइसेप्स", "कोर"] },
      steps: {
        en: ["Hands slightly wider than shoulders, rigid plank body from head to heels.", "Lower chest to floor with elbows angled ~45° back (use bench/wall incline if needed), press up."],
        te: ["శరీరం నిటారుగా ప్లాంక్ లాగా ఉంచి, మోచేతులు ~45° వెనక్కి వంచి ఛాతీ కిందకు దించి పైకి లేవండి."],
        hi: ["शरीर को प्लैंक की तरह सीधा रखें, कोहनियाँ ~45° मोड़कर छाती नीचे लाएँ और पुश करें।"]
      },
      breath: { en: "Inhale down → exhale pushing up.", te: "కిందకు పీల్చండి → పైకి వదలండి.", hi: "नीचे लें → ऊपर पुश करते समय छोड़ें।" },
      avoid: { en: ["Hips sagging or flaring elbows to 90°."], te: ["నడుము కిందకు జారనివ్వకండి."], hi: ["हिप्स नीचे न लटकने दें।"] }
    },
    bw_squat: {
      name: { en: "Bodyweight Squats (Tempo)", te: "బాడీవెయిట్ స్క్వాట్స్", hi: "बॉडीवेट स्क्वाट्स" },
      reps: "15–20", load: "BW", vid: "yzL1543i1-o", channel: "E3 Rehab", query: "bodyweight squat proper form",
      muscles: { en: ["Quads", "Glutes", "Mobility"], te: ["తొడలు", "గ్లూట్స్"], hi: ["क्वाड्स", "ग्लूट्स"] },
      steps: {
        en: ["Feet shoulder-width, arms out for balance; lower over 3 slow seconds to parallel.", "Keep heels down, drive up strongly and squeeze glutes."],
        te: ["3 సెకన్లు నెమ్మదిగా కిందకు కూర్చుని, మడమలు నేలపై ఉంచి బలంగా పైకి లేవండి."],
        hi: ["3 सेकंड में धीरे-धीरे नीचे बैठें, एड़ियाँ टिकाए रखें और ऊपर उठें।"]
      },
      breath: { en: "Inhale down → exhale up.", te: "కిందకు పీల్చండి → పైకి వదలండి.", hi: "नीचे लें → ऊपर छोड़ें।" },
      avoid: { en: ["Rushing reps or knees collapsing inward."], te: ["మోకాళ్లు లోపలికి వంగకూడదు."], hi: ["जल्दबाज़ी न करें और घुटने अंदर न झुकें।"] }
    },
    lat_pulldown: {
      name: { en: "Lat Pulldown", te: "ల్యాట్ పుల్‌డౌన్", hi: "लैट पुलडाउन" },
      reps: "10–12", load: "40 kg", numericKg: true, vid: "hnSqbBk15tw", channel: "Jeff Nippard", query: "lat pulldown proper form",
      muscles: { en: ["Lats", "Upper Back", "Biceps"], te: ["ల్యాట్స్", "వీపు", "బైసెప్స్"], hi: ["लैट्स", "पीठ", "बाइसेप्स"] },
      steps: {
        en: ["Grip slightly wider than shoulders, chest up with slight lean back.", "Pull elbows smoothly down toward your ribs until bar reaches upper chest, control the stretch up."],
        te: ["భుజాల కంటే కొంచెం వెడల్పుగా పట్టుకుని మోచేతులను పక్కటెముకల వైపు కిందకు లాగండి."],
        hi: ["छाती ऊँची रखकर कोहनियों को पसलियों की ओर नीचे खींचें और धीरे ऊपर छोड़ें।"]
      },
      breath: { en: "Exhale pulling down → inhale extending up.", te: "కిందకు లాగేటప్పుడు వదలండి.", hi: "नीचे खींचते समय छोड़ें → ऊपर जाते समय लें।" },
      avoid: { en: ["Swinging whole body backward to yank the bar."], te: ["శరీరాన్ని వెనక్కి విసిరేయకండి."], hi: ["पूरा शरीर पीछे झुलाकर झटके से न खींचें।"] }
    },
    cable_row: {
      name: { en: "Seated Cable Row", te: "సీటెడ్ కేబుల్ రో", hi: "सीटेड केबल रो" },
      reps: "10–12", load: "40 kg", numericKg: true, vid: "7o2oolbmzeI", channel: "ScottHermanFitness", query: "seated cable row proper form",
      muscles: { en: ["Mid-Back", "Lats", "Rear Delts"], te: ["వీపు", "ల్యాట్స్"], hi: ["मिड-बैक", "लैट्स"] },
      steps: {
        en: ["Sit tall with slight knee bend and proud chest.", "Pull handle to lower ribs squeezing shoulder blades together; control forward stretch."],
        te: ["నిటారుగా కూర్చుని హ్యాండిల్‌ను పక్కటెముకల వైపు లాగి వీపు కండరాలను బిగించండి."],
        hi: ["सीधे बैठकर हैंडल को निचली पसलियों तक खींचें और कंधे के ब्लेड स्क्वीज़ करें।"]
      },
      breath: { en: "Exhale pulling → inhale releasing.", te: "లాగేటప్పుడు వదలండి.", hi: "खींचते समय छोड़ें → छोड़ते समय लें।" },
      avoid: { en: ["Rounding lower back or swinging torso."], te: ["వీపు వంచకండి."], hi: ["पीठ गोल न करें।"] }
    },
    leg_press: {
      name: { en: "Leg Press", te: "లెగ్ ప్రెస్", hi: "लेग प्रेस" },
      reps: "10–12", load: "80 kg", numericKg: true, vid: "nDh_BlnLCGc", channel: "Jeff Nippard", query: "leg press proper form",
      muscles: { en: ["Quads", "Glutes"], te: ["తొడలు", "గ్లూట్స్"], hi: ["क्वाड्स", "ग्लूट्स"] },
      steps: {
        en: ["Keep hips and lower back glued flat to the pad throughout.", "Lower sled deeply under control until knees near chest without butt lifting, then press evenly."],
        te: ["వీపు, నడుము సీటుకు గట్టిగా ఆనించి నెమ్మదిగా దించి బలంగా నెట్టండి."],
        hi: ["पीठ और हिप्स सीट से चिपकाए रखें, कंट्रोल से नीचे लाएँ और ऊपर प्रेस करें।"]
      },
      breath: { en: "Inhale lowering → exhale pressing.", te: "దించేటప్పుడు పీల్చండి → నెట్టేటప్పుడు వదలండి.", hi: "नीचे लाते समय लें → प्रेस करते समय छोड़ें।" },
      avoid: { en: ["Locking knees violently or lifting lower back off pad."], te: ["మోకాళ్లను పూర్తిగా లాక్ చేయకండి."], hi: ["घुटने झटके से लॉक न करें और हिप्स न उठाएँ।"] }
    },
    tricep_pushdown: {
      name: { en: "Cable Tricep Rope Pushdown", te: "కేబుల్ ట్రైసెప్ పుష్‌డౌన్", hi: "केबल ट्राइसेप रोप पुशडाउन" },
      reps: "12–15", load: "20 kg", numericKg: true, vid: "6Fzep104f0s", channel: "Renaissance Periodization", query: "tricep rope pushdown form",
      muscles: { en: ["Triceps"], te: ["ట్రైసెప్స్"], hi: ["ट्राइसेप्स"] },
      steps: {
        en: ["Pin elbows firmly to your sides with slight forward torso lean.", "Push rope down and slightly apart at bottom to fully lock out triceps; return slowly."],
        te: ["మోచేతులను పక్కటెముకలకు స్థిరంగా ఉంచి తాడును కిందకు నెట్టండి."],
        hi: ["कोहनियों को साइड में लॉक रखकर रस्सी नीचे पुश करें और धीरे ऊपर लाएँ।"]
      },
      breath: { en: "Exhale pushing down → inhale returning.", te: "కిందకు నెట్టేటప్పుడు వదలండి.", hi: "नीचे पुश करते समय छोड़ें।" },
      avoid: { en: ["Letting elbows drift forward and using shoulders."], te: ["మోచేతులను ముందుకు జరపకండి."], hi: ["कोहनियों को आगे-पीछे न हिलाएँ।"] }
    },
    plank: {
      name: { en: "Forearm Plank", te: "ఫోర్‌ఆర్మ్ ప్లాంక్", hi: "फोरआर्म प्लैंक" },
      reps: "45–60s", load: "BW", timerSec: 60, timerLabel: "60s", vid: "A2b2EmIg0dA", channel: "E3 Rehab", query: "forearm plank proper form",
      muscles: { en: ["Deep Core", "Abs", "Glutes"], te: ["కోర్", "యాబ్స్", "గ్లూట్స్"], hi: ["कोर", "एब्स", "ग्लूट्स"] },
      steps: {
        en: ["Elbows directly under shoulders, glutes & abs braced into a straight line.", "Breathe steadily — stop if hips begin to sag."],
        te: ["భుజాల కింద మోచేతులు పెట్టి తల నుండి మడమల వరకు నిటారుగా ఉంచండి."],
        hi: ["कंधों के ठीक नीचे कोहनियाँ रखकर सिर से एड़ी तक सीधी रेखा बनाएँ।"]
      },
      breath: { en: "Steady breathing — never hold your breath.", te: "శ్వాస ఆపకుండా నెమ్మదిగా పీల్చి వదలండి.", hi: "साँस रोकें नहीं — लगातार सामान्य साँस लें।" },
      avoid: { en: ["Sagging lower back or piking hips high."], te: ["నడుము కిందకు జారనివ్వకండి."], hi: ["कमर नीचे न झुकने दें।"] }
    },
    dead_bug: {
      name: { en: "Dead Bugs + Plank Core", te: "డెడ్ బగ్స్ + ప్లాంక్ కోర్", hi: "डेड बग्स + प्लैंक कोर" },
      reps: "12 / side", load: "BW", timerSec: 45, timerLabel: "45s", vid: "lqnuY3wiBzA", channel: "Colossus Fitness", query: "dead bug exercise proper form",
      muscles: { en: ["Deep Core", "Abs"], te: ["డీప్ కోర్", "యాబ్స్"], hi: ["डीप कोर", "एब्स"] },
      steps: {
        en: ["Lie on back, arms up, knees at 90°, press lower back FLAT into floor.", "Slowly extend opposite arm & leg without letting back arch; alternate."],
        te: ["నడుమును నేలకు గట్టిగా ఆనించి వ్యతిరేక చెయ్యి & కాలు నెమ్మదిగా చాపి వెనక్కి రండి."],
        hi: ["कमर को फर्श से चिपकाकर विपरीत हाथ और पैर धीरे-धीरे फैलाएँ।"]
      },
      breath: { en: "Exhale extending → inhale returning.", te: "చాపేటప్పుడు వదలండి → వెనక్కి పీల్చండి.", hi: "फैलाते समय छोड़ें → वापस आते समय लें।" },
      avoid: { en: ["Letting lower back lift off the floor."], te: ["నడుము కింద గ్యాప్ రానివ్వకండి."], hi: ["कमर के नीचे गैप न बनने दें।"] }
    },
    incline_walk: {
      name: { en: "Incline Treadmill / Brisk Walk", te: "ఇంక్లైన్ ట్రెడ్‌మిల్ / వేగవంతమైన నడక", hi: "इंक्लाइन ट्रेडमिल / तेज़ वॉक" },
      reps: "30 min", load: "8–12% · 5 km/h", timerSec: 1800, timerLabel: "30m", vid: "Ii71nAaRc_8", channel: "Vivian Ngo", query: "incline treadmill walking form",
      muscles: { en: ["Glutes", "Calves", "Fat-Burn"], te: ["గ్లూట్స్", "పిక్కలు", "ఫ్యాట్-బర్న్"], hi: ["ग्लूट्स", "काव्स", "फैट-बर्न"] },
      steps: {
        en: ["Walk tall with hands OFF the handrails (holding cuts burn up to 30%).", "Use steady Zone-2 pace where you can speak short sentences."],
        te: ["హ్యాండిల్స్ పట్టుకోకుండా నిటారుగా స్థిరమైన వేగంతో నడవండి."],
        hi: ["हैंडरेल पकड़े बिना सीधे तनकर स्थिर ज़ोन-2 गति में चलें।"]
      },
      breath: { en: "Rhythmic steady breathing.", te: "స్థిరంగా శ్వాస తీసుకోండి.", hi: "लयबद्ध और स्थिर साँस लें।" },
      avoid: { en: ["Holding handrails or hunching forward."], te: ["హ్యాండిల్స్ పట్టుకోవద్దు."], hi: ["हैंडरेल न पकड़ें और आगे न झुकें।"] }
    },
    finisher_walk: {
      name: { en: "Cardio Finisher Walk (6–8% incline)", te: "కార్డియో ఫినిషర్ వాక్ (6–8%)", hi: "कार्डियो फिनिशर वॉक (6–8%)" },
      reps: "15 min", load: "4.8 km/h", timerSec: 900, timerLabel: "15m", vid: "Ii71nAaRc_8", channel: "Vivian Ngo", query: "incline treadmill walking form",
      muscles: { en: ["Heart", "Fat-Burn", "Recovery"], te: ["గుండె", "ఫ్యాట్-బర్న్"], hi: ["हार्ट", "फैट-बर्न"] },
      steps: {
        en: ["Post-lift 15-min brisk incline or outdoor walk; hands off handrails."],
        te: ["వర్కౌట్ తర్వాత 15 నిమిషాలు హ్యాండిల్స్ పట్టుకోకుండా నడవండి."],
        hi: ["लिफ्टिंग के बाद 15 मिनट बिना हैंडरेल पकड़े तेज़ वॉक करें।"]
      },
      breath: { en: "Steady conversational pace.", te: "నెమ్మదిగా, స్థిరంగా శ్వాస తీసుకోండి.", hi: "सामान्य बातचीत योग्य गति रखें।" },
      avoid: { en: ["Leaning on console."], te: ["కన్సోల్‌పై ఆనుకోవద్దు."], hi: ["कंसोल पर झुककर न चलें।"] }
    },
    mobility: {
      name: { en: "Hip, Hamstring & Shoulder Mobility", te: "హిప్, హామ్‌స్ట్రింగ్ & షోల్డర్ మొబిలిటీ", hi: "हिप, हैमस्ट्रिंग और शोल्डर मोबिलिटी" },
      reps: "10 min", load: "BW", timerSec: 600, timerLabel: "10m", vid: "nMbJf3OAGxs", channel: "Yoga with Joelle", query: "10 min hip hamstring shoulder mobility",
      muscles: { en: ["Hips", "Hamstrings", "Shoulders"], te: ["తుంటి", "హామ్‌స్ట్రింగ్స్", "భుజాలు"], hi: ["हिप्स", "हैमस्ट्रिंग्स", "कंधे"] },
      steps: {
        en: ["Follow the 10-min guided stretch flow gently to mild tension — never sharp pain."],
        te: ["10 నిమిషాల వీడియో ఫాలో అవుతూ సున్నితంగా స్ట్రెచ్ చేయండి."],
        hi: ["10 मिनट का स्ट्रेच फ्लो आराम से करें — तेज़ दर्द तक न खींचें।"]
      },
      breath: { en: "Slow 4s inhale, 6s exhale to relax tight muscles.", te: "4 సెకన్లు పీల్చి 6 సెకన్లు నెమ్మదిగా వదలండి.", hi: "4 सेकंड साँस लें और 6 सेकंड धीरे छोड़ें।" },
      avoid: { en: ["Bouncing in stretches or holding breath."], te: ["కుదుపులు ఇవ్వకండి, శ్వాస ఆపకండి."], hi: ["झटके न दें और साँस न रोकें।"] }
    }
  };

  const WARMUPS = {
    upper: {
      en: ["Arm circles forward & back — 30s each", "Shoulder rolls + wall slides — 12 reps", "Easy push-ups (incline/bench) — 10 reps", "1 light warm-up set of your first lift — 12 reps"],
      te: ["చేతులు గుండ్రంగా తిప్పడం — 30s", "భుజాల స్ట్రెచ్ + వాల్ స్లైడ్స్ — 12 సార్లు", "సులభమైన పుష్-అప్స్ — 10 సార్లు", "మొదటి వ్యాయామానికి తేలికపాటి వార్మప్ సెట్ — 12"],
      hi: ["आर्म सर्कल्स आगे और पीछे — 30 सेकंड", "शोल्डर रोल्स + वॉल स्लाइड्स — 12 रेप्स", "हल्के इंक्लाइन पुश-अप्स — 10 रेप्स", "पहले लिफ्ट का 1 हल्का वार्म-अप सेट — 12 रेप्स"]
    },
    lower: {
      en: ["Brisk walk / marching — 2 min", "Leg swings front-back & side-side — 10/leg", "Slow bodyweight squats — 12 reps", "Bodyweight hip hinges + glute bridges — 10 each"],
      te: ["సాధారణ నడక — 2 నిమిషాలు", "కాళ్లు ముందుకు-వెనక్కి ఊపడం — 10/కాలు", "నెమ్మదిగా బాడీవెయిట్ స్క్వాట్స్ — 12", "హిప్ హింజ్ + గ్లూట్ బ్రిడ్జ్ — 10"],
      hi: ["हल्की वॉक — 2 मिनट", "लेग स्विंग्स — 10 प्रति पैर", "धीमे बॉडीवेट स्क्वाट्स — 12 रेप्स", "हिप हिंज + ग्लूट ब्रिज — 10 रेप्स"]
    }
  };

  const TIPS = {
    en: [
      "Measure cooking oil with a spoon (2–3 tsp/day on fat loss) — hidden oil adds 120 kcal per tablespoon.",
      "Weigh grains & dals dry: 50 g dry dal = 1 cooked cup (~155 kcal, 10 g protein); 50 g dry rice = ~150 g cooked.",
      "Consistency beats perfection: hitting within ±100 kcal and your protein target 6 days/week drives reliable results.",
      "Finish caffeine 7–8 hours before bedtime so deep sleep keeps hunger hormones and recovery strong."
    ],
    te: [
      "వంట నూనెను స్పూన్‌తో కొలవండి (ఫ్యాట్ లాస్‌కు రోజుకు 2–3 టీస్పూన్లు) — 1 పెద్ద స్పూన్ నూనెలో 120 kcal ఉంటాయి.",
      "ధాన్యాలు & పప్పులు పొడిగా కొలవండి: 50 g పొడి పప్పు = 1 వండిన కప్పు (~155 kcal); 50 g బియ్యం = ~150 g అన్నం.",
      "రోజూ పర్ఫెక్ట్ కాకపోయినా వారానికి 6 రోజులు ప్రోటీన్ & కేలరీ లక్ష్యానికి దగ్గరగా ఉండటం గొప్ప ఫలితాలను ఇస్తుంది.",
      "నిద్రకు 7–8 గంటల ముందే టీ/కాఫీ ఆపితే మంచి నిద్ర & వేగవంతమైన రికవరీ లభిస్తుంది."
    ],
    hi: [
      "कुकिंग ऑयल चम्मच से नापें (फैट लॉस में दिन में 2–3 छोटे चम्मच) — 1 बड़ा चम्मच तेल ~120 kcal जोड़ता है।",
      "दाल और चावल सूखे नापें: 50 g सूखी दाल = 1 पका कप (~155 kcal, 10 g प्रोटीन); 50 g सूखे चावल = ~150 g पके।",
      "निरंतरता सबसे ज़रूरी है: सप्ताह में 6 दिन प्रोटीन और ±100 kcal के भीतर रहने से पक्का परिणाम मिलता है।",
      "सोने से 7–8 घंटे पहले कैफीन बंद कर दें ताकि गहरी नींद और रिकवरी बेहतर हो।"
    ]
  };

  const PRESETS = [
    {
      id: "everyday_fat_loss",
      title: { en: "Everyday Fat Loss", te: "రోజువారీ ఫ్యాట్ లాస్", hi: "एवरीडे फैट लॉस" },
      desc: { en: "7:00 AM–11:00 PM · Indian + Global · Dumbbells & Walk", te: "7:00 AM–11:00 PM · ఇండియన్ + గ్లోబల్ · డంబెల్స్ & నడక", hi: "7:00 AM–11:00 PM · इंडियन + ग्लोबल · डंबेल और वॉक" },
      profile: {
        name: "", gender: "male", age: 30, heightCm: 174, weightKg: 78, targetKg: 70,
        goal: "fat_loss", activity: "light", customKcal: 0,
        wakeHour: 7.0, sleepHour: 23.0, workoutHour: 18.0, drink: "coffee",
        diet: "nonveg", cuisines: ["south_indian", "north_indian", "global"],
        proteins: ["chicken", "fish", "egg", "paneer", "curd", "whey", "oats"],
        vegDays: [], noChickenFishOverlap: true, exclusions: [],
        equipment: "dumbbells", hasTreadmill: true, workoutDays: 5, experience: "beginner"
      }
    },
    {
      id: "veg_recomp",
      title: { en: "100% Veg Tone & Recomp", te: "100% వెజ్ టోన్ & రీకాంప్", hi: "100% शाकाहारी टोन और रीकॉम्प" },
      desc: { en: "7:00 AM–11:00 PM · Paneer, Soya & Dal · Home Bodyweight", te: "7:00 AM–11:00 PM · పనీర్, సోయా & పప్పు · హోమ్ వర్కౌట్", hi: "7:00 AM–11:00 PM · पनीर, सोया और दाल · होम वर्कआउट" },
      profile: {
        name: "", gender: "female", age: 28, heightCm: 163, weightKg: 64, targetKg: 59,
        goal: "recomp", activity: "moderate", customKcal: 0,
        wakeHour: 7.0, sleepHour: 23.0, workoutHour: 17.5, drink: "milk_tea",
        diet: "veg", cuisines: ["south_indian", "north_indian", "global"],
        proteins: ["paneer", "soya", "tofu", "dal", "curd", "oats", "whey"],
        vegDays: [0,1,2,3,4,5,6], noChickenFishOverlap: true, exclusions: [],
        equipment: "bodyweight", hasTreadmill: false, workoutDays: 4, experience: "beginner"
      }
    },
    {
      id: "gym_bulk",
      title: { en: "Gym Lean Muscle Bulk", te: "జిమ్ లీన్ మజిల్ బల్క్", hi: "जिम लीन मसल बल्क" },
      desc: { en: "7:00 AM–11:00 PM · +12% Surplus · Full Gym (5d/wk)", te: "7:00 AM–11:00 PM · +12% సర్ప్లస్ · ఫుల్ జిమ్ (5 రోజులు)", hi: "7:00 AM–11:00 PM · +12% सरप्लस · फुल जिम (5 दिन)" },
      profile: {
        name: "", gender: "male", age: 25, heightCm: 178, weightKg: 70, targetKg: 77,
        goal: "bulk", activity: "moderate", customKcal: 0,
        wakeHour: 7.0, sleepHour: 23.0, workoutHour: 18.0, drink: "coffee",
        diet: "nonveg", cuisines: ["global", "north_indian", "south_indian"],
        proteins: ["chicken", "fish", "egg", "paneer", "curd", "whey", "oats"],
        vegDays: [], noChickenFishOverlap: true, exclusions: [],
        equipment: "gym", hasTreadmill: false, workoutDays: 5, experience: "intermediate"
      }
    },
    {
      id: "quick_global_home",
      title: { en: "Busy Desk Fat Loss", te: "బిజీ డెస్క్ ఫ్యాట్ లాస్", hi: "बिज़ी डेस्क फैट लॉस" },
      desc: { en: "7:30 AM–11:30 PM · Quick Oats, Bowls & Wraps · No Equipment", te: "7:30 AM–11:30 PM · త్వరగా చేసే ఓట్స్, బౌల్స్ & రాప్స్ · హోమ్", hi: "7:30 AM–11:30 PM · झटपट ओट्स, बाउल्स और रैप्स · बिना उपकरण" },
      profile: {
        name: "", gender: "male", age: 32, heightCm: 175, weightKg: 82, targetKg: 74,
        goal: "fat_loss", activity: "sedentary", customKcal: 0,
        wakeHour: 7.5, sleepHour: 23.5, workoutHour: 18.5, drink: "coffee",
        diet: "nonveg", cuisines: ["global", "north_indian"],
        proteins: ["chicken", "egg", "curd", "whey", "oats"],
        vegDays: [], noChickenFishOverlap: true, exclusions: [],
        equipment: "bodyweight", hasTreadmill: false, workoutDays: 4, experience: "beginner"
      }
    }
  ];

  return { GROCERY_ITEMS, MEALS, EXERCISES, WARMUPS, TIPS, PRESETS };
})();
