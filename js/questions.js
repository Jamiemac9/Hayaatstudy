/* HayaatStudy — question bank.
 * Written for Year 6 (KS2 SATs) at age 10–11.
 * Maths questions are generated fresh each time. Reading and Grammar,
 * Punctuation & Spelling (GPS) are fixed banks you can extend.
 *
 * Question types:
 *   mc   multiple choice (options, answer = index)
 *   num  typed number (answer)
 *   text typed word (accept = exact answers, keywords = any of these inside the answer)
 *   open written answer, sent to a grown-up to mark (guide = model answer)
 */
(function () {
  'use strict';

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  // Builders
  const num = (prompt, answer, tip) => ({ type: 'num', prompt, answer, tip });
  const mc = (prompt, correct, wrongs, tip) => {
    const c = String(correct);
    const w = shuffle([...new Set(wrongs.map(String))].filter((x) => x !== c)).slice(0, 3);
    const options = shuffle([c, ...w]);
    return { type: 'mc', prompt, options, answer: options.indexOf(c), tip };
  };
  const text = (prompt, accept, tip, keywords = []) => ({ type: 'text', prompt, accept, keywords, tip, shown: accept[0] });
  const open = (prompt, guide, tip) => ({ type: 'open', prompt, guide, tip });
  const withContext = (q, context) => ({ ...q, context });
  // Plausible wrong numbers close to the right answer
  const near = (c, extra = []) => {
    const s = new Set([c + 1, c - 1, c + 2, c - 2, c * 2, Math.round(c / 2), ...extra]);
    return [...s].filter((x) => x !== c && x >= 0);
  };

  /* ---------------- MATHS ---------------- */
  const MATHS = [
    {
      id: 'm-times', title: 'Times tables', emoji: '✖️', blurb: 'Up to 12 × 12, quick and sure', lessons: 3, perLesson: 8,
      gen() {
        const a = rnd(2, 12), b = rnd(2, 12);
        return Math.random() < 0.6
          ? num(`${a} × ${b} = ?`, a * b, `${a} groups of ${b} make ${a * b}.`)
          : num(`${a * b} ÷ ${a} = ?`, b, `Ask yourself: ${a} × what makes ${a * b}?`);
      },
    },
    {
      id: 'm-column', title: 'Column maths', emoji: '➕', blurb: 'Big additions and subtractions', lessons: 3, perLesson: 6,
      gen() {
        if (Math.random() < 0.5) {
          const a = rnd(1200, 8999), b = rnd(300, 999);
          return num(`${a} + ${b} = ?`, a + b, 'Line up the place values, then carry the tens and hundreds.');
        }
        const a = rnd(2000, 9999), b = rnd(400, a - 200);
        return num(`${a} − ${b} = ?`, a - b, 'Subtract column by column, exchanging (borrowing) when you need to.');
      },
    },
    {
      id: 'm-muldiv', title: 'Multiply & divide', emoji: '✖️', blurb: 'Bigger numbers, and remainders', lessons: 3, perLesson: 6,
      gen() {
        if (Math.random() < 0.5) {
          const a = rnd(12, 99), b = rnd(3, 9);
          return num(`${a} × ${b} = ?`, a * b, `Work in parts: ${Math.floor(a / 10) * 10} × ${b}, plus ${a % 10} × ${b}.`);
        }
        const d = rnd(3, 9), q = rnd(6, 40), r = rnd(1, d - 1);
        return num(`${d * q + r} ÷ ${d} = ${q} remainder ?`, r, `${d} × ${q} = ${d * q}. What is left over?`);
      },
    },
    {
      id: 'm-fractions', title: 'Fractions', emoji: '🍕', blurb: 'Fractions of amounts, and equivalent fractions', lessons: 3, perLesson: 6,
      gen() {
        if (Math.random() < 0.5) {
          const d = rnd(2, 10), n = rnd(1, d - 1), k = rnd(2, 10);
          return num(`What is ${n}/${d} of ${d * k}?`, n * k, `Split ${d * k} into ${d} equal parts of ${k}. Take ${n} of them: ${n * k}.`);
        }
        const d = rnd(2, 6), n = rnd(1, d - 1), k = rnd(2, 5);
        return num(`${n}/${d} = ?/${d * k}`, n * k, `Multiply the top and the bottom by ${k}.`);
      },
    },
    {
      id: 'm-decimals', title: 'Decimals & percentages', emoji: '💯', blurb: 'Percentages, and adding decimals', lessons: 3, perLesson: 6,
      gen() {
        if (Math.random() < 0.5) {
          const p = pick([10, 20, 25, 50, 75]), n = 20 * rnd(1, 20);
          return num(`${p}% of ${n} = ?`, (n * p) / 100, `10% is one tenth. Work out ${p}% of ${n} step by step.`);
        }
        const a = rnd(10, 990) / 10, b = rnd(10, 990) / 100;
        return num(`${a.toFixed(1)} + ${b.toFixed(2)} = ?`, +(a + b).toFixed(2), 'Line up the decimal points before you add.');
      },
    },
    {
      id: 'm-bidmas', title: 'Order of operations', emoji: '🧮', blurb: 'BIDMAS: multiply and divide first', lessons: 2, perLesson: 6,
      gen() {
        if (Math.random() < 0.5) {
          const a = rnd(2, 9), b = rnd(2, 9), c = rnd(2, 9), ans = a + b * c;
          return mc(`${a} + ${b} × ${c} = ?`, ans, near(ans, [(a + b) * c, a * b + c]), 'Multiplication comes before addition (BIDMAS). Do the × first.');
        }
        const a = rnd(20, 60), b = rnd(2, 6), c = rnd(2, 6), ans = a - b * c;
        return mc(`${a} − ${b} × ${c} = ?`, ans, near(ans, [(a - b) * c, a - b - c]), 'Do the × first, then take away.');
      },
    },
    {
      id: 'm-words', title: 'Word problems', emoji: '🧩', blurb: 'Read carefully, then choose the maths', lessons: 1, perLesson: 6,
      bank: [
        num('Ravi buys 6 packs of pencils. Each pack has 12 pencils. He shares them equally between 8 friends. How many pencils does each friend get?', 9, '6 × 12 = 72 pencils. 72 ÷ 8 = 9.'),
        num('A train leaves at 09:35 and the journey takes 2 hours 50 minutes. What time does it arrive? Give four digits, for example 1305.', 1225, 'Add 2 hours to get 11:35. Add 50 minutes to get 12:25. Write it as 1225.'),
        num('A shop sells apples at 3 for £1.20. How much do 9 apples cost? Give the answer in pounds, for example 3.60.', 3.6, '9 apples is three lots of 3. 3 × £1.20 = £3.60.'),
        num('The perimeter of a square is 36 cm. How long is one side, in cm?', 9, '36 ÷ 4 sides = 9 cm.'),
        num('Mia had £20. She spent three quarters of it on a book. How many pounds does she have left?', 5, 'One quarter of £20 is £5, so she spent £15 and has £5 left.'),
        num('A recipe needs 250 g of flour for 4 people. How many grams are needed for 10 people?', 625, 'For 1 person: 250 ÷ 4 = 62.5 g. For 10 people: 62.5 × 10 = 625 g.'),
        num('A bus holds 45 passengers. Three buses are full and 17 passengers are left at the stop. How many passengers are there altogether?', 152, '3 × 45 = 135. Then 135 + 17 = 152.'),
        num('Jun has 84 stickers. He gives away a quarter of them. How many stickers does he have left?', 63, 'A quarter of 84 is 21. 84 − 21 = 63.'),
        num('A film starts at 14:20 and lasts 1 hour 45 minutes. At what time does it finish? Give four digits, for example 1305.', 1605, '14:20 + 1 hour is 15:20. Add 45 minutes to get 16:05. Write it as 1605.'),
        num('A tin of paint covers 6 square metres. How many tins are needed to cover 48 square metres?', 8, '48 ÷ 6 = 8 tins.'),
      ],
    },
    {
      id: 'm-shape', title: 'Shape & measures', emoji: '📐', blurb: 'Angles, perimeter, units and simplifying', lessons: 2, perLesson: 4,
      bank: [
        mc('How many degrees are in a right angle?', '90', ['45', '180', '360'], 'A right angle is a quarter turn.'),
        mc('What is the perimeter of a rectangle measuring 7 cm by 3 cm?', '20', ['21', '10', '14'], 'Perimeter = 2 × (7 + 3) = 20 cm.'),
        mc('Two angles in a triangle are 60° and 70°. What is the third angle?', '50', ['40', '60', '130'], 'The angles in a triangle add up to 180°. 180 − 130 = 50°.'),
        mc('How many millilitres are in 2.5 litres?', '2500', ['250', '25', '25000'], '1 litre = 1000  millilitres.'),
        mc('Which fraction is 12/16 written in its simplest form?', '3/4', ['6/8', '2/3', '1/2'], 'Divide the top and the bottom by 4.'),
        mc('What is 0.45 as a percentage?', '45%', ['4.5%', '0.45%', '450%'], 'Multiply by 100: 0.45 × 100 = 45%.'),
        mc('Which shape has four equal sides and four right angles?', 'square', ['rhombus', 'trapezium', 'kite'], 'A square has equal sides and four right angles.'),
      ],
    },
    {
      id: 'm-algebra', title: 'Algebra', emoji: '🔣', blurb: 'Find the missing number', lessons: 2, perLesson: 6,
      gen() {
        const n = rnd(3, 20);
        if (Math.random() < 0.5) {
          const a = rnd(2, 15);
          return num(`If n + ${a} = ${n + a}, what is n?`, n, `Take ${a} away from ${n + a}.`);
        }
        const k = rnd(2, 9);
        return num(`If ${k} × n = ${k * n}, what is n?`, n, `Divide ${k * n} by ${k}.`);
      },
    },
  ];

  /* ---------------- READING ---------------- */
  const FAIR = `Maya had waited all week for the science fair, but on Thursday morning the sky turned an odd shade of grey. By lunchtime, thunder rumbled over the school roof. Mr Patel gathered the class in the hall and announced that the fair would move indoors. Maya's stomach fluttered. Her volcano was made from papier-mâché and was far too big to carry in a hurry. Still, she noticed that her friends were smiling. "We can use the gym," said Priya. "Then everyone will see it." Maya took a deep breath and began to carry her volcano, one careful step at a time.`;
  const BEES = `Honeybees are some of the hardest-working insects on Earth. A single colony can contain up to 60,000 bees in summer, and each has a job. Young worker bees clean the hive and feed the larvae. Older bees leave to collect nectar and pollen from flowers. To tell its sisters where the best flowers are, a returning forager performs a dance. The angle of the dance shows the direction of the food, while how long it lasts shows the distance. Without bees, many crops would struggle to produce fruit and seeds, which is why farmers and gardeners value them so much.`;

  const LIGHTHOUSE = `Every evening at six, Mrs Okafor climbed the iron staircase of the lighthouse, her knees complaining at each step. Her cat, Biscuit, always raced ahead, his tail held high like a flag. Far below, the grey sea heaved against the rocks. Tonight the wind was fierce and the clouds hung low. Mrs Okafor lit the great lamp and watched its beam sweep across the water. Somewhere out there, a fishing boat was making its way home. "Not yet, Biscuit," she whispered, though the cat had already curled up beside the lamp, purring as if the storm were nothing at all. Mrs Okafor smiled and kept her eyes on the dark water until the little boat's light appeared at last.`;
  const WATER = `The water cycle never stops. It begins when the Sun heats water in rivers, lakes and seas. The water turns into vapour and rises into the air, a process called evaporation. As the vapour climbs higher, it cools and turns back into tiny droplets, forming clouds. This is called condensation. When the droplets join together and become too heavy to stay in the sky, they fall as rain, snow or hail. This is precipitation. Some of the water soaks into the ground, while the rest flows back into rivers and seas, ready to begin the cycle again.`;

  const READING = [
    {
      id: 'r-fair', title: 'The Science Fair', emoji: '🌋', blurb: 'Read the story, then answer', lessons: 1, perLesson: 4,
      bank: [
        withContext(mc('Why did Maya\'s stomach flutter?', 'The fair was moving indoors and her volcano was too big to carry in a hurry.', ['She had forgotten her homework.', 'The sun was too bright to go outside.', 'Priya had broken her model.'], 'Look at the sentences just before "Maya\'s stomach fluttered".'), FAIR),
        withContext(mc('In the story, "an odd shade of grey" most nearly means…', 'unusual', ['bright', 'gentle', 'sleepy'], '"Odd" means strange or unusual.'), FAIR),
        withContext(text('What was Maya\'s volcano made from?', ['papier-mache', 'papier mache', 'papier-mâché'], 'The story names the material in the middle of the passage.', ['papier']), FAIR),
        withContext(mc('Where did Priya suggest the fair could be held?', 'In the gym', ['In the playground', 'At Maya\'s house', 'In the car park'], 'Find Priya\'s words in the speech marks.'), FAIR),
      ],
    },
    {
      id: 'r-bees', title: 'Honeybees', emoji: '🐝', blurb: 'Find facts and work out meaning', lessons: 1, perLesson: 4,
      bank: [
        withContext(mc('According to the text, how many bees can a summer colony contain?', '60,000', ['6,000', '600', '600,000'], 'The number is in the first paragraph.'), BEES),
        withContext(mc('What does the angle of the dance show?', 'The direction of the food', ['How much food there is', 'How old the forager is', 'What the weather will be'], 'The text says the angle shows direction, and how long the dance lasts shows distance.'), BEES),
        withContext(text('Name one job that young worker bees do.', ['clean the hive', 'feed the larvae', 'cleaning the hive', 'feeding the larvae'], 'Young worker bees clean the hive and feed the larvae.', ['clean', 'feed']), BEES),
        withContext(mc('What is the purpose of the forager\'s dance?', 'To tell other bees where the best flowers are', ['To scare away enemies', 'To keep the hive warm', 'To celebrate the queen'], 'Read the sentence about the forager telling its sisters.'), BEES),
      ],
    },
    {
      id: 'r-words', title: 'Words in context', emoji: '🔤', blurb: 'Choose the word that means the same', lessons: 1, perLesson: 5,
      bank: [
        mc('Which word is closest in meaning to "hardest-working"?', 'most industrious', ['laziest', 'sleepiest', 'most careless'], 'Industrious means hard-working.'),
        mc('In the Honeybees text, a "forager" is…', 'a bee that collects food', ['a bee that cleans the hive', 'the queen bee', 'a young bee'], 'Foragers leave the hive to collect nectar and pollen.'),
        mc('Choose the word that best completes the sentence: "The storm was so ___ that the fair was cancelled."', 'fierce', ['gentle', 'tiny', 'sleepy'], 'The fair was cancelled, so the storm must have been very strong.'),
        mc('Which word means the opposite of "nervous"?', 'calm', ['anxious', 'worried', 'uneasy'], 'Calm means relaxed and not worried.'),
        mc('In "Mr Patel gathered the class", which word could replace "gathered"?', 'collected', ['scattered', 'dispersed', 'wandered'], 'Gathered means brought together.'),
      ],
    },
    {
      id: 'r-explain', title: 'Explain your thinking', emoji: '💭', blurb: 'Written answers, marked by a grown-up', lessons: 1, perLesson: 2,
      bank: [
        withContext(open('How does Maya change by the end of the passage? Use evidence from the text.', 'She starts out worried, but she takes a deep breath and carries her volcano carefully. She becomes brave and determined.', 'Use a quotation or a clear detail from the text.'), FAIR),
        withContext(open('Why do farmers and gardeners value bees? Use information from the text.', 'Bees help plants and crops to produce fruit and seeds, so farmers and gardeners value them.', 'Look at the last sentence of the passage.'), BEES),
        withContext(open('In The Lighthouse Cat, why does Mrs Okafor keep her eyes on the water until the end? Use evidence from the text.', 'She is waiting for the fishing boat to come home safely, so she watches for its light until it appears.', 'Point, then evidence, then explain.'), LIGHTHOUSE),
      ],
    },
    {
      id: 'r-lighthouse', title: 'The Lighthouse Cat', emoji: '🐈', blurb: 'A story about a storm, read closely', lessons: 1, perLesson: 5,
      bank: [
        withContext(mc('What time did Mrs Okafor climb the staircase each evening?', 'At six o\'clock', ['At seven o\'clock', 'At noon', 'At midnight'], 'Look at the first sentence of the passage.'), LIGHTHOUSE),
        withContext(mc('What does the simile "his tail held high like a flag" tell us about Biscuit?', 'He is proud and lively', ['He is tired and slow', 'He is frightened of the storm', 'He is hungry and cross'], 'A simile compares two things using "like" or "as". What does a flag do when it is held high?'), LIGHTHOUSE),
        withContext(mc('What does the word "heaved" suggest about the sea?', 'It was rough and moving with force', ['It was calm and still', 'It was warm and bright', 'It was shallow and clear'], 'To heave is a big, strong movement, like a chest rising and falling.'), LIGHTHOUSE),
        withContext(text('What colour is the sea?', ['grey', 'gray'], 'Find the colour word right next to "sea".'), LIGHTHOUSE),
        withContext(mc('How does Mrs Okafor feel at the end of the passage?', 'Hopeful and relieved', ['Bored and tired', 'Angry and upset', 'Frightened and lonely'], 'Look at what she does at the very end: she smiles and waits for the boat\'s light.'), LIGHTHOUSE),
        withContext(open('Find one word or phrase that shows the storm is dangerous. Explain how it makes the reader feel.', 'Words such as "fierce" and the sea that "heaved against the rocks" show danger. They make the reader worried for the boat, so the tension builds.', 'Quote the words, then explain the effect on the reader.'), LIGHTHOUSE),
      ],
    },
    {
      id: 'r-water', title: 'The Water Cycle', emoji: '💧', blurb: 'Non-fiction: key words, facts and explaining', lessons: 1, perLesson: 5,
      bank: [
        withContext(mc('What is the name of the process when water turns into vapour and rises?', 'Evaporation', ['Condensation', 'Precipitation', 'Erosion'], 'The text gives the name in the same sentence.'), WATER),
        withContext(text('What makes the vapour turn back into tiny droplets?', ['cooling', 'it cools', 'cools', 'cooling down', 'it cools down'], 'Look at the sentence about the vapour climbing higher.', ['cool']), WATER),
        withContext(mc('In the text, "vapour" most nearly means…', 'Water in the form of a gas', ['A salty liquid', 'Frozen ice', 'Dust in the air'], 'Read the words around "vapour": it turns from water and rises into the air.'), WATER),
        withContext(mc('Why does the text say the water cycle "never stops"?', 'Water keeps moving between the sea, the air and the land', ['The Sun never goes down on it', 'It only happens in summer', 'Rain falls in the same place every day'], 'Look at what the text says happens to the water after it reaches the ground.'), WATER),
        withContext(open('Explain how clouds form. Use the words evaporation and condensation.', 'The Sun heats water, which evaporates into vapour and rises. As it climbs it cools and condenses into tiny droplets, which group together to form clouds.', 'Go in order: heating, rising, cooling, forming.'), WATER),
      ],
    },
  ];

  /* ---------------- GRAMMAR, PUNCTUATION & SPELLING ---------------- */
  const GPS = [
    {
      id: 'g-word', title: 'Word classes', emoji: '🏷️', blurb: 'Prepositions, conjunctions, pronouns and more', lessons: 2, perLesson: 4,
      bank: [
        mc('Which word is a preposition? "The cat sat under the table."', 'under', ['cat', 'sat', 'table'], 'Prepositions show position or time: under, on, in, after, before.'),
        mc('Which word is a conjunction? "I was tired, but I kept going."', 'but', ['tired', 'going', 'was'], 'Conjunctions join clauses: and, but, or, because, so.'),
        mc('Which word is a pronoun? "Sam gave her the book."', 'her', ['Sam', 'book', 'gave'], 'Pronouns stand in for nouns: I, you, he, she, it, we, they, her.'),
        mc('Which word is an adverb? "Priya ran quickly to the shop."', 'quickly', ['shop', 'Priya', 'ran'], 'Adverbs tell us how, when or where something happens.'),
        text('Write a determiner that could go in front of the noun "bike".', ['a', 'an', 'the', 'my', 'your', 'his', 'her', 'its', 'our', 'their', 'this', 'that', 'some', 'every', 'each', 'any'], 'Determiners such as the, a, my and this come before a noun.'),
      ],
    },
    {
      id: 'g-clause', title: 'Clauses', emoji: '🧱', blurb: 'Main, subordinate and relative clauses', lessons: 1, perLesson: 4,
      bank: [
        mc('In "Although it was raining, we went to the park", which is the main clause?', 'we went to the park', ['Although it was raining', 'it was raining', 'Although we went'], 'A main clause makes sense on its own. A subordinate clause does not.'),
        mc('Which sentence contains a relative clause?', 'The boy, who was wearing a red coat, waved.', ['The boy waved.', 'Waved the boy.', 'The boy and the girl waved.'], 'A relative clause adds information and often starts with who, which or that.'),
        text('Complete the sentence with one word: "___ it rains, we will stay inside."', ['if', 'unless', 'when', 'whenever'], 'Words like if, unless and when start a subordinate clause.'),
        mc('Which sentence has a fronted adverbial?', 'Later that night, the owl hooted.', ['The owl hooted later that night.', 'The owl, later that night, hooted.'], 'A fronted adverbial starts the sentence and is usually followed by a comma.'),
      ],
    },
    {
      id: 'g-commas', title: 'Commas', emoji: ',', blurb: 'Lists, fronted adverbials and direct address', lessons: 1, perLesson: 4,
      bank: [
        mc('Which sentence is punctuated correctly?', 'Yes, Lucy, I will come.', ['Yes Lucy I will come.', 'Yes Lucy, I will come.', 'Yes, Lucy I will come.'], 'Use commas after "Yes" and around the name when you speak to someone.'),
        mc('Which sentence is punctuated correctly?', 'After the rain, the grass was wet.', ['After the rain the grass, was wet.', 'After, the rain the grass was wet.', 'After the rain the grass was wet,'], 'Put a comma after a fronted adverbial.'),
        mc('Which list is punctuated correctly?', 'We need eggs, flour, milk and sugar.', ['We need eggs flour, milk and sugar.', 'We need, eggs, flour, milk and sugar.', 'We need eggs, flour milk, and sugar.'], 'Commas separate the items in a list. No comma is needed before "and" here.'),
        open('Add the missing commas and capital letters: "my favourite animals are dogs cats and rabbits"', 'My favourite animals are dogs, cats and rabbits.', 'Commas separate items in a list. Start a sentence with a capital letter.'),
      ],
    },
    {
      id: 'g-apos', title: 'Apostrophes', emoji: '’', blurb: 'Possession and contractions', lessons: 1, perLesson: 5,
      bank: [
        mc('Which is the correct possessive? "The ___ tail was long." (one cat)', "cat's", ['cats', "cats'", 'cat'], 'For one owner, add \'s: the cat\'s tail.'),
        mc('Which is correct? "The ___ toys were everywhere." (two girls)', "girls'", ['girls', "girl's", 'girl'], 'For a plural owner ending in s, put the apostrophe after the s.'),
        mc('Which is the correct contraction for "do not"?', "don't", ['dont', "do'nt", "don'it"], 'The apostrophe shows where letters have been missed out.'),
        text('Write the contraction for "it is".', ["it's"], 'It\'s means "it is". Its, with no apostrophe, shows ownership.'),
        mc('Which sentence uses an apostrophe incorrectly?', "The apple's are ripe.", ["It's a sunny day.", "The dog's bowl is empty.", "Let's go to the park."], 'Plurals do not need an apostrophe: the apples are ripe.'),
      ],
    },
    {
      id: 'g-speech', title: 'Speech & homophones', emoji: '💬', blurb: 'Inverted commas, and there, their, they\'re', lessons: 1, perLesson: 5,
      bank: [
        mc('Which sentence is punctuated correctly?', '"Come here," said Mum.', ['"Come here" said Mum.', 'Come here," said Mum.', '"Come here, said Mum."'], 'Inverted commas go around the spoken words, and the comma sits inside them.'),
        mc('Which sentence is punctuated correctly?', '"I love this song," said Ana.', ['"I love this song." said Ana', '"I love this song", said Ana.', '"I love this song said Ana."'], 'A comma goes inside the closing inverted comma before "said".'),
        text('What punctuation mark ends a question?', ['?', 'question mark'], 'Questions end with a question mark.'),
        mc('Choose the correct word: "There are three dogs over ___."', 'there', ['their', "they're"], 'There means a place. Their means belonging to them. They\'re means they are.'),
        mc('Choose the correct word: "___ going to the beach tomorrow."', "They're", ['Their', 'There'], "They're means \"they are\"."),
      ],
    },
    {
      id: 'g-spell', title: 'Spelling', emoji: '🔠', blurb: 'Tricky Year 5 and 6 words', lessons: 2, perLesson: 4,
      bank: [
        mc('Which word is spelt correctly?', 'necessary', ['neccessary', 'necesary', 'necessery'], 'One collar, two sleeves: it has one c and two s.'),
        mc('Which word is spelt correctly?', 'embarrass', ['embarass', 'embarras', 'embaras'], 'Double r and double s: em-barr-ass.'),
        mc('Which word is spelt correctly?', 'accommodate', ['acommodate', 'accomodate', 'acomodate'], 'Double c and double m: ac-com-mo-date.'),
        mc('Which word is spelt correctly?', 'definitely', ['definately', 'definitly', 'definetly'], 'It has "finite" inside: de-fin-ite-ly.'),
        mc('Which word is spelt correctly?', 'rhythm', ['rythm', 'rhythem', 'rythym'], 'Rhythm starts with rh and has a y in the middle.'),
        text('Spell this word: mischievous', ['mischievous'], 'Mis-chie-vous: look for the ie and the ous ending.'),
        text('Spell this word: occasionally', ['occasionally'], 'Oc-ca-sion-al-ly: double c, single s.'),
        mc('Which word is spelt correctly?', 'government', ['goverment', 'governmant', 'governement'], 'Govern + -ment: the n stays.'),
        mc('Which word is spelt correctly?', 'interrupt', ['interupt', 'intrupt', 'interrupte'], 'Inter + rupt: two r\'s in the middle.'),
        mc('Which word is spelt correctly?', 'marvellous', ['marvelous', 'marvellus', 'marvelus'], 'UK spelling keeps the double l: marvel-lous.'),
        mc('Which word is spelt correctly?', 'queue', ['que', 'kew', 'quew'], 'Queue ends in -ue, and the final e is silent.'),
      ],
    },
    {
      id: 'g-verbs', title: 'Verbs & voice', emoji: '🏃', blurb: 'Modal verbs, tenses and the passive voice', lessons: 1, perLesson: 5,
      bank: [
        mc('Which sentence is in the passive voice?', 'Roses were planted by the gardener.', ['The gardener planted roses.', 'The roses bloomed.'], 'Passive: the subject has something done to it, often with was or were.'),
        mc('Which sentence uses a modal verb?', 'She might run fast.', ['She ran fast.', 'She runs fast.'], 'Modal verbs such as might, must, will, should and could show possibility or obligation.'),
        mc('Which sentence is in the present perfect tense?', 'They have finished their lunch.', ['They finished their lunch.', 'They are finishing their lunch.', 'They will finish their lunch.'], 'The present perfect uses have or has with the past participle.'),
        open('Rewrite this sentence in the passive voice: "Children planted trees in the park."', 'Trees were planted in the park by children.', 'Start with the trees, because they are the thing that has something done to them.'),
        open('Join these two sentences with a relative clause: "The dog barked. The dog lives next door."', 'The dog, which lives next door, barked.', 'Use who, which or that to add information about the dog.'),
      ],
    },
    {
      id: 'g-punct', title: 'Colons, semi-colons & dashes', emoji: '🔗', blurb: 'Punctuation that joins ideas and adds detail', lessons: 1, perLesson: 4,
      bank: [
        mc('Which sentence uses a colon correctly?', 'She had one goal: to win the race.', ['She had one goal to win: the race.', 'She had: one goal to win the race.', 'She had one goal to win the race:'], 'A colon comes after a complete sentence and introduces a list, an explanation or an example.'),
        mc('Which sentence uses a semi-colon correctly?', 'It was raining; we stayed inside.', ['It was; raining we stayed inside.', 'It was raining; and; we stayed inside.', 'It was raining we stayed; inside.'], 'A semi-colon joins two main clauses that are closely linked and could each stand alone.'),
        mc('Which sentence uses dashes to add extra information?', 'The dog — which was very muddy — ran inside.', ['The dog — ran inside.', 'The dog which was very muddy — ran inside.', 'The dog — which was very muddy ran inside.'], 'Dashes come in a pair around extra information, so both must be there.'),
        text('Which punctuation mark joins two main clauses that are closely linked in meaning?', ['semi-colon', 'semicolon', 'semi colon', ';'], 'A semi-colon looks like a full stop with a comma underneath.', ['semi']),
        open('Rewrite this using a colon: "We needed three things a torch a map and a compass."', 'We needed three things: a torch, a map and a compass.', 'The colon comes after the complete sentence, and the list uses commas.'),
      ],
    },
    {
      id: 'g-cohesion', title: 'Linking ideas', emoji: '🧵', blurb: 'Adverbials, pronouns and joining ideas', lessons: 1, perLesson: 4,
      bank: [
        mc('Which word best links the two sentences? "The bus was late. ___, we walked to school."', 'Therefore', ['Meanwhile', 'Although', 'Despite'], 'Therefore shows a result: the bus was late, so we walked.'),
        mc('Which pronoun replaces "Priya and Sam" in: "Priya and Sam won. ___ were thrilled."', 'They', ['It', 'She', 'Him'], 'Two people need a plural pronoun.'),
        mc('Which phrase is an adverbial of time?', 'Every morning', ['under the bridge', 'quickly', 'the tall cat'], 'Adverbials of time say when something happens: yesterday, later, every morning.'),
        text('Finish the sentence with one word that tells us where: "The birds nested ___."', ['here', 'there', 'nearby', 'outside', 'above', 'below', 'inside', 'somewhere', 'everywhere'], 'Adverbials of place say where something happens.'),
      ],
    },
    {
      id: 'g-prefix', title: 'Prefixes & suffixes', emoji: '🧩', blurb: 'Build longer words and spell them right', lessons: 1, perLesson: 5,
      bank: [
        mc('Which word means "not happy"?', 'unhappy', ['rehappy', 'mishappy', 'subhappy'], 'The prefix un- means "not".'),
        mc('Which word means "to write again"?', 'rewrite', ['unwrite', 'mistype', 'subwrite'], 'The prefix re- means "again".'),
        mc('Which word means "to understand wrongly"?', 'misunderstand', ['disunderstand', 'reunderstand', 'ununderstand'], 'The prefix mis- means "wrongly".'),
        mc('Which word is spelt correctly?', 'dangerous', ['dangerus', 'dangerious', 'dangerouse'], 'The suffix -ous turns danger into dangerous.'),
        text('Add the suffix -ly to "happy". Write the new word.', ['happily'], 'When a word ends in y after a consonant, change the y to i before -ly.'),
        mc('Which word is spelt correctly?', 'available', ['avaliable', 'availible', 'availeable'], 'a-vail-able.'),
      ],
    },
  ];

  /* ---------------- Exports ---------------- */
  function buildLesson(unit) {
    const qs = unit.gen
      ? Array.from({ length: unit.perLesson }, () => unit.gen())
      : shuffle(unit.bank).slice(0, unit.perLesson);
    return qs.map((q) => ({ ...q, topic: unit.title }));
  }

  function buildMixed(subject, count) {
    const pool = subject.units.flatMap((u) => buildLesson(u));
    return shuffle(pool).slice(0, count);
  }

  window.HS_SUBJECTS = [
    { id: 'maths', name: 'Maths', emoji: '🔢', color: '#ff8a3d', dark: '#d9641c', units: MATHS },
    { id: 'reading', name: 'Reading', emoji: '📖', color: '#14b8a6', dark: '#0b8c7e', units: READING },
    { id: 'gps', name: 'Grammar & Spelling', emoji: '✍️', color: '#ec4899', dark: '#b82c74', units: GPS },
  ];
  window.HS_buildLesson = buildLesson;
  window.HS_buildMixed = buildMixed;
})();
