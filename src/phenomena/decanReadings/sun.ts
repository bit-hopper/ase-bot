/**
 * The Sun's reading for each of the 36 decan cards: the reply under a "The Sun enters the Five of Swords." post.
 * Keyed by `DecanEntry.cardKey`. The Sun is identity, vitality and the self at center stage, so each line is about
 * how the card colors your sense of self and where your energy goes. Each line is the card's upright divinatory
 * meaning in Waite's *Pictorial Key* (not a description of the picture: no figures, objects or scenery), put in simple,
 * plain, gently poetic words: say the feeling outright, never a vague figure of speech. Same voice as the Moon's
 * (spec §9.5): warm, present tense, describing the feeling and never coaching, no clinical, Victorian-moralizing or
 * religious wording. The Sun stays in a decan for about ten days, so these never say "today" and never describe a
 * passing mood, and each line reads true whether the Sun "enters" the card or "slips back into" it.
 */
export const SUN_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "You have a lot going for you, and you feel a little sad anyway. Your sense of self holds gladness and sadness together without choosing one.",
  three_of_wands: "You feel strong and well established. Your energy goes into your work and your plans, and a capable ally is ready to help.",
  four_of_wands: "You feel calm and safe. Things are in harmony, your energy can rest, and you enjoy the work you have finished.",

  // Taurus: Pentacles
  five_of_pentacles: "You feel left out and short of what you need. Money troubles weigh on you, and your sense of worth feels shaky.",
  six_of_pentacles: "You feel generous and well provided for. Giving and receiving both come easily, and sharing what you have makes you feel rich.",
  seven_of_pentacles: "You feel unsure whether your hard work has paid off. You weigh what you put in against what you got back, and the answer feels mixed.",

  // Gemini: Swords
  eight_of_swords: "You feel held back and judged by others. Limits and conflict press on your confidence, and a crisis makes it hard to feel free.",
  nine_of_swords: "You feel worried and disappointed. Your mood is low, your energy is thin, and you have a hard time seeing the bright side.",
  ten_of_swords: "You feel deeply hurt and sad. A hard chapter has ended, tears come easily, and you have little energy left.",

  // Cancer: Cups
  two_of_cups: "You feel deeply connected to someone. Love and friendship feel natural, and being together makes you feel more fully yourself.",
  three_of_cups: "You feel merry and glad to share your joy. A matter has ended well, there is plenty to enjoy, and old hurts are healing.",
  four_of_cups: "You feel weary and bored, caught up in your own thoughts. Little interests you, and a good offer may go unnoticed.",

  // Leo: Wands
  five_of_wands: "You feel competitive and eager to prove yourself. Striving against others stirs up your energy, and the friction feels more exciting than hostile.",
  six_of_wands: "You feel triumphant and proud of who you are. Good news arrives, and what you hoped for comes true.",
  seven_of_wands: "You feel brave and sure of your ground. Your energy goes into standing firm in a debate or a contest, and you hold the stronger position.",

  // Virgo: Pentacles
  eight_of_pentacles: "You feel patient and dedicated. Your energy goes into building real skill, and you are content to still be learning.",
  nine_of_pentacles: "You feel accomplished and secure. Careful judgment has kept you safe, and you are comfortable being on your own.",
  ten_of_pentacles: "You feel settled and part of a family. Your energy goes into lasting things, and building something to pass on feels deeply satisfying.",

  // Libra: Swords
  two_of_swords: "You feel evenly balanced between two sides. A truce holds, your tender feelings are guarded, and you hold off on choosing.",
  three_of_swords: "You feel sorrow over being apart from someone. A separation, a delay or a break between you hurts, and it drains your energy.",
  four_of_swords: "You feel a need to withdraw. Your energy wants solitude and rest, and you stay quietly watchful while you recover.",

  // Scorpio: Cups
  five_of_cups: "You feel grief over what was lost. Part of it is gone, but part of it remains, and what came to you is less than you hoped for.",
  six_of_cups: "You feel nostalgic and warm toward your past. Childhood memories are near, and you think fondly of who you used to be.",
  seven_of_cups: "You feel dreamy and full of ideas. Your imagination runs wild with possibilities, though none of them is real yet.",

  // Sagittarius: Wands
  eight_of_wands: "You feel quick and full of momentum. Messages come fast, your energy has somewhere to go, and things head toward a happy end.",
  nine_of_wands: "You feel tired but tough. Others push back and things are delayed, yet your strength holds and you stay steady.",
  ten_of_wands: "You feel weighed down. Your success comes with a heavy load, and most of your energy goes into carrying it.",

  // Capricorn: Pentacles
  two_of_pentacles: "You feel playful and light, even as complications crop up. Your energy goes into answering messages and handling small troubles.",
  three_of_pentacles: "You feel skilled and sure of your worth. Your trade is noticed, and you are building a name people respect.",
  four_of_pentacles: "You feel secure and want to keep what is yours. Your energy goes into holding on tightly, to what you earned and to what was passed down to you.",

  // Aquarius: Swords
  five_of_swords: "You feel let down by a win that cost too much. You came out ahead, but you lost standing with others, and your pride feels empty.",
  six_of_swords: "You feel relieved and steadier. There is a way through the trouble, and a sensible, practical step is within reach.",
  seven_of_swords: "You feel hopeful but uncertain about something you are attempting. You can't tell how it will turn out, and you sense tension that could turn into a quarrel.",

  // Pisces: Cups
  eight_of_cups: "You feel ready to move on. What you were chasing matters less than you thought, and letting it go makes you feel lighter.",
  nine_of_cups: "You feel deeply satisfied. A wish of yours has come true, and you are happy with who you are and what you have.",
  ten_of_cups: "You feel at home in your own heart. Love and belonging surround you, and you feel whole and at peace.",
};
