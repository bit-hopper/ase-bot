/**
 * Jupiter's reading for each of the 36 decan cards: the reply under a "Jupiter enters the Five of Swords." post (or
 * "slips back into", when Jupiter is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Jupiter is growth, generosity, optimism and the wide view, so each line is about expansion and
 * what a season of plenty or perspective looks like. Same voice as the others (spec §9.5): evocative, and it describes
 * rather than instructs. Jupiter stays in a decan about four months, so these speak of a season, never of "today".
 */
export const JUPITER_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Your horizon widens, and the world has more room in it than the plan you came in with.",
  three_of_wands: "Ships come home laden. What you sent into the distance returns larger, carrying more than you gave it.",
  four_of_wands: "Abundance comes in blossoms and open doors. The season is generous toward gatherings, homecomings and the people who hold you.",

  // Taurus: Pentacles
  five_of_pentacles: "Even in a lean season, generosity finds the window. Help arrives from a direction you weren't watching.",
  six_of_pentacles: "Giving is the season's gift. What leaves your hands returns multiplied, like a river feeding the fields it passes.",
  seven_of_pentacles: "A long harvest takes its time. The growth you can't see yet is still growth.",

  // Gemini: Swords
  eight_of_swords: "A narrow place can teach a wide lesson. What feels like walls is also a map of where the doors are.",
  nine_of_swords: "At night, thoughts swell beyond all proportion. The wide view returns with the day, and with it a better sense of scale.",
  ten_of_swords: "A long chapter closes, and the page it was written on is wider than the story. The ending is only one corner of the view.",

  // Cancer: Cups
  two_of_cups: "Generosity meets generosity, and neither side keeps score. The bond grows by what's given freely.",
  three_of_cups: "The party runs long and the toasts are warm. Joy swells to fill the garden, and there's always room for one more in the circle.",
  four_of_cups: "Plenty is within reach, though your attention is elsewhere. A gift is waiting for you to turn your head.",

  // Leo: Wands
  five_of_wands: "Many voices, many goals, all of them growing. The scrimmage is large but friendly, and everyone leaves a little bigger.",
  six_of_wands: "Success arrives in a procession, a laurelled rider and a crowd lining the road, the applause a thank-you from everyone you've lifted.",
  seven_of_wands: "You hold the hill with room to spare. Your stance is generous, and your confidence leaves space for others to stand beside you.",

  // Virgo: Pentacles
  eight_of_pentacles: "Mastery widens one hour at a time. The craft you practice now is the one that carries you far.",
  nine_of_pentacles: "Abundance on your own terms: a vineyard you grew, a falcon at rest on your wrist, and a quiet afternoon that feels like plenty.",
  ten_of_pentacles: "Generations stack like orchards. What you build is meant to feed people you'll never meet.",

  // Libra: Swords
  two_of_swords: "Two blades held in perfect balance, like scales that won't tip, while the long view gathers. The answer comes from higher up than the argument.",
  three_of_swords: "Sorrow carries a lesson that grows with time. The heartbreak is real, and so is the deeper understanding it opens.",
  four_of_swords: "A restful season, a wide and quiet hall. Stillness is where large things get ready.",

  // Scorpio: Cups
  five_of_cups: "Grief fills the near distance, and it deserves its time. Past the bridge, the horizon is still wide.",
  six_of_cups: "Old gifts keep giving. A kindness from years ago returns with interest, wearing a familiar face.",
  seven_of_cups: "Each dream grows bigger than the one before, and every cup shimmers. It's a season rich enough in options to wander through them.",

  // Sagittarius: Wands
  eight_of_wands: "Great distances close quickly. Plans leap forward, journeys open, and the world unrolls like a map.",
  nine_of_wands: "A long road behind you, a bright finish ahead. You know more than you did at the start, and it shows in how you stand.",
  ten_of_wands: "Large ambitions carry large loads. The weight measures what you're building, and strong shoulders can share it.",

  // Capricorn: Pentacles
  two_of_pentacles: "Opportunities come in pairs, and you tend both with an easy hand. Growth favors the one who can bend without spilling.",
  three_of_pentacles: "Great works are made by many hands, and yours is one of them. The season favors ambitious builds and generous partners.",
  four_of_pentacles: "The coins are held close, one on the crown, one at the chest, two underfoot. There's real comfort in what's secure, and a generous season still has room for company.",

  // Aquarius: Swords
  five_of_swords: "A quarrel fills the field, and the wide view shrinks it to size. What felt like the whole world is one afternoon in a long life.",
  six_of_swords: "The boat moves toward a broader shore. Leaving is also arriving, and the sea itself is part of the journey.",
  seven_of_swords: "A clever step, taken with a wide eye on where it leads, five swords carried lightly and two left standing in the ground.",

  // Pisces: Cups
  eight_of_cups: "You leave the cups behind for the mountain. Something larger than comfort is calling, and you can hear it.",
  nine_of_cups: "The wish is granted with room to spare. Joy overflows the cup, and it's meant to be passed around.",
  ten_of_cups: "The rainbow, the home, the family: everything the long road promised. The season is full to its edges.",
};
