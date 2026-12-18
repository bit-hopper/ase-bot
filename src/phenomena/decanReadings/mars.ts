/**
 * Mars's reading for each of the 36 decan cards: the reply under a "Mars enters the Five of Swords." post (or
 * "slips back into", when Mars is retrograde, so every line has to read true whichever way it arrived). Keyed by
 * `DecanEntry.cardKey`. Mars is drive, desire, courage and where you push forward, so each line is about energy and
 * will. Same voice as the others (spec §9.5): evocative, and it describes rather than instructs (no coping-skill
 * advice). Mars stays in a decan about two weeks (much longer around a retrograde), so these never say "today".
 */
export const MARS_DECAN_READINGS: Record<string, string> = {
  // Aries: Wands
  two_of_wands: "Your drive picks a direction and plants a flag. A globe in one hand, a staff in the other.",
  three_of_wands: "Your effort has set sail and is crossing open water. The one who launched it watches from the cliff.",
  four_of_wands: "The fire settles into a hearth. Strong arms rest under a canopy of leaves, and the work is admired from a bridge.",

  // Taurus: Pentacles
  five_of_pentacles: "Your strength runs low when the cupboard is bare. Walking through snow past a lit window, where a warm room gives it back.",
  six_of_pentacles: "Your strength is put to fair use. A hand lent where it's needed, a hand taken when it's wanted.",
  seven_of_pentacles: "You stop swinging and wait for the field to answer. Drive learns its patience in the slow season.",

  // Gemini: Swords
  eight_of_swords: "Your drive is bound, but only by threads within reach. Blindfolded among the blades, with open ground beyond.",
  nine_of_swords: "Restless energy turns on itself in the dark. Daylight gives it somewhere to go.",
  ten_of_swords: "The last of the fight has left you, and the blades lie spent. In the hush, a thin line of dawn is already on the horizon.",

  // Cancer: Cups
  two_of_cups: "Two forces meet and choose to move together. Strength is at its best when it's shared.",
  three_of_cups: "Fire becomes festival. Energy poured into the dance, and cups raised among friends in a garden.",
  four_of_cups: "Your drive sits still, arms folded under the tree. It stares at what's already in hand while a cup is offered from the clouds.",

  // Leo: Wands
  five_of_wands: "Every direction holds a challenger. Staves swing in sport, and each one sharpens the other.",
  six_of_wands: "Your push is rewarded, and the crowd sees it. A laurelled rider leads along the road.",
  seven_of_wands: "You hold the high ground against all comers. One staff raised against six rising from below.",

  // Virgo: Pentacles
  eight_of_pentacles: "Your drive narrows to a point: the next careful stroke. Skill is built in hours nobody sees.",
  nine_of_pentacles: "You've earned the quiet garden. You walk it with the confidence of someone who built it, a falcon steady on the wrist.",
  ten_of_pentacles: "Your effort turns into something that outlasts the effort. An arch and an estate for the ones who'll stand in it.",

  // Libra: Swords
  two_of_swords: "Your drive holds its breath, blades crossed and eyes closed. The stillness is a choice.",
  three_of_swords: "A sharp ache cuts through the urge to push on. A heart under three blades, and a sky of rain.",
  four_of_swords: "The fighter lays the sword down. Strength goes quiet for a while, gathering itself for the next morning.",

  // Scorpio: Cups
  five_of_cups: "Your energy lingers over what's been spilled. Three cups on their sides, and the road beyond the bridge still open.",
  six_of_cups: "Old strength returns as a gift. A memory of your younger courage walks beside you for a while.",
  seven_of_cups: "A dozen fires, all tempting. They shine in a sky of cups, each one calling the drive a different way.",

  // Sagittarius: Wands
  eight_of_wands: "Everything is in flight. Your aim is steady, your timing sharp, and momentum is on your side.",
  nine_of_wands: "Bruised, wary and still standing. One last stand is in you, and the finish is closer than it feels.",
  ten_of_wands: "You've taken on too much, and the load shows in your shoulders. Ten staves, heavy in your arms.",

  // Capricorn: Pentacles
  two_of_pentacles: "You keep your balance by never standing still. Energy flows in rhythm: push, shift, catch, release.",
  three_of_pentacles: "Your strength joins other people's skill, and something sturdy rises from many hands.",
  four_of_pentacles: "You dig in and guard what you've gathered. One coin clasped to the chest, two held under your feet, firm as a seated stone.",

  // Aquarius: Swords
  five_of_swords: "The field is yours and the swords are in your arms, while the ones you beat walk away with their backs turned. A win has a long shadow.",
  six_of_swords: "You pull away from the fray with what matters most. The ferryman's pole in his hands, and quieter water ahead.",
  seven_of_swords: "You move quietly, five swords under your arm and a plan up your sleeve. The camp sleeps on behind you.",

  // Pisces: Cups
  eight_of_cups: "You turn your back on the full cups and walk into the hills. Courage looks like the decision to leave.",
  nine_of_cups: "Strength rests easy, arms crossed, satisfied. A full shelf of cups behind it, and nothing left to prove.",
  ten_of_cups: "The long road leads home. The fire that drove you becomes the hearth you gather around.",
};
