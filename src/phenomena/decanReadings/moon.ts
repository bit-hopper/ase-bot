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
  three_of_wands: "A hopeful, far-seeing mood. What you sent out is on its way back, so keep watching the horizon.",
  four_of_wands: "Emotions settle into something festive and warm. A good time to gather your people and enjoy what you've built.",

  // Taurus: Pentacles
  five_of_pentacles: "Feelings run thin and a little chilly. Let someone in; the warm door is nearer than it looks.",
  six_of_pentacles: "The mood is generous and fair-minded. Give where it's needed, accept where it's offered, and let it flow both ways.",
  seven_of_pentacles: "A patient, watchful mood. You've planted something, and waiting well is part of the work.",

  // Gemini: Swords
  eight_of_swords: "You may feel boxed in, but the ties are looser than they seem. Take one small step and notice how much room there is.",
  nine_of_swords: "Worries get loud in the quiet hours. Be kind to a tired mind; most of what it says at night softens by morning.",
  ten_of_swords: "A hard chapter has closed, and the mood is heavy and strangely light at once. The next page is blank and yours.",

  // Cancer: Cups
  two_of_cups: "Hearts tune to each other. Reach toward someone with honesty and see what meets you halfway.",
  three_of_cups: "The mood wants company, laughter and a shared table. Celebrate something, even something small.",
  four_of_cups: "Feelings turn inward and a little flat. Look up from the cup in your hands; something is being offered.",

  // Leo: Wands
  five_of_wands: "A restless, scrappy mood. Disagreements can sharpen rather than wound when everyone gets their say.",
  six_of_wands: "Confidence rises, and you've earned it. Let yourself be seen and take the applause.",
  seven_of_wands: "Hold your ground from a steady place. You don't have to defend everything, only what matters.",

  // Virgo: Pentacles
  eight_of_pentacles: "A quiet, absorbed mood. Small, careful work feels soothing; let your hands steady your heart.",
  nine_of_pentacles: "You feel self-possessed and at ease in your own company. Enjoy what you've made, and the peace that comes with it.",
  ten_of_pentacles: "Feelings turn to roots, family and what's built to last. Notice what you're glad to be a part of.",

  // Libra: Swords
  two_of_swords: "Your heart is on pause while the mind weighs both sides. It's fine to stay at the crossroads a little longer.",
  three_of_swords: "A tender place is aching. Let it be felt; that's how it begins to ease.",
  four_of_swords: "The mood asks for stillness. Rest isn't a detour today; it's how you gather yourself back up.",

  // Scorpio: Cups
  five_of_cups: "Grief looks at what's spilled. Feel it fully, then turn around: some cups are still standing behind you.",
  six_of_cups: "Old memories surface, sweet and soft. A kindness from the past may find its way to you, or you to it.",
  seven_of_cups: "Daydreams crowd in, each shinier than the last. Enjoy them, then ask which one you'd actually walk toward.",

  // Sagittarius: Wands
  eight_of_wands: "Feelings move fast and everything seems to line up. Ride the momentum while it lasts.",
  nine_of_wands: "You're tired and still standing. One last push is in you, and so is the right to rest after it.",
  ten_of_wands: "The mood is heavy with everything you're carrying. Check which of it is really yours, and set something down.",

  // Capricorn: Pentacles
  two_of_pentacles: "Emotions juggle a lot at once. Stay light on your feet and let the rhythm carry you.",
  three_of_pentacles: "A collaborative, well-made mood. Feelings flow best when you build something alongside others.",
  four_of_pentacles: "The mood is guarded and protective. Safety is a good instinct; just don't let it turn into a closed fist.",

  // Aquarius: Swords
  five_of_swords: "Nerves fray and winning feels hollow. Before you push the argument further, ask what it would cost.",
  six_of_swords: "The mood eases as you move toward calmer water. Leave what you can't carry behind and keep going.",
  seven_of_swords: "A quiet, resourceful mood that prefers the clever route. Trust the instinct, and make sure you'd still be proud of the shortcut.",

  // Pisces: Cups
  eight_of_cups: "Something no longer fits, and the heart knows it. Walking away today can be a step toward something truer.",
  nine_of_cups: "Contentment fills the cup. Savor what's good right now; you don't need to earn it again.",
  ten_of_cups: "Feelings settle into belonging. A good time to be with the people who feel like home.",
};
