/**
 * Saturn's reading for each of the 36 decan cards: the reply under a "Saturn enters the Five of Swords." post (or
 * "slips back into", when Saturn is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Saturn is structure, discipline, limits and what you're building to last, so each line is about
 * what holds weight and what a long, slow stretch of that card feels like. Same voice as the others (spec §9.5):
 * evocative, and it describes rather than instructs. Saturn stays in a decan about ten months, so these speak of a
 * season or a year, never of "today".
 */
export const SATURN_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "The plan gets its blueprint. You stand on the parapet with the world in your hand, and the year ahead is measured out in stone.",
  three_of_wands: "A long venture rides on a deep keel. The ship moves slowly over the water, and the one on the cliff has learned how to watch the horizon.",
  four_of_wands: "A foundation laid long ago holds the whole celebration up. The flowers and leaves overhead rest on something built to last.",

  // Taurus: Pentacles
  five_of_pentacles: "A lean stretch that lasts through the seasons. The window glows across the snow, and the cold teaches what shelter is worth.",
  six_of_pentacles: "The scales are kept honest. A year of giving and receiving by clear measure, where everyone knows what's owed and what's shared.",
  seven_of_pentacles: "A slow harvest on a long clock. The gardener leans on the hoe and counts in seasons rather than weeks.",

  // Gemini: Swords
  eight_of_swords: "Walls of old rules, and bindings tied by your own hand. The edges of the shape grow clearer the longer you spend inside it.",
  nine_of_swords: "The long nights run all season, thoughts stacked like beams above the bed. The weight is real, and so is the morning that keeps arriving.",
  ten_of_swords: "The last blade falls and the long ground goes quiet. A whole structure has come down, and the horizon still holds a clear line of light.",

  // Cancer: Cups
  two_of_cups: "A bond tested by time and still standing. Two cups set side by side, and the promise between them is counted in years.",
  three_of_cups: "A circle of friends that has weathered years. The toast is quiet and steady, and the garden has been tended long enough to show it.",
  four_of_cups: "A long season of folded arms. Three cups stand ready, a fourth is offered, and the tree at your back is in no hurry.",

  // Leo: Wands
  five_of_wands: "A long contest with no referee. Every voice carries a staff, and the season sorts who is standing by endurance rather than volume.",
  six_of_wands: "Recognition that took years to earn. The wreath is heavy and well made, and the whole road behind you is woven into the leaves.",
  seven_of_wands: "A year on the high ground, holding a position through all weather. Footing is everything, and yours was earned slowly.",

  // Virgo: Pentacles
  eight_of_pentacles: "Mastery by repetition, one coin at a time. The bench, the hammer, and a long season of getting a little better at the same thing.",
  nine_of_pentacles: "A garden tended for years, now in full leaf. The solitude is spacious, and everything around you grew from your own steady hands.",
  ten_of_pentacles: "A lineage of stone and ledger. What stands here was built by people who planned past their own lifetimes.",

  // Libra: Swords
  two_of_swords: "A long, held stillness. Blades crossed, eyes shut, and the weight of a whole year resting on a choice not yet made.",
  three_of_swords: "A grief with weight to it, carried through the seasons. The heart is pierced, and the storm moves slowly across the sky.",
  four_of_swords: "A long rest in a stone hall. The carved knight lies still, and the year goes quiet around him.",

  // Scorpio: Cups
  five_of_cups: "Spilled cups and a long look at them. Grief keeps its own pace, and the bridge across the river waits through the season.",
  six_of_cups: "An old garden, an old gift, an old friend. Memory is a house with deep foundations, and a year passes walking through its rooms.",
  seven_of_cups: "Cups glitter in the clouds while the ground beneath them holds still. A year of dreams waiting to be tested against what can bear weight.",

  // Sagittarius: Wands
  eight_of_wands: "The wands fly straight and true, each one aimed long before it was thrown. What looks like speed rests on a patient year of preparation.",
  nine_of_wands: "A long watch behind a wall of staves. The bandage is old, the stance is practiced, and endurance has become a craft.",
  ten_of_wands: "A heavy bundle carried a long way. The village is in sight and the load has been yours for years, every stave a promise you kept.",

  // Capricorn: Pentacles
  two_of_pentacles: "A year of keeping two things afloat. The ledger shifts and the waves roll on, and steadiness is built from constant small corrections.",
  three_of_pentacles: "The arch rises stone by stone. Mason, planner and patron stand together, and the work is larger than the season it began in.",
  four_of_pentacles: "A coin on the crown, one held to the chest, two beneath the feet. A long season of holding fast to what's yours, steady as a figure carved in stone.",

  // Aquarius: Swords
  five_of_swords: "The argument is won, the field is quiet, and a season of consequences settles in with the cold wind.",
  six_of_swords: "A slow crossing over grey water. The boat sits low with all it carries, and the far shore is a long pull away.",
  seven_of_swords: "A quiet plan carried out over a long season. The camp sleeps, the swords go under your arm, and every step has been counted.",

  // Pisces: Cups
  eight_of_cups: "The long walk away from what no longer holds. The cups stand stacked behind you, the path climbs, and the moon watches over the hills.",
  nine_of_cups: "Contentment built over years. The cups sit in a neat row behind you, and this satisfaction is the kind with deep roots.",
  ten_of_cups: "A home that took years to build, with a rainbow over it. The family at the door is the structure the whole road was for.",
};
