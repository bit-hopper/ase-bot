/**
 * Saturn's reading for each of the 36 decan cards: the reply under a "Saturn enters the Five of Swords." post (or
 * "slips back into", when Saturn is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Saturn is structure, discipline, limits and what is being built to last, so each line is about
 * what holds weight and what a long, slow stretch of that card feels like. Each line is the card's upright divinatory
 * meaning in Waite's *Pictorial Key* (not a description of the picture: no figures, objects or scenery), put in simple,
 * plain, gently poetic words: say the feeling outright, never a vague figure of speech.
 *
 * The lines are IMPERSONAL: they state the card's meaning as a theme and never address the reader ("you", "your"),
 * because a line that talks to one person reads as a prediction and often will not fit the reader. Voice is otherwise
 * the same as the Moon's, the Sun's, Mercury's, Venus's, Mars's and Jupiter's (spec §9.5): warm, describes rather than
 * instructs, no clinical, Victorian-moralizing or religious wording. Saturn takes about ten months (298 days) on average
 * to get through a decan, but retrograde loops split that up: a typical stay between posts is about three and a half
 * months, and about five months, up to about a year, when a retrograde passes through. So these speak of a season or a
 * year, never of "today".
 */
export const SATURN_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Careful planning for the long term, weighing the possibilities, and the steady courage to step beyond what is comfortable.",
  three_of_wands: "Established strength, a long-running enterprise built to last, and a capable ally whose steady help is relied on.",
  four_of_wands: "Harmony and a safe place to rest, with long, hard work finished at last and enjoyed in peace.",

  // Taurus: Pentacles
  five_of_pentacles: "A long, lean stretch of want and money trouble, with the hurt of being left out and a heavy sense of limits.",
  six_of_pentacles: "Giving and receiving on fair, clear terms, steady generosity, and a dependable present prosperity.",
  seven_of_pentacles: "A long pause to weigh what patient effort has earned, with mixed feelings about slow results and dealings still to settle.",

  // Gemini: Swords
  eight_of_swords: "Restriction, harsh criticism, and conflict, with a heavy feeling of being limited by rules and by circumstance.",
  nine_of_swords: "Worry and disappointment, a long, low stretch when troubles feel heavy and hard to put down.",
  ten_of_swords: "Pain, tears, and deep sadness at a hard ending, with the loss weighing heavily for a long time.",

  // Cancer: Cups
  two_of_cups: "Love, friendship, and a deep affinity, a union that stays steady and loyal through time.",
  three_of_cups: "A matter concluded in plenty, steady merriment among friends, and the slow healing of old hurts.",
  four_of_cups: "A long stretch of weariness and boredom, with a good offer overlooked and little energy left to respond.",

  // Leo: Wands
  five_of_wands: "Competition and striving on every side, with rivalry that tests endurance and friction that builds strength.",
  six_of_wands: "Triumph and good news, a long-held hope fulfilled, and recognition that took years to earn.",
  seven_of_wands: "Courage, a stronger position held steadily through debate and competition, with a calm that comes from long preparation.",

  // Virgo: Pentacles
  eight_of_pentacles: "Skilled work and craftsmanship built through steady repetition, and patience for a preparing stage that takes its time.",
  nine_of_pentacles: "Prudence and discernment, a lasting sense of safety, and the settled satisfaction of years of accomplishment.",
  ten_of_pentacles: "Family, home, and a legacy meant to pass through generations, with gains made secure by long planning.",

  // Libra: Swords
  two_of_swords: "A truce held in careful balance for a long while, tender feelings kept in check, and a decision put off.",
  three_of_swords: "Separation and absence, a painful break, and a sorrow that lingers through long delays.",
  four_of_swords: "Retreat, solitude, and a long, watchful rest, with time set apart to restore what has been worn down.",

  // Scorpio: Cups
  five_of_cups: "Grief and regret over a loss, an inheritance or result that falls short of hopes, and something still left to build on.",
  six_of_cups: "Memories, nostalgia for childhood, and a long look back at the past, with old ties felt strongly.",
  seven_of_cups: "Imagination, daydreams, and many wishes, with nothing solid yet and a slow sorting of what is real from what is not.",

  // Sagittarius: Wands
  eight_of_wands: "Swift progress and messages arriving quickly, with momentum toward a happy end that long preparation has made possible.",
  nine_of_wands: "Strength and resilience under opposition, worn stamina that still holds, and a pause or delay that drags on.",
  ten_of_wands: "A heavy load of work and responsibility carried for a long time, with success that comes with a weight attached.",

  // Capricorn: Pentacles
  two_of_pentacles: "Playfulness tangled with complications, messages to answer, and a steady run of small troubles.",
  three_of_pentacles: "Skilled trade done to a high standard, recognition that comes with proven results, and renown built slowly over time.",
  four_of_pentacles: "Security and a firm hold on what is owned, with an inheritance guarded and a cautious feeling about letting any of it go.",

  // Aquarius: Swords
  five_of_swords: "A hollow win, loss of standing with others, and a victory whose cost is felt over a long season.",
  six_of_swords: "A slow passage out of hard times, a practical step at a time, and a gradual move toward steadier ground.",
  seven_of_swords: "A careful scheme or attempt, hope mixed with uncertainty, and a risk of quarrel.",

  // Pisces: Cups
  eight_of_cups: "A long, deliberate move away from what no longer satisfies, because it matters less than once thought.",
  nine_of_cups: "Contentment and a wish fulfilled, a deep, settled satisfaction with what has been built over the years.",
  ten_of_cups: "Love, belonging, and a lasting home, with a heart at rest in what took years to build.",
};
