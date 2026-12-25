/**
 * Uranus's reading for each of the 36 decan cards: the reply under a "Uranus enters the Five of Swords." post (or
 * "slips back into", when Uranus is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Uranus is the unexpected, awakening, reinvention and the break from the pattern, so each line is
 * about what a long stretch of change and surprise looks like inside that card. Each line is the card's upright
 * divinatory meaning in Waite's *Pictorial Key* (not a description of the picture: no figures, objects or scenery), put
 * in simple, plain, gently poetic words: say the feeling outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme and never address the reader ("you", "your"),
 * because a line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise
 * the same as the Moon's, the Sun's, Mercury's, Venus's, Mars's, Jupiter's and Saturn's (spec §9.5): warm, describes
 * rather than instructs, no clinical, Victorian-moralizing or religious wording. Uranus takes about 2.3 years on average
 * to get through a decan, but retrograde loops split that up: a typical stay between posts is about 196 days (about six
 * and a half months), and up to about 2.1 years at the 90th percentile. Every Uranus visit includes a retrograde, so
 * there is no separate retrograde figure. So these speak of "these years", never of "today".
 */
export const URANUS_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Plans that keep changing as new possibilities appear, and the courage to step beyond what is comfortable and familiar.",
  three_of_wands: "Established strength, an enterprise growing in unexpected ways, and a capable ally whose help comes from an unusual direction.",
  four_of_wands: "Harmony, a safe place to rest, and finished work enjoyed in unplanned ways, with a sense of belonging that is reinvented over these years.",

  // Taurus: Pentacles
  five_of_pentacles: "Want and money trouble, with the hurt of feeling left out, and help turning up from places nobody expected.",
  six_of_pentacles: "Generosity and gifts, giving and receiving in unconventional ways, and a present prosperity that comes from a surprising source.",
  seven_of_pentacles: "Weighing what effort has earned, with business and barter taking unusual turns and results looking different from what was hoped.",

  // Gemini: Swords
  eight_of_swords: "Restriction, harsh criticism, and conflict, with a restless urge to break free and a sudden sense that the limits are not as fixed as they seem.",
  nine_of_swords: "Worry and disappointment, a low stretch of racing thoughts, with troubles that appear suddenly and feel hard to explain.",
  ten_of_swords: "Pain, tears, and deep sadness at a sudden ending, with the shock of the loss felt through these years.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a strong affinity, a union that is unexpected and does not follow the usual pattern.",
  three_of_cups: "Merriment, a matter concluded in plenty, and a healing joy found in unexpected company.",
  four_of_cups: "Weariness and boredom with all that is familiar, while a surprising offer goes unnoticed.",

  // Leo: Wands
  five_of_wands: "Competition and striving on all sides, with sudden clashes and friction that becomes a source of fresh, original energy.",
  six_of_wands: "Triumph and good news, a hope fulfilled in an unexpected way, and success that comes from doing things differently.",
  seven_of_wands: "Courage and a stronger position, held in debate and competition with an original view that few others share.",

  // Virgo: Pentacles
  eight_of_pentacles: "Skilled work and craftsmanship in a preparing stage, with old methods giving way to new, inventive ones.",
  nine_of_pentacles: "Prudence, discernment, and a sense of safety and accomplishment, with freedom and independence valued above convention.",
  ten_of_pentacles: "Family, home, and lasting gain, with inheritance and old family patterns reshaped into something new over these years.",

  // Libra: Swords
  two_of_swords: "A truce in careful balance, tender feelings handled with care, and nothing decided, as sudden shifts keep the situation unsettled.",
  three_of_swords: "Separation and absence, sorrow at a sudden rupture, and delay in coming to terms with the shock.",
  four_of_swords: "Retreat, solitude, and watchful rest, a quiet time apart when old ways of thinking slowly change.",

  // Scorpio: Cups
  five_of_cups: "Loss and regret over hopes that fell short, with something still left and unexpected possibilities appearing.",
  six_of_cups: "Memories, childhood, and nostalgia for the past, with old moments seen in a new light and an unexpected new acquaintance.",
  seven_of_cups: "Imagination, daydreams, and many unusual wishes, with nothing solid yet and a restless pull toward what is new.",

  // Sagittarius: Wands
  eight_of_wands: "Swiftness and sudden messages, with momentum toward a happy end that comes faster than expected.",
  nine_of_wands: "Strength and resilience under opposition, with a pause or delay, and steadiness through years when everything keeps changing.",
  ten_of_wands: "A heavy load of work and responsibility, with success that has a weight attached and demands that shift without warning.",

  // Capricorn: Pentacles
  two_of_pentacles: "Playfulness mixed with complications, messages to answer, and small troubles that arrive from unexpected places.",
  three_of_pentacles: "Skilled trade, recognition, and growing renown, earned through original methods and fresh ideas.",
  four_of_pentacles: "Security, holding on to what is owned, and inheritance, with an uneasy pull between keeping things the same and breaking free.",

  // Aquarius: Swords
  five_of_swords: "A hollow win and a loss of standing with others, in a quarrel where the rules keep changing.",
  six_of_swords: "A way through hard times, a practical solution, and a passage to calmer days by an unexpected means.",
  seven_of_swords: "A scheme or attempt, hope mixed with uncertainty, and a risk of quarrel, with unconventional methods and plans made up as things go.",

  // Pisces: Cups
  eight_of_cups: "Moving on from a matter that now matters less than once thought, in a sudden break from the old pattern.",
  nine_of_cups: "Contentment and a wish fulfilled, with a satisfaction that comes in an unexpected form and feels partly like surprise.",
  ten_of_cups: "Love, belonging, and a happy home, with the heart at rest in a way of life that is far from conventional.",
};
