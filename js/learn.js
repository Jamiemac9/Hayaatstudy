/* HayaatStudy — the Learn hub: short explainers before each unit, plus outside resources.
 * Explainers are written for this app. Resource links go to outside sites. */
(function () {
  'use strict';

  const LEARN = {
    'm-times': {
      summary: 'Times tables are facts you can flip around, and division is the same fact run backwards.',
      points: [
        'Start with the 2s, 5s and 10s, which are the easiest. Then learn 3, 4, 6 and 9.',
        'Flip it: 7 × 8 is the same as 8 × 7, so you only learn each pair once.',
        'Division is the reverse: if 8 × 7 = 56, then 56 ÷ 8 = 7 and 56 ÷ 7 = 8.',
      ],
      example: { q: '6 × 7 = ?', a: '42', how: '6 × 7 = 7 × 6. Count in 6s: 6, 12, 18, 24, 30, 36, 42.' },
    },
    'm-column': {
      summary: 'Place value tells you which column each digit belongs in. Carrying and exchanging keep the columns honest.',
      points: [
        'Line up the ones, tens, hundreds and thousands before you start.',
        'Adding: when a column makes 10 or more, carry 1 into the next column.',
        'Subtracting: if the top digit is too small, exchange 1 from the next column (10 ones).',
      ],
      example: { q: '3,407 − 1,589 = ?', a: '1818', how: 'Exchange a ten and a hundred, then subtract each column: 1818.' },
    },
    'm-muldiv': {
      summary: 'Big multiplications become easy when you split the number into parts.',
      points: [
        'Partition: 47 × 4 = (40 × 4) + (7 × 4) = 160 + 28 = 188.',
        'Division with a remainder: the leftover is always smaller than the number you divide by.',
        'Check: multiply your answer back up and add the remainder.',
      ],
      example: { q: '47 ÷ 5 = ? remainder ?', a: '9 remainder 2', how: '5 × 9 = 45. 47 − 45 = 2 left over.' },
    },
    'm-fractions': {
      summary: 'The bottom number says how many equal parts. The top number says how many you have.',
      points: [
        'Equivalent fractions: multiply the top and bottom by the same number. 1/2 = 2/4 = 3/6.',
        'A fraction of an amount: divide by the bottom number, then multiply by the top.',
        'Simplify by dividing top and bottom by the same number: 12/16 becomes 3/4.',
      ],
      example: { q: '3/4 of 20 = ?', a: '15', how: '20 ÷ 4 = 5 (one quarter). 5 × 3 = 15.' },
    },
    'm-decimals': {
      summary: 'Percentages mean "out of 100". Decimals are another way to write fractions of 10, 100 or 1000.',
      points: [
        '10% is one tenth, so divide by 10. 25% is a quarter, so divide by 4.',
        'Add decimals by lining up the decimal points, and pad with zeros if needed.',
        '50% is half. 75% is three quarters.',
      ],
      example: { q: '25% of 80 = ?', a: '20', how: '80 ÷ 4 = 20, because 25% is a quarter.' },
    },
    'm-bidmas': {
      summary: 'BIDMAS tells you the order to work in: Brackets, Indices, Division and Multiplication, Addition and Subtraction.',
      points: [
        'Multiply or divide before you add or subtract.',
        'Work left to right when the operations are equal.',
        'Brackets always go first, even if they make the sum look harder.',
      ],
      example: { q: '2 + 3 × 4 = ?', a: '14', how: 'Do the × first: 3 × 4 = 12. Then 2 + 12 = 14.' },
    },
    'm-words': {
      summary: 'Word problems are a puzzle. Find the key words, then choose the maths.',
      points: [
        'Read the question twice. Underline the numbers and the question you must answer.',
        '"Share equally" means divide. "Altogether" or "in total" means add. "Left" or "gave away" means subtract.',
        'Check the units: pounds and pence, or hours and minutes.',
      ],
      example: { q: '4 bags hold 6 apples each. How many apples altogether?', a: '24', how: '4 × 6 = 24. "Altogether" and equal groups means multiply.' },
    },
    'm-shape': {
      summary: 'Know your angles, your units and how to find perimeter.',
      points: [
        'Right angle 90°, straight line 180°, full turn 360°. Angles in a triangle add up to 180°.',
        'Perimeter is the distance all the way round a shape. Add every side.',
        'Units: 1 m = 100 cm, 1 kg = 1000 g, 1 litre = 1000 ml.',
      ],
      example: { q: 'A rectangle is 7 cm by 3 cm. Perimeter?', a: '20 cm', how: '7 + 3 + 7 + 3 = 20 cm.' },
    },
    'm-algebra': {
      summary: 'Algebra is a balance. Whatever you do to one side, do to the other, or undo the operation to find the letter.',
      points: [
        'To find n in n + 7 = 15, take 7 from both sides: n = 8.',
        'To find n in 6 × n = 48, divide both sides by 6.',
        'Undo the operations in reverse order.',
      ],
      example: { q: 'If n + 5 = 12, what is n?', a: '7', how: '12 − 5 = 7.' },
    },
    'r-fair': {
      summary: 'Reading a story well means finding the evidence and reading between the lines.',
      points: [
        'Retrieval: find the sentence that answers the question word for word.',
        'Inference: what does the writer show without saying? Look at actions and feelings.',
        'Vocabulary: read the words around the tricky word to work out its meaning.',
      ],
      example: { q: 'Maya "took a deep breath". What does this show?', a: 'She is trying to calm herself', how: 'People take deep breaths to calm nerves. Use the clue, not guesswork.' },
    },
    'r-bees': {
      summary: 'Non-fiction texts give facts. Find the fact, then explain what it tells the reader.',
      points: [
        'Skim the text first to find the main topic in each paragraph.',
        'Numbers and names are often answers to retrieval questions.',
        'When asked why, give a reason from the text, not your own opinion.',
      ],
      example: { q: 'What does the dance show the forager\'s sisters?', a: 'Where the food is and how far away it is', how: 'The text says the angle shows direction and how long it lasts shows distance.' },
    },
    'r-words': {
      summary: 'Vocabulary questions test whether you can use the sentence to find the meaning.',
      points: [
        'Replace the word with each option and read the sentence. Which one still makes sense?',
        'Synonyms mean the same. Antonyms mean the opposite.',
        'Some words have more than one meaning. Use the context to choose.',
      ],
      example: { q: 'Which word means the opposite of "nervous"?', a: 'calm', how: 'Calm is the opposite of nervous. Anxious and worried mean the same as nervous.' },
    },
    'r-explain': {
      summary: 'Written answers use PEE: Point, Evidence, Explain.',
      points: [
        'Point: answer the question in one sentence.',
        'Evidence: add a short quotation or clear detail from the text.',
        'Explain: say what the evidence shows about the character or idea.',
      ],
      example: { q: 'Why do bees matter to farmers?', a: 'They help plants make fruit and seeds.', how: 'Point, evidence from the last sentence, then explain why that matters for crops.' },
    },
    'g-word': {
      summary: 'Every word has a job. Word classes name those jobs.',
      points: [
        'Prepositions show position or time: under, on, after, before.',
        'Conjunctions join clauses: and, but, or, because, so.',
        'Pronouns stand in for nouns: he, she, it, they, them.',
      ],
      example: { q: 'Which word is a conjunction? "I was tired, but I kept going."', a: 'but', how: 'But joins two clauses.' },
    },
    'g-clause': {
      summary: 'A clause has a subject and a verb. A main clause can stand alone. A subordinate clause cannot.',
      points: [
        'Subordinating conjunctions start subordinate clauses: when, if, because, although.',
        'Relative clauses start with who, which or that and give extra information.',
        'A fronted adverbial comes first in the sentence and is followed by a comma.',
      ],
      example: { q: 'Which clause is the main clause? "Although it rained, we played."', a: 'we played', how: '"Although it rained" cannot stand alone.' },
    },
    'g-commas': {
      summary: 'Commas show the reader where to pause and keep lists clear.',
      points: [
        'Use commas to separate items in a list.',
        'Put a comma after a fronted adverbial.',
        'Use commas around extra information and direct address: "Yes, Lucy, I will come."',
      ],
      example: { q: 'Fix: "my dogs cats and rabbits"', a: 'My dogs, cats and rabbits', how: 'Capital letter at the start, commas between list items.' },
    },
    'g-apos': {
      summary: 'Apostrophes show ownership (possession) or missing letters (contraction).',
      points: [
        'One owner: add \'s. The cat\'s tail.',
        'Plural owner ending in s: add the apostrophe after the s. The girls\' toys.',
        'Contraction: do not becomes don\'t. It is becomes it\'s. Its (no apostrophe) means belonging to it.',
      ],
      example: { q: 'Write the contraction of "does not".', a: "doesn't", how: 'The apostrophe replaces the o.' },
    },
    'g-speech': {
      summary: 'Inverted commas (speech marks) show spoken words. Homophones sound the same but mean different things.',
      points: [
        'The comma goes inside the closing inverted comma: "Come here," said Mum.',
        'There = a place. Their = belonging to them. They\'re = they are.',
        'Questions end with a question mark, and it goes inside the inverted comma when it belongs to the speech.',
      ],
      example: { q: 'Which word fits? "___ going to the park."', a: "They're", how: "They're means they are." },
    },
    'g-spell': {
      summary: 'Spelling gets easier when you break a word into chunks and learn the tricky part.',
      points: [
        'Say the word slowly in chunks: ac-com-mo-date.',
        'Learn the tricky letters: necessary has one c and two s.',
        'Use a memory trick: rhythm starts with rh.',
      ],
      example: { q: 'Spell "definitely".', a: 'definitely', how: 'de-fin-ite-ly. Remember "finite" inside it.' },
    },
    'r-lighthouse': {
      summary: 'Stories are read closely. The setting, the characters and the exact words the writer picks all carry meaning.',
      points: [
        'A simile compares two things using "like" or "as". Ask what picture the comparison gives you.',
        'Strong verbs and adjectives such as "heaved" and "fierce" create the mood of a scene.',
        'Look for feelings in what a character does, not only in what they say.',
      ],
      example: { q: 'What does "heaved" suggest about the sea?', a: 'It was rough and moving with force', how: 'To heave is a big, strong movement, so the sea is powerful.' },
    },
    'r-water': {
      summary: 'Science texts use key words. Learn each word, then what it describes in the process.',
      points: [
        'Topic words such as evaporation and condensation are often the answer to a retrieval question.',
        'For a tricky word, read the sentence before and after it to work out its meaning.',
        'For a "how" question, put the steps in order and use words like first, then, as and when.',
      ],
      example: { q: 'What is the name for water turning into vapour?', a: 'evaporation', how: 'The Sun heats water, which rises as vapour. That process is evaporation.' },
    },
    'g-punct': {
      summary: 'Colons, semi-colons and dashes give your writing a more sophisticated shape.',
      points: [
        'A colon comes after a complete sentence and introduces a list or an explanation.',
        'A semi-colon joins two main clauses that are closely linked in meaning.',
        'Dashes or brackets go in a pair around extra information. Both must be there.',
      ],
      example: { q: 'Which mark joins two linked main clauses?', a: 'semi-colon', how: 'It joins two clauses that could each stand alone.' },
    },
    'g-cohesion': {
      summary: 'Good writing links its ideas, so the reader can follow each step.',
      points: [
        'Adverbials of time say when: later, then, every morning.',
        'Adverbials of place say where: outside, nearby, above.',
        'Pronouns such as they, it and she stop you repeating names.',
      ],
      example: { q: 'Which word shows a result? "The bus was late, ___ we walked."', a: 'therefore', how: 'Therefore shows that one thing caused the next.' },
    },
    'g-prefix': {
      summary: 'A prefix goes at the start of a word and changes its meaning. A suffix goes at the end and changes its job.',
      points: [
        'un- and dis- mean not. re- means again. mis- means wrongly.',
        'Suffixes such as -ly, -ous and -ation change a word into an adverb, an adjective or a noun.',
        'Spell the root word first, then add the prefix or suffix.',
      ],
      example: { q: 'Add -ly to "happy".', a: 'happily', how: 'Change the y to i, then add -ly.' },
    },
    'g-verbs': {
      summary: 'Verbs show actions and time. Modal verbs and the passive voice change how the action is shown.',
      points: [
        'Modal verbs (might, must, will, should, could) show possibility or obligation.',
        'Present perfect: have or has plus the past participle: They have finished.',
        'Passive: the thing acted on becomes the subject: Roses were planted by the gardener.',
      ],
      example: { q: 'Change to passive: "The gardener planted roses."', a: 'Roses were planted by the gardener.', how: 'Object first, was/were plus past participle, then "by" plus the doer.' },
    },
  };

  const RESOURCES = [
    {
      name: 'BBC Bitesize: KS2 topic',
      url: 'https://www.bbc.co.uk/bitesize/topics/z74cfdm',
      subject: 'Maths, English',
      note: 'Free BBC guides and activities for Key Stage 2. Good for a second explanation of a tricky topic.',
    },
    {
      name: 'BBC Bitesize: KS2 guide',
      url: 'https://www.bbc.co.uk/bitesize/articles/zrybvk7',
      subject: 'SATs prep',
      note: 'The BBC article for SATs preparation, with separate sections to jump to.',
      links: [
        { label: 'Section 1', url: 'https://www.bbc.co.uk/bitesize/articles/zrybvk7#zhqgnk7' },
        { label: 'Section 2', url: 'https://www.bbc.co.uk/bitesize/articles/zrybvk7#zs82p9q' },
        { label: 'Section 3', url: 'https://www.bbc.co.uk/bitesize/articles/zrybvk7#zq4n239' },
      ],
    },
    {
      name: 'Doodle Learning',
      url: 'https://doodlelearning.com/',
      subject: 'Maths, English',
      note: 'Practice apps with self-marking and progress tracking. Has a free trial, and sign-up is needed.',
    },
    {
      name: 'CGP: KS2 SATs online 10-minute tests',
      url: 'https://www.cgpbooks.co.uk/resources/ks2-sats-online-10-minute-tests',
      subject: 'SATs practice',
      note: 'Short timed practice tests in SATs style. Check the page for any cost before you start.',
    },
  ];

  // The mistake most children make in each topic, shown before the lesson.
  const TRAPS = {
    'm-times': 'Skipping the 7s and 8s. Practise those on their own until they feel as easy as the 2s.',
    'm-column': 'Forgetting to carry or exchange, so the columns no longer add up.',
    'm-muldiv': 'Leaving out the remainder, or writing a remainder that is bigger than the number you divided by.',
    'm-fractions': 'Adding the bottom numbers too. 1/3 + 1/3 is 2/3, not 2/6.',
    'm-decimals': 'Lining up the last digit instead of the decimal point.',
    'm-bidmas': 'Working strictly left to right. 2 + 3 × 4 is 14, not 20.',
    'm-words': 'Jumping to a calculation before you know exactly what the question asks for.',
    'm-shape': 'Finding the area when the question asks for the perimeter, or the other way round.',
    'm-algebra': 'Doing the operation to only one side of the equals sign.',
    'r-fair': 'Answering with what you think, rather than what the text actually says.',
    'r-bees': 'Copying a whole sentence when the question only asks for one fact.',
    'r-words': 'Picking a word that is related to the target, not one that means the same.',
    'r-explain': 'Giving a point with no evidence, or evidence with no explanation.',
    'g-word': 'Mixing up prepositions and adverbs. "under the table" is a preposition; "fell over" is an adverb.',
    'g-clause': 'Thinking any group of words with a verb is a full sentence. A subordinate clause cannot stand alone.',
    'g-commas': 'Putting a comma between the subject and the verb.',
    'g-apos': 'Adding an apostrophe to a plural: apples, not apple\'s.',
    'g-speech': 'Forgetting that the comma or full stop goes inside the closing inverted comma.',
    'g-spell': 'Spelling by sound alone. Think about the word\'s root and its tricky letters.',
    'g-verbs': 'Using "have" with the past tense: it should be "I have eaten", not "I have ate".',
    'r-lighthouse': 'Telling the story you expect, rather than the one the words actually show.',
    'r-water': 'Copying a whole sentence when the question only asks for one key word.',
    'g-punct': 'Using a colon in the middle of a sentence, straight after a verb.',
    'g-cohesion': 'Repeating the same name over and over instead of using a pronoun.',
    'g-prefix': 'Dropping the y without changing it to i before -ly, or misspelling the root word.',
  };

  window.HS_LEARN = { explainers: LEARN, resources: RESOURCES, traps: TRAPS };
})();
