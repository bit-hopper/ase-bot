/**
 * Mars's reading for each of the 36 decan cards: the reply under a "Mars enters the Five of Swords." post (or
 * "slips back into", when Mars is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Mars is drive, desire, courage and where you push forward, so each line is about energy and
 * will. Same voice as the others (spec §9.5): evocative, and it describes rather than instructs (no coping-skill
 * advice). Mars stays in a decan about two weeks (much longer around a retrograde), so these never say "today".
 */
export const MARS_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Your drive picks a direction and plants a flag. Hold the map in one hand and the match in the other.",
  three_of_wands: "Your effort has set sail and is crossing open water. Hold steady; what you launched is on course.",
  four_of_wands: "The fire settles into a hearth. Rest your strong arms, let the work be admired, and enjoy the roof you raised.",

  // Taurus: Pentacles
  five_of_pentacles: "Your strength runs low when the cupboard is bare. Keep walking toward the lit window; a warm room gives it back.",
  six_of_pentacles: "Your strength is put to fair use. Lend a hand where it's needed, and take one when you need it.",
  seven_of_pentacles: "You stop swinging and wait for the field to answer. Drive learns its patience in the slow season.",

  // Gemini: Swords
  eight_of_swords: "Your drive is bound by threads you can still reach. One decisive step loosens more than it seems to.",
  nine_of_swords: "Restless energy turns on itself in the dark. Daylight gives it somewhere to go.",
  ten_of_swords: "The last of the fight has left you, and the blades lie spent. In the hush, a thin line of dawn is already on the horizon.",

  // Cancer: Cups
  two_of_cups: "Two forces meet and choose to move together. Strength is at its best when it's shared.",
  three_of_cups: "Fire becomes festival. Your energy is best spent on the dance floor and around a table full of friends.",
  four_of_cups: "Your drive sits still, staring at what's already in hand. Lift your gaze; something worth chasing is within reach.",

  // Leo: Wands
  five_of_wands: "Every direction holds a challenger, and each one sharpens you. Play hard, play fair, and enjoy the spar.",
  six_of_wands: "Your push is rewarded and the crowd sees it. Ride in with your head high and your hands open.",
  seven_of_wands: "You hold the high ground against all comers. Stand where you are strong, and meet each challenge one at a time.",

  // Virgo: Pentacles
  eight_of_pentacles: "Your drive narrows to a point: the next careful stroke. Skill is built in hours nobody sees.",
  nine_of_pentacles: "You've earned the quiet garden. Walk it with the confidence of someone who built it, at your own pace.",
  ten_of_pentacles: "Your effort turns into something that outlasts the effort. Build for the ones who'll stand on it.",

  // Libra: Swords
  two_of_swords: "Your drive holds its breath, blades crossed and eyes closed. Stillness is a choice; when you move, you'll know.",
  three_of_swords: "A sharp ache cuts through the urge to push on. What's been opened can finally begin to heal.",
  four_of_swords: "The fighter lays the sword down. Strength goes quiet for a while, gathering itself for the next morning.",

  // Scorpio: Cups
  five_of_cups: "Your energy lingers over what's been spilled. The road beyond the bridge is still open, and it's yours to take.",
  six_of_cups: "Old strength returns as a gift. A memory of your younger courage walks beside you for a while.",
  seven_of_cups: "A dozen fires, all tempting. Your drive is worth more spent on one than scattered across all of them.",

  // Sagittarius: Wands
  eight_of_wands: "Everything is in flight. Your aim is steady, your timing sharp, and momentum is on your side.",
  nine_of_wands: "Bruised, wary and still standing. One last stand is in you, and the finish is closer than it feels.",
  ten_of_wands: "You've taken on too much, and the load shows in your shoulders. Strength includes knowing which burden to put down.",

  // Capricorn: Pentacles
  two_of_pentacles: "You keep your balance by never standing still. Energy flows in rhythm: push, shift, catch, release.",
  three_of_pentacles: "Your strength joins other people's skill, and something sturdy rises from many hands.",
  four_of_pentacles: "You dig in and guard what you've gathered. Hold firm; just remember that a fortress with no door is only a wall.",

  // Aquarius: Swords
  five_of_swords: "The field is yours and the swords are in your arms, while the ones you beat walk away with their backs turned. A win has a long shadow.",
  six_of_swords: "You pull away from the fray with what matters most. The water ahead is quieter, and the oar is in your hands.",
  seven_of_swords: "You move quietly, with a plan up your sleeve. Craft can open the door; where it leads is up to you.",

  // Pisces: Cups
  eight_of_cups: "You turn your back on the full cups and walk into the hills. Sometimes courage is the decision to leave.",
  nine_of_cups: "Strength rests easy, arms crossed, satisfied. You've earned this ease, so sit in it fully.",
  ten_of_cups: "The long road leads home. The fire that drove you becomes the hearth you gather around.",
};
