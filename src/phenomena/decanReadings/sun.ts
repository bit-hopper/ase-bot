/**
 * The Sun's reading for each of the 36 decan cards: the reply under a "The Sun enters the Five of Swords." post.
 * Keyed by `DecanEntry.cardKey`. The Sun is identity, vitality and the self at center stage, so each line is about
 * how the card colors a sense of self and where energy goes. Each line is the card's upright divinatory meaning in
 * Waite's *Pictorial Key* (not a description of the picture: no figures, objects or scenery), put in simple, plain,
 * gently poetic words: say the feeling outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme, as a list of ideas, and never address the
 * reader ("you", "your"), because a line that talks to one person reads as a prediction and often will not fit the
 * reader. Voice is otherwise the same as the Moon's (spec §9.5): warm, never coaching, no clinical,
 * Victorian-moralizing or religious wording. The Sun stays in a decan for about ten days, so these never say "today"
 * and never describe a passing mood, and each line reads true whether the Sun "enters" the card or "slips back into"
 * it.
 */
export const SUN_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Planning the future, exploring possibilities, and finding the courage to step beyond the comfort zone.",
  three_of_wands: "Confidence built on steady strength, a venture in motion, and a capable ally lending a hand.",
  four_of_wands: "Harmony, a safe place to rest, and the simple pleasure of finished work.",

  // Taurus: Pentacles
  five_of_pentacles: "Money worries, going without, and a shaky sense of worth that comes from feeling left out.",
  six_of_pentacles: "Generosity, gifts freely given and gratefully received, and the comfort of having enough to share.",
  seven_of_pentacles: "Weighing what effort has earned, with mixed feelings about whether the work has paid off.",

  // Gemini: Swords
  eight_of_swords: "Feeling restricted and criticized, with conflict and crisis making freedom hard to feel.",
  nine_of_swords: "Worry, disappointment, and a low stretch when energy runs thin and the bright side is hard to see.",
  ten_of_swords: "Pain, tears, and deep sadness as a hard chapter ends, with little energy left.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a deep connection that brings out a fuller sense of self.",
  three_of_cups: "Merriment and plenty, joy meant to be shared, a matter ended well, and old hurts healing.",
  four_of_cups: "Weariness, boredom, and a good offer going unnoticed while attention turns inward.",

  // Leo: Wands
  five_of_wands: "Competition and striving, a drive to prove worth, and friction that feels more exciting than hostile.",
  six_of_wands: "Triumph, good news, and a long-held hope coming true, with the pride that goes with it.",
  seven_of_wands: "Courage, holding the stronger position, and the confidence to stand firm in a debate or contest.",

  // Virgo: Pentacles
  eight_of_pentacles: "Patient craftsmanship, skill growing with practice, and contentment at being still in the learning stage.",
  nine_of_pentacles: "Prudence, good judgment, and the quiet security of having accomplished a good deal.",
  ten_of_pentacles: "Family, home, and a legacy built to last, with deep satisfaction in having something to pass on.",

  // Libra: Swords
  two_of_swords: "A truce, a careful balance between two sides, tender feelings kept guarded, and nothing decided yet.",
  three_of_swords: "Separation, absence, a break between people, and the sorrow and delay that come with it.",
  four_of_swords: "Retreat, solitude, and rest, with quiet watchfulness while energy recovers.",

  // Scorpio: Cups
  five_of_cups: "Grief over a loss, with something still remaining, and a gift or inheritance that falls short of what was hoped.",
  six_of_cups: "Nostalgia, childhood memories, and a fond look back at earlier days and earlier selves.",
  seven_of_cups: "Imagination, daydreams, and a wealth of possibilities, none of them solid yet.",

  // Sagittarius: Wands
  eight_of_wands: "Swiftness, quick messages, and momentum carrying things toward a happy end.",
  nine_of_wands: "Strength under opposition, resilience through weariness, and a pause or delay that tests staying power.",
  ten_of_wands: "A heavy load, success that comes with extra weight, and energy spent on carrying it all.",

  // Capricorn: Pentacles
  two_of_pentacles: "Playfulness and a light touch, alongside complications, messages to answer, and small troubles.",
  three_of_pentacles: "Skilled work getting noticed, a good name growing, and confidence in what the work is worth.",
  four_of_pentacles: "Security, holding tightly to what has been earned, and keeping what was passed down.",

  // Aquarius: Swords
  five_of_swords: "A win that costs too much, standing lost with others, and a victory that feels empty.",
  six_of_swords: "A way through trouble, a sense of relief, and a sensible, practical step toward calmer days.",
  seven_of_swords: "A plan or attempt, hope mixed with uncertainty, and a risk that tension turns into a quarrel.",

  // Pisces: Cups
  eight_of_cups: "Moving on, as something once chased matters less than it seemed, and letting go brings a lighter feeling.",
  nine_of_cups: "Contentment, a wish come true, and a deep satisfaction with life as it is.",
  ten_of_cups: "A heart at rest, with love, belonging, and the peaceful feeling of home.",
};
