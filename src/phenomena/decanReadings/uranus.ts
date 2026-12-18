/**
 * Uranus's reading for each of the 36 decan cards: the reply under a "Uranus enters the Five of Swords." post (or
 * "slips back into", when Uranus is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Uranus is the unexpected, awakening, reinvention and the break from the pattern, so each line is
 * about what a long stretch of change and surprise looks like inside that card. Same voice as the others (spec §9.5):
 * evocative, and it describes rather than instructs or predicts. Uranus stays in a decan about two and a third years,
 * so these speak of "these years" or a chapter, never of "today" or a season.
 */
export const URANUS_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "The globe in your hand redraws its own map. The horizon keeps moving, and the plan you began with is only the first draft.",
  three_of_wands: "The ships return by routes no chart showed. The coastline is not the one anyone drew, and the watcher on the cliff keeps learning it.",
  four_of_wands: "The gate swings open onto a celebration nobody planned. Home and belonging are redesigned from the ground up, over a long chapter.",

  // Taurus: Pentacles
  five_of_pentacles: "A lean time with odd doors in it. Help comes from places no old map of shelter shows.",
  six_of_pentacles: "The old ways of giving and receiving get rewired. The scales are rebuilt, and what counts as fair is being rewritten.",
  seven_of_pentacles: "The field is replanted in patterns no one has used before. Strange shoots come up, and the harvest looks nothing like the seed packet.",

  // Gemini: Swords
  eight_of_swords: "The blindfold loosens, and walls you took for stone turn out to be stage sets.",
  nine_of_swords: "Night thoughts crackle like a radio between stations. These years carry odd signals, and the mind keeps retuning itself.",
  ten_of_swords: "The old structure lies flat, and the open ground is wide and unclaimed. Nothing about it has a name yet.",

  // Cancer: Cups
  two_of_cups: "Two people meet in a way neither expected, and the bond keeps surprising them. It refuses to follow a template, however many years it runs.",
  three_of_cups: "The circle widens to include faces that wouldn't have fit the old guest list. Friendship is reinvented, with new songs in the garden.",
  four_of_cups: "A hand from the clouds offers a cup nobody ordered. The old comforts feel pale beside the strange one waiting.",

  // Leo: Wands
  five_of_wands: "A crowd of staves with no captain, and the rules rewritten mid-game. The contest is also an argument about what the game is.",
  six_of_wands: "A victory that arrives down an unexpected side road. The wreath is odd, the parade is unplanned, and the crowd is a new one.",
  seven_of_wands: "A lone stand on a hill that nobody else sees the use of. An idea ahead of its time is defended, and the view is all your own.",

  // Virgo: Pentacles
  eight_of_pentacles: "The craft is being reinvented while you practice it. The tools keep changing at the bench, and the work keeps finding new shapes.",
  nine_of_pentacles: "A garden growing species no catalogue lists. Freedom is the crop, and independence blooms in odd, bright colors.",
  ten_of_pentacles: "The family estate gains a new wing, built from ideas the old generations never had. Over these years, inheritance is remade into something unfamiliar.",

  // Libra: Swords
  two_of_swords: "The balance tips without a sound, and the scales turn out to be a different instrument. The surface stays still while the question reframes itself underneath.",
  three_of_swords: "A heartbreak with a jolt in it. These years carry a sharp rearrangement, and the rain falls on ground that is being cleared.",
  four_of_swords: "A long stillness in which the mind quietly rebuilds itself. The stone knight sleeps while the world outside his window changes its design.",

  // Scorpio: Cups
  five_of_cups: "Spilled cups, and a world changing its shape beyond the bridge. Loss comes with odd new roads starting to show past the grief.",
  six_of_cups: "The old garden is remembered in a new light. The past keeps being re-read, and old gifts mean something no one saw at the time.",
  seven_of_cups: "A sky full of cups, and every one unlike the last. Strange invitations arrive, with the imagination running a few steps ahead of the map.",

  // Sagittarius: Wands
  eight_of_wands: "The wands arc across the sky in patterns no one has flown before. The motion is rapid and strange, and the landing field is still being cleared.",
  nine_of_wands: "Bandaged and braced among staves that have each changed shape. The post is held while the whole terrain reorganizes around it.",
  ten_of_wands: "A great load carried toward a village that is redrawing itself. The destination changes as you walk.",

  // Capricorn: Pentacles
  two_of_pentacles: "The juggling gets stranger, with new things mixed among the old. The waves come from a new direction, and the balance adjusts.",
  three_of_pentacles: "A blueprint drawn in a new language. The builders learn to read it together, and the arch rises into a shape none of them had seen.",
  four_of_pentacles: "A coin on the crown, a coin clasped to the chest, and the grip loosens on its own. Holding on and letting go trade places more than once.",

  // Aquarius: Swords
  five_of_swords: "The field of the quarrel keeps shifting underfoot. The argument is over lines that were redrawn while everyone watched the swords.",
  six_of_swords: "A crossing toward a shore that wasn't on the map when the boat left. The far bank changes as you approach.",
  seven_of_swords: "A clever escape that rewrites the rules of the camp. The routes are unconventional, and the plan is improvised at each turn.",

  // Pisces: Cups
  eight_of_cups: "The walk away from the stacked cups turns into something no one planned. The path rewrites itself under your boots.",
  nine_of_cups: "A wish granted by a stranger route. Fulfillment arrives in shapes the wish never described, and the satisfaction is part surprise.",
  ten_of_cups: "A rainbow over a home of a different design. The family at the door is wider than the one that set out, and the house is still being added to.",
};
