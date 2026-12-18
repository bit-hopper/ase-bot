/**
 * The Moon's reading for each of the 36 decan cards: the reply under a "The Moon enters the Five of Swords." post.
 * Keyed by `DecanEntry.cardKey`. The Moon is feeling, instinct and what you need to feel safe, so each line is
 * about the mood the card sets. Voice is the same as the card glosses (spec §9.5): warm, present tense, framed
 * toward agency, never fatalistic, no clinical, Victorian-moralizing or religious wording. The Moon stays in a decan
 * for about 18 hours, so these read as "today", never "this week".
 */
export const MOON_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Feelings turn toward the horizon. You know you want more; now the mood is asking where to aim.",
  three_of_wands: "A hopeful, far-seeing mood. What you sent out is on its way back, with a few sails already on the horizon.",
  four_of_wands: "The mood turns festive and warm. Flowers are strung between the staves, and a bridge leads toward home.",

  // Taurus: Pentacles
  five_of_pentacles: "Feelings run thin and a little chilly. Somewhere nearby a window glows, and the warmth feels just out of reach.",
  six_of_pentacles: "The mood is generous and fair. A hand gives, a hand receives, and the scales settle evenly.",
  seven_of_pentacles: "A patient, watchful mood, like someone resting on a hoe and looking at what has been planted.",

  // Gemini: Swords
  eight_of_swords: "You may feel ringed by blades today, blindfolded and still. The ties are looser than they look.",
  nine_of_swords: "Worries get loud in the quiet hours, sitting up in the dark. Most of what the tired mind says at night softens by morning.",
  ten_of_swords: "A hard chapter has closed, and the mood is heavy and strangely light at once. The next page is blank and yours.",

  // Cancer: Cups
  two_of_cups: "Hearts tune to each other. Two cups lift, and something warm passes between them.",
  three_of_cups: "The mood wants company and laughter. Cups rise in a garden, and something small is worth celebrating.",
  four_of_cups: "Feelings turn inward and a little flat. Under the tree, a cup is quietly offered from the clouds.",

  // Leo: Wands
  five_of_wands: "A restless, scrappy mood. Staves swing in sport, and the disagreements sharpen more than they wound.",
  six_of_wands: "Confidence rises, and it is earned. A laurel rides the staff, and a crowd lines the road.",
  seven_of_wands: "A steady, high-ground mood. One staff holds against six, and only what matters is defended.",

  // Virgo: Pentacles
  eight_of_pentacles: "A quiet, absorbed mood. Bent over the bench, small careful work steadies the heart.",
  nine_of_pentacles: "You feel at ease in your own company. A garden of your own making, and a bird resting on your wrist.",
  ten_of_pentacles: "Feelings turn to roots, family and what's built to last. An old arch, and generations passing under it.",

  // Libra: Swords
  two_of_swords: "Your heart pauses while the mind weighs both sides. Blindfolded and balanced, with crossed swords held to the chest.",
  three_of_swords: "A tender place is aching. A heart beneath the rain, and feeling it is how it begins to ease.",
  four_of_swords: "The mood asks for stillness. Quiet as a carved knight at rest, gathering itself back up.",

  // Scorpio: Cups
  five_of_cups: "Grief looks at what has spilled. Two cups still stand quietly behind.",
  six_of_cups: "Old memories surface, sweet and soft. A kindness from the past may find its way to you, or you to it.",
  seven_of_cups: "Daydreams crowd in, each shinier than the last. A sky of cups, and none of them quite solid.",

  // Sagittarius: Wands
  eight_of_wands: "Feelings move fast and everything seems to line up. Wands in flight, and the end of the course in sight.",
  nine_of_wands: "You're tired and still standing. Bandaged and watchful behind your staves, with one last push in you.",
  ten_of_wands: "The mood is heavy with all you're carrying. Ten staves in the arms, and the village still ahead.",

  // Capricorn: Pentacles
  two_of_pentacles: "Emotions juggle a lot at once. Two coins loop, a swell rolls beneath, and the balance holds.",
  three_of_pentacles: "A shared, well-made mood. A mason at work, and plans passing from hand to hand.",
  four_of_pentacles: "The mood is guarded and close. A coin held tight to the chest, with the town at your back.",

  // Aquarius: Swords
  five_of_swords: "A win that settles cold. The field is yours, two figures walk away, and the sky keeps its restless edge.",
  six_of_swords: "The mood eases as the boat moves toward calmer water. The far shore is smooth and quiet ahead.",
  seven_of_swords: "A quiet, resourceful mood that prefers the clever way. Swords carried softly away from a sleeping camp.",

  // Pisces: Cups
  eight_of_cups: "Something no longer fits, and the heart knows it. A figure turns from the stacked cups toward the hills at moonrise.",
  nine_of_cups: "Contentment fills the cup. Arms folded, a full shelf behind, and nothing left to earn right now.",
  ten_of_cups: "Feelings settle into belonging. A rainbow of cups arcs over a house, and over the people who feel like home.",
};
