export interface Article {
  readonly heading: string;
  readonly byline: string;
  readonly dek: string;
  readonly paragraphs: readonly string[];
}

/** Original prose for the three columns, about 1,200 words of body text in all. */
export const articles: readonly [Article, Article, Article] = [
  {
    heading: "The patient line",
    byline: "ESSAY / READING",
    dek: "Why the eye prefers a line of about sixty characters, and what breaks when a layout ignores it.",
    paragraphs: [
      "Every reader performs a small act of navigation at the end of each line. The eye leaves the last word, sweeps back across the page, and lands on the first word of the next line without ever being told where to go. When the line is the right length, this return is so quick that nobody notices it. When the line is too long, the eye drifts, lands a line too high or too low, and the reader has to search for the thread they just dropped.",
      "Typesetters learned this long before anyone measured it. A page set in a single broad column looked generous in the print shop and tired in the hand. Splitting it into two or three narrower columns made the same words feel lighter, because each return became shorter and more certain. The number most often quoted today, somewhere between forty five and seventy five characters, is less a law than a record of what worked.",
      "Short lines carry their own trouble. A column only a few words wide breaks phrases in awkward places, leaves ragged gaps at the right edge, and turns a calm paragraph into a stutter. Readers start to notice the breaks instead of the sentences. The goal is a measure long enough to hold a thought and short enough that the eye never loses its place.",
      "Screens made the question harder. A printed page has one width, chosen once by a designer who could see the result. A layout on a screen may be stretched across a wide monitor in the morning and squeezed onto a phone by the afternoon. Good systems treat the measure as something to protect: they let columns grow and shrink, but they cap the line length and add margins rather than letting text run from one edge of the glass to the other.",
      "Motion adds a final twist. When text scrolls, the eye has two jobs at once, tracking the line and following the movement of the whole block. Slow, steady movement lets a reader keep their place. Fast or uneven movement forces them to choose between reading and watching. That is why credits roll at a measured pace, and why a scrolling column of prose should move like a page drawn gently upward, not like a list being flicked.",
    ],
  },
  {
    heading: "Small clocks",
    byline: "NOTES / TIMING",
    dek: "Animation is a stack of small decisions about when. Stagger them well and a word comes alive.",
    paragraphs: [
      "Animators talk about timing the way musicians talk about rhythm. The same movement, a letter rising into place, can feel lazy, eager, nervous or proud depending only on how long it takes and how it eases at each end. Nothing about the shape changes. The difference lives entirely in the clock that drives it.",
      "Give every letter in a word the same clock and the word moves as a block, like a sign being lifted on a rope. Give each letter its own clock, offset by a few hundredths of a second from its neighbour, and the word becomes a wave. The eye reads the offset as intention. It suggests that the letters are aware of each other, passing the motion down the line like a crowd in a stadium.",
      "The offset has to be small. Spread the start times too far apart and the wave breaks into separate events, and the reader waits for the last letter instead of reading the word. Keep the offsets tight and add a little overshoot at the end, and the line settles with a soft bounce that feels physical without drawing attention to itself.",
      "Rotation and opacity work best as quieter partners. A few degrees of tilt as a letter arrives gives it weight, the impression that it swung into place rather than appearing. Opacity that rises slightly ahead of the movement lets the shape be seen before it lands, which makes the motion easier to follow. Neither needs to be large. Most of the character of a good title comes from these secondary curves working together.",
      "Counters and timers are the opposite case. Their digits change every frame, so the motion is in the content rather than the position. A monospaced face keeps the digits from shuffling sideways as they change, and a light weight stops the constant flicker from overwhelming everything around it. A number that updates thirty times a second should feel like a pulse in the background, steady and readable at a glance, never like an alarm.",
    ],
  },
  {
    heading: "Paper weather",
    byline: "FIELD NOTES / PRINT",
    dek: "Ink, paper and air change every day. Printers read the weather before they read the proofs.",
    paragraphs: [
      "In an old print shop the first job of the morning was to look at the sky. Damp air made paper swell and curl at the edges, so sheets fed unevenly and the registration drifted. Dry air made the stock brittle and full of static, so sheets clung together and jammed the press. A printer who ignored the weather spent the afternoon throwing away spoiled sheets.",
      "Ink had moods of its own. On a cold day it thickened in the fountain and laid down a thin, grey impression. On a hot day it ran loose, filled the small counters of letters like e and a, and made fine type look heavy and blotted. Pressmen adjusted the ink by feel, adding a drop of varnish here or working the rollers longer there, until the colour on the sheet matched the colour in their memory.",
      "Paper itself was never neutral. A soft, uncoated stock drank ink and softened every edge, which flattered a sturdy old typeface and ruined a delicate one. A hard, smooth sheet held every hairline but showed every flaw in the plate. Choosing a face and choosing a paper were really one decision, made together, by people who had handled both for years.",
      "Digital type removed most of the weather but kept the lesson. A typeface still looks different on a bright phone in sunlight than on a dim screen at night. Thin strokes that read well at large sizes can vanish when set small, and heavy weights that feel confident in a headline can crowd a paragraph. The materials have changed, but the habit of testing type in the conditions where it will be read has not.",
      "That habit is worth keeping. Before a layout is finished, set the real text at the real size, put it in motion if it will move, and look at it in more than one light. The page will tell you where the type is too thin, too tight or too busy. It is the same conversation printers had with the morning sky, carried on with different tools.",
    ],
  },
];
