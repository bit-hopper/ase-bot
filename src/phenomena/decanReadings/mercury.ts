/**
 * Mercury's reading for each of the 36 decan cards: the reply under a "Mercury enters the Five of Swords." post (or
 * "slips back into", when Mercury is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Mercury is thought, speech, messages and how you connect the dots, so each line is about words
 * and the mind. Same voice as the Moon's and the Sun's (spec §9.5); evocative is welcome. Mercury stays in a decan from
 * about ten days to a few weeks, so these never say "today".
 */
export const MERCURY_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Your thoughts lean toward the horizon. Say the plan out loud; a vision becomes real the moment it has words.",
  three_of_wands: "Messages you sent are finding their way back. Watch the horizon for replies, offers and news from far off.",
  four_of_wands: "Conversation turns warm and easy. Good talk around a full table is the best kind of news.",

  // Taurus: Pentacles
  five_of_pentacles: "Your words may come out thin when resources feel thin. Ask plainly for what you need; people can't offer what they can't hear.",
  six_of_pentacles: "Words are currency, and you spend them fairly. Listen as generously as you speak, and let the exchange run both ways.",
  seven_of_pentacles: "You weigh your ideas like a gardener checking the rows. Slow thinking is worth more than quick answers here.",

  // Gemini: Swords
  eight_of_swords: "Your thoughts circle the same few walls. Write them down, say them to someone, and watch a door appear.",
  nine_of_swords: "The mind runs its late-night laps, rehearsing every way things could go wrong. Most of it is weather, and weather passes.",
  ten_of_swords: "An old story reaches its last line. Close the book on it, and let the next sentence be a new one.",

  // Cancer: Cups
  two_of_cups: "Two minds meet in the middle and find the same wavelength. Say what you really mean, and listen the same way.",
  three_of_cups: "Good stories fly around the table. Share your news, trade your laughter, and let words be a celebration.",
  four_of_cups: "Your thoughts drift inward and the usual chatter loses its flavor. Lift your eyes; a message or an offer is waiting to be noticed.",

  // Leo: Wands
  five_of_wands: "Ideas collide and sparks fly. Spirited debate sharpens your thinking when everyone argues for the answer, not against each other.",
  six_of_wands: "Your words land and people listen. Speak with confidence, and give credit where it's shared.",
  seven_of_wands: "You defend your ideas from the high ground. Pick the points that matter and let the small objections pass.",

  // Virgo: Pentacles
  eight_of_pentacles: "Your mind loves the fine print. Careful drafts, patient edits and well-chosen words pay you back.",
  nine_of_pentacles: "You think best in your own company. A quiet room, a good book and an unhurried mind are a kind of luxury.",
  ten_of_pentacles: "Your words are building something meant to last. Write it down, document it, and pass on what you've learned.",

  // Libra: Swords
  two_of_swords: "Two arguments sit in perfect balance. Pause the verdict until you've listened closely to which one you keep returning to.",
  three_of_swords: "A hard truth needs saying, or hearing. Let it be spoken gently and heard fully; clarity hurts first and helps after.",
  four_of_swords: "Your mind asks for quiet. Step back from the noise, let your thoughts settle like silt, and clarity follows.",

  // Scorpio: Cups
  five_of_cups: "You keep replaying what was said and what wasn't. Say the missing words, then look at the conversations still open to you.",
  six_of_cups: "Old letters, old songs and old friends come calling. A voice from the past has something good to tell you.",
  seven_of_cups: "Ideas multiply faster than you can sort them. Jot them all down, then choose the one that can stand on its own.",

  // Sagittarius: Wands
  eight_of_wands: "Messages fly and answers come fast. Move quickly, keep it clear, and let the momentum do the talking.",
  nine_of_wands: "You're weary of explaining, but the last stretch is near. One more clear word, then rest.",
  ten_of_wands: "Too many threads, too many replies. Pick which conversations are really yours to carry and let the others go quiet.",

  // Capricorn: Pentacles
  two_of_pentacles: "You're switching between topics with real skill. Keep your notes tidy and let your plans bend where they need to.",
  three_of_pentacles: "Minds work together and something well-made takes shape. Share your drafts, welcome the edits, and build it as a group.",
  four_of_pentacles: "You guard your words as carefully as your savings. Discretion is a gift; just keep a window open for fresh ideas.",

  // Aquarius: Swords
  five_of_swords: "A sharp exchange leaves little to celebrate. Choose words that win understanding, not just the point.",
  six_of_swords: "Your thoughts move toward calmer waters. Leave the noisy conversation behind and follow the quieter, clearer one.",
  seven_of_swords: "You find the clever phrasing, the workaround, the angle no one saw coming. Be sure they're words you'd stand behind.",

  // Pisces: Cups
  eight_of_cups: "Words that no longer fit fall away. Let the old script go, and say something truer in a quieter voice.",
  nine_of_cups: "Your thoughts are content and full. Say thank you, say what you've wished for, and let the words be warm.",
  ten_of_cups: "Conversation feels like coming home. Words at the family table carry more love than they seem to.",
};
