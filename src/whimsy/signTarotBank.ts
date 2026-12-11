import type { ZodiacSign } from "../data/types.js";

/**
 * The "zodiac x tarot" whimsy post bank (spec §9.7, "Sign-tarot register"). Each sign speaks in the
 * voice of its Golden Dawn / Rider-Waite-Smith Major Arcana card, in two registers:
 *
 * - sweet: affirming, validating, nurturing, a little mystical — the card's light side
 * - spicy: teasing, blunt, cheeky — the card's shadow side (ambition -> obsession, fairness ->
 *   indecision, intuition -> projection, confidence -> ego). Spicy, not cruel: it is the brutally
 *   honest best friend, on the reader's side.
 *
 * Every line is a complete, self-contained post body that already names its sign ("Aries, ..."), so
 * composeWhimsyPost appends only the 🍧 marker. Lines are stored verbatim in whimsy_post_log's
 * `directive` column for repeat-avoidance.
 *
 * Authoring rules: American spelling (the account's audience is US/Pacific); no clinical or
 * diagnostic phrasing; death/ending imagery is a metaphor for the card, never played for shock.
 */
export interface SignTarotEntry {
  /** The sign's Major Arcana card — must match src/data/majorArcana.ts's correspondingSign. */
  card: string;
  sweet: readonly string[];
  spicy: readonly string[];
}

