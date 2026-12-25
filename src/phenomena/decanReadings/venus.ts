/**
 * Venus's reading for each of the 36 decan cards: the reply under a "Venus enters the Five of Swords." post (or
 * "slips back into", when Venus is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Venus is love, beauty, pleasure and what draws affection, so each line is about affection,
 * taste and what is valued. Each line is the card's upright divinatory meaning in Waite's *Pictorial Key* (not a
 * description of the picture: no figures, objects or scenery), put in simple, plain, gently poetic words: say the
 * feeling outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme and never address the reader ("you", "your"),
 * because a line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise
 * the same as the Moon's, the Sun's and Mercury's (spec §9.5): warm, never coaching, no clinical, Victorian-moralizing
 * or religious wording. Venus takes about ten days on average to get through a decan, but retrograde loops split that
 * up: a typical stay between posts is about a week (8 to 10 days), and about a month, up to about seven weeks, when a
 * retrograde passes through. So these never say "today".
 */
export const VENUS_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Imagining a future shaped by what is loved, exploring the possibilities, and finding the courage to reach past the comfortable.",
  three_of_wands: "Affection on steady ground, a shared venture underway, and a capable friend or partner ready to lend a hand.",
  four_of_wands: "Warm harmony among the people closest, a safe place to rest, and the pleasure of enjoying together what has been finished.",

  // Taurus: Pentacles
  five_of_pentacles: "Feeling left out and overlooked, going without, and money worries that make small pleasures hard to enjoy.",
  six_of_pentacles: "Open-handed kindness, gifts given gladly and received gratefully, and the pleasure of a fair give and take.",
  seven_of_pentacles: "Weighing what love and patience have earned so far, with mixed feelings about whether the effort has been worth it.",

  // Gemini: Swords
  eight_of_swords: "Feeling held back and judged, with criticism and conflict making tenderness hard to feel.",
  nine_of_swords: "Worry and disappointment over matters of the heart, and a low mood that makes pleasure hard to enjoy.",
  ten_of_swords: "Pain, tears, and deep sadness as a relationship or a cherished hope comes to an end.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a deep affinity, with a warm feeling of union and of being understood.",
  three_of_cups: "Laughter among friends, celebration and plenty, a matter ending happily, and a gentle sense of healing.",
  four_of_cups: "Boredom and weariness with the usual pleasures, and a warm offer going unnoticed because the mind is elsewhere.",

  // Leo: Wands
  five_of_wands: "Flirtation, playful rivalry, and friendly competition, where a little friction adds energy and excitement.",
  six_of_wands: "Being admired and appreciated, good news, and a long-held hope coming true, with a happy feeling of being seen.",
  seven_of_wands: "Courage to stand up for what is loved, holding the stronger position in a disagreement or rivalry, and staying confident.",

  // Virgo: Pentacles
  eight_of_pentacles: "Care over small details, the pleasure of making something well, and a loving patience for the early, learning stage.",
  nine_of_pentacles: "Good taste, careful discernment, and quiet contentment in the comfort and security that have been earned.",
  ten_of_pentacles: "Family, home, and a steady, lasting affection, with warm satisfaction in what will be handed down.",

  // Libra: Swords
  two_of_swords: "Torn between two wants, an uneasy truce, and tender feelings held carefully, with the choice still unmade.",
  three_of_swords: "Heartbreak, a painful parting, and the sadness of missing someone, with delay and sorrow along the way.",
  four_of_swords: "Retreat, solitude, and rest for a tired heart, with quiet watchfulness while affection recovers.",

  // Scorpio: Cups
  five_of_cups: "Grief over a lost love or a lost hope, a gift that falls short of what was wanted, and something good still remaining.",
  six_of_cups: "Sweet memories, nostalgia for childhood and earlier days, and old friends or old fondness coming back.",
  seven_of_cups: "Romantic daydreams, so many tempting options, and a lot of wishful imagining, with nothing solid yet.",

  // Sagittarius: Wands
  eight_of_wands: "Swift attraction, eager messages back and forth, and growing momentum toward a happy ending.",
  nine_of_wands: "Resilience under opposition, a guarded heart, and weariness from past hurts, with a pause or delay that tests patience.",
  ten_of_wands: "Carrying a heavy load for the sake of what is loved, success with extra weight attached, and tiredness from giving so much.",

  // Capricorn: Pentacles
  two_of_pentacles: "Light-hearted fun that gets complicated, with messages to answer and small troubles interrupting the good mood.",
  three_of_pentacles: "Skilled, lovely work that is noticed and admired, shared effort that draws people closer, and growing renown.",
  four_of_pentacles: "Holding tightly to what is cherished, valuing security, and keeping affection and possessions close.",

  // Aquarius: Swords
  five_of_swords: "Winning an argument but losing goodwill, friendships strained, and a victory that brings no joy.",
  six_of_swords: "Leaving strained feelings behind, a way through hard times, and a practical step toward kinder, calmer days.",
  seven_of_swords: "Charm used to sidestep an obstacle, a hopeful attempt with an uncertain outcome, and a risk of quarrel.",

  // Pisces: Cups
  eight_of_cups: "Moving on from a love, a habit, or a pleasure that no longer satisfies, and the realization that it mattered less than thought.",
  nine_of_cups: "Warm contentment, a heartfelt wish coming true, and full enjoyment of life's pleasures.",
  ten_of_cups: "Love that feels like belonging, a happy home and close family, and a heart completely at peace.",
};
