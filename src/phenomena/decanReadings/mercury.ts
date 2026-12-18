/**
 * Mercury's reading for each of the 36 decan cards: the reply under a "Mercury enters the Five of Swords." post (or
 * "slips back into", when Mercury is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Mercury is thought, speech, messages and how you connect the dots, so each line is about words
 * and the mind. Same voice as the Moon's and the Sun's (spec §9.5); evocative is welcome. Mercury stays in a decan from
 * about ten days to a few weeks, so these never say "today".
 */
export const MERCURY_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Your thoughts lean toward the horizon. The plan sits like a globe in the hand, waiting for words.",
  three_of_wands: "Messages you sent are finding their way back. Sails on the horizon carry replies, offers and news from far off.",
  four_of_wands: "Conversation turns warm and easy. Good talk under a ribbon of flowers, with friends arriving across the bridge, is the best kind of news.",

  // Taurus: Pentacles
  five_of_pentacles: "Your words may come out thin when resources feel thin. They drift into the cold, past a lit window.",
  six_of_pentacles: "Words are currency, and they're spent fairly. Weighed on the scales, and handed across with open palms.",
  seven_of_pentacles: "You weigh your ideas like a gardener leaning on a hoe. In no hurry for them to ripen.",

  // Gemini: Swords
  eight_of_swords: "Your thoughts circle the same few walls. Blindfolded and ringed by swords, each lap the same as the last.",
  nine_of_swords: "The mind runs its late-night laps, rehearsing every way things could go wrong. Most of it is weather, and weather passes.",
  ten_of_swords: "An old story reaches its last line. The final blade has fallen, and a pale line of dawn shows at the edge of the page.",

  // Cancer: Cups
  two_of_cups: "Two minds meet in the middle and find the same wavelength. Two cups raised, and each word received as it was meant.",
  three_of_cups: "Good stories fly around the garden. Cups raised, news traded, and words turned into a celebration.",
  four_of_cups: "Your thoughts drift inward, and the usual chatter loses its flavor. Under the tree, a message waits in a hand from the clouds.",

  // Leo: Wands
  five_of_wands: "Ideas collide and sparks fly. Like staves cracking in a sparring match, each clash sharpens the thinking.",
  six_of_wands: "Your words land, and people listen. A laurelled voice at the head of the road.",
  seven_of_wands: "You defend your ideas from the high ground. One voice answers six, and the small objections pass below.",

  // Virgo: Pentacles
  eight_of_pentacles: "Your mind loves the fine print. Careful drafts, patient edits and well-chosen words pay you back.",
  nine_of_pentacles: "You think best in your own company. A quiet garden, a falcon on the wrist, and an unhurried mind.",
  ten_of_pentacles: "Your words are building something meant to last. A family archive, and lessons passed down under the old arch.",

  // Libra: Swords
  two_of_swords: "Two arguments sit in perfect balance. Held level, like swords crossed over a blindfolded mind, while the verdict waits.",
  three_of_swords: "A hard truth is being said, or heard. Like rain on a pierced heart, clarity hurts first and helps after.",
  four_of_swords: "Your mind asks for quiet. Thoughts settle like silt around a still, carved knight, and clarity follows.",

  // Scorpio: Cups
  five_of_cups: "You keep replaying what was said and what wasn't. Three cups on their sides, two still standing, and other conversations still open.",
  six_of_cups: "Old letters, old songs and old friends come calling. A voice from the past has something good to tell you.",
  seven_of_cups: "Ideas multiply faster than they can be sorted. A sky of cups, each holding its own picture, and only one solid enough to stand on.",

  // Sagittarius: Wands
  eight_of_wands: "Messages fly and answers come fast. Wands in flight, and every word landing.",
  nine_of_wands: "You're weary of explaining. Standing watch behind a wall of staves, with the last stretch near.",
  ten_of_wands: "Too many threads, too many replies. A bundle of talk carried toward a village still ahead.",

  // Capricorn: Pentacles
  two_of_pentacles: "You switch between topics with real skill. Two coins loop, and thoughts rise and fall like a swell.",
  three_of_pentacles: "Minds work together, and something well-made takes shape. Drafts pass from hand to hand beside a mason at work.",
  four_of_pentacles: "You guard your words like a coin held to the chest. Discreet and measured, with the town at your back.",

  // Aquarius: Swords
  five_of_swords: "A sharp exchange leaves little to celebrate. The point is won, and two figures are already walking away.",
  six_of_swords: "Your thoughts move toward calmer waters. A boat glides from the noisy conversation toward the quieter, clearer one.",
  seven_of_swords: "You find the clever phrasing, the workaround, the angle no one saw coming. Carried off softly, like swords from a sleeping camp.",

  // Pisces: Cups
  eight_of_cups: "Words that no longer fit fall away. They stay behind with the stacked cups, and something truer is said in a quieter voice.",
  nine_of_cups: "Your thoughts are content and full. Easy, unhurried, with a shelf of well-turned phrases behind them.",
  ten_of_cups: "Conversation feels like coming home. Words in the doorway of a happy house carry more love than they seem to.",
};