export const SIGN_TAROT_BANK: Readonly<Record<ZodiacSign, SignTarotEntry>> = {
  aries: {
    card: "The Emperor",
    sweet: [
      "Aries, take up space. It's yours.",
      "Aries, you're allowed to be in charge.",
      "Aries, trust your instincts. Lead the way.",
      "Aries, stop asking for permission.",
      "Aries, your courage is contagious.",
      "Aries, you were born to initiate.",
    ],
    spicy: [
      "Aries, not everything needs to be a power struggle.",
      "Aries, put the sword down.",
      "Aries, being right isn't the same as being in control.",
      "Aries, stop trying to manage everybody.",
      "Aries, you are not the CEO of everyone's life.",
      "Aries, control issues called. They want their job back.",
    ],
  },
  taurus: {
    card: "The Hierophant",
    sweet: [
      "Taurus, never apologize for having standards.",
      "Taurus, build a life that feels good to live in.",
      "Taurus, your values are your compass.",
      "Taurus, slow down. You're right where you need to be.",
      "Taurus, let yourself receive.",
      "Taurus, there's magic in the familiar.",
    ],
    spicy: [
      "Taurus, just because you've always done it that way doesn't mean you should.",
      "Taurus, stop confusing comfort with happiness.",
      "Taurus, your stubbornness is showing.",
      "Taurus, not every tradition deserves to survive.",
      "Taurus, change won't kill you.",
      "Taurus, you're allowed to outgrow your old beliefs.",
    ],
  },
  gemini: {
    card: "The Lovers",
    sweet: [
      "Gemini, let your heart have a say.",
      "Gemini, your words have magic in them.",
      "Gemini, choose what chooses you.",
      "Gemini, connection is a two-way street.",
      "Gemini, follow the conversation that lights you up.",
      "Gemini, you contain multitudes. Embrace them.",
    ],
    spicy: [
      "Gemini, make a decision. Any decision.",
      "Gemini, stop flirting with your own potential.",
      "Gemini, mixed signals are still signals.",
      "Gemini, you cannot intellectualize your way out of your feelings.",
      "Gemini, stop keeping your options open just to avoid choosing.",
      "Gemini, communication is not the same as commitment.",
    ],
  },
  cancer: {
    card: "The Chariot",
    sweet: [
      "Cancer, your softness is not a weakness.",
      "Cancer, keep going. You're stronger than you think.",
      "Cancer, protect your peace and keep moving.",
      "Cancer, your heart knows the way.",
      "Cancer, you can be sensitive and unstoppable.",
      "Cancer, it's time to take the reins.",
    ],
    spicy: [
      "Cancer, stop letting your feelings drive the car.",
      "Cancer, you cannot retreat every time things get uncomfortable.",
      "Cancer, the past called. You're not going back.",
      "Cancer, emotional intelligence includes emotional accountability.",
      "Cancer, stop carrying people who refuse to walk.",
      "Cancer, your shell is not a permanent residence.",
    ],
  },
  leo: {
    card: "Strength",
    sweet: [
      "Leo, never dim your light.",
      "Leo, your heart is your greatest strength.",
      "Leo, lead with love. Always.",
      "Leo, you don't have to prove how powerful you are.",
      "Leo, softness looks spectacular on you.",
      "Leo, let yourself be adored.",
    ],
    spicy: [
      "Leo, the world doesn't revolve around you. Shocking, we know.",
      "Leo, confidence doesn't need an audience.",
      "Leo, stop mistaking attention for affection.",
      "Leo, not every room needs your performance.",
      "Leo, tame your ego before it tames you.",
      "Leo, you can be the main character without making everyone else an extra.",
    ],
  },
  virgo: {
    card: "The Hermit",
    sweet: [
      "Virgo, you are absolutely right.",
      "Virgo, trust your inner knowing.",
      "Virgo, take your time. The answers are within.",
      "Virgo, your attention to detail is a gift.",
      "Virgo, you don't need to explain what you already know.",
      "Virgo, a little solitude might be exactly what you need.",
    ],
    spicy: [
      "Virgo, time to hibernate.",
      "Virgo, you can come out now.",
      "Virgo, stop analyzing and start living.",
      "Virgo, not everything needs fixing.",
      "Virgo, you cannot spreadsheet your way through life.",
      "Virgo, your standards are high. Your walls are higher.",
      "Virgo, you don't have to disappear to find yourself.",
    ],
  },
  libra: {
    card: "Justice",
    sweet: [
      "Libra, choose what feels fair to you, too.",
      "Libra, you deserve the same love you give.",
      "Libra, let truth restore your balance.",
      "Libra, your peace is worth protecting.",
      "Libra, the right decision won't require you to betray yourself.",
      "Libra, fairness starts with you.",
    ],
    spicy: [
      "Libra, stop playing devil's advocate for people who hurt you.",
      "Libra, indecision is still a decision.",
      "Libra, you cannot keep everyone happy.",
      "Libra, stop romanticizing red flags.",
      "Libra, being agreeable isn't the same as being kind.",
      "Libra, the scales are not going to balance themselves.",
    ],
  },
  scorpio: {
    card: "Death",
    sweet: [
      "Scorpio, let the old version of you rest.",
      "Scorpio, your rebirth is overdue.",
      "Scorpio, you were never meant to stay the same.",
      "Scorpio, trust the transformation.",
      "Scorpio, something beautiful can grow from an ending.",
      "Scorpio, shed what no longer belongs to you.",
    ],
    spicy: [
      "Scorpio, burn the bridge. You know the one.",
      "Scorpio, stop resurrecting what you already buried.",
      "Scorpio, not everyone deserves access to your next chapter.",
      "Scorpio, let it die. Seriously.",
      "Scorpio, transformation requires you to actually change.",
      "Scorpio, stop calling it closure when you're just checking their profile.",
    ],
  },
  sagittarius: {
    card: "Temperance",
    sweet: [
      "Sagittarius, trust the process.",
      "Sagittarius, everything in moderation. Even your adventures.",
      "Sagittarius, let life meet you halfway.",
      "Sagittarius, patience is part of the journey.",
      "Sagittarius, you're learning how to bring it all together.",
      "Sagittarius, give yourself room to grow.",
    ],
    spicy: [
      "Sagittarius, not every problem needs an escape plan.",
      "Sagittarius, sit still for five minutes.",
      "Sagittarius, freedom without direction is just running around.",
      "Sagittarius, stop calling it spontaneity when it's poor planning.",
      "Sagittarius, you can't outrun your feelings.",
      "Sagittarius, maybe the grass is greener where you water it.",
    ],
  },
  capricorn: {
    card: "The Devil",
    sweet: [
      "Capricorn, you are more than what you achieve.",
      "Capricorn, you deserve a life beyond your to-do list.",
      "Capricorn, claim your desires without shame.",
      "Capricorn, success looks different when you're free.",
      "Capricorn, let pleasure be part of the plan.",
      "Capricorn, remember who you are outside your responsibilities.",
    ],
    spicy: [
      "Capricorn, stop worshipping at the altar of productivity.",
      "Capricorn, money can't buy you out of a feeling.",
      "Capricorn, you're not a machine.",
      "Capricorn, who's really in control here?",
      "Capricorn, your ambition is showing. So is your burnout.",
      "Capricorn, stop making a prison out of your own success.",
    ],
  },
  aquarius: {
    card: "The Star",
    sweet: [
      "Aquarius, never apologize for being different.",
      "Aquarius, your weirdness is your magic.",
      "Aquarius, keep believing in what's possible.",
      "Aquarius, your vision matters.",
      "Aquarius, let yourself be seen.",
      "Aquarius, the world needs your perspective.",
    ],
    spicy: [
      "Aquarius, being emotionally unavailable isn't a personality trait.",
      "Aquarius, come back down to Earth.",
      "Aquarius, stop acting like having feelings is a software malfunction.",
      "Aquarius, you can be different without being difficult.",
      "Aquarius, your detachment is showing.",
      "Aquarius, explaining your emotions isn't the same as feeling them.",
    ],
  },
  pisces: {
    card: "The Moon",
    sweet: [
      "Pisces, trust your intuition.",
      "Pisces, your dreams are trying to tell you something.",
      "Pisces, let your imagination lead.",
      "Pisces, you are allowed to feel everything.",
      "Pisces, magic exists in the unknown.",
      "Pisces, your sensitivity is a gift.",
    ],
    spicy: [
      "Pisces, wake up. You're dating a fantasy.",
      "Pisces, intuition and worry are not the same thing.",
      "Pisces, stop romanticizing the bare minimum.",
      "Pisces, not every coincidence is a cosmic sign.",
      "Pisces, come out of the daydream.",
      "Pisces, the red flags are not decorative.",
    ],
  },
};
