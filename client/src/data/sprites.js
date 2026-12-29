// Built-in pixel cars. These are the house sprites: they stand in for a car
// whose real sprite is missing, fill the demo rack, and drive across the
// landing page. Every body shares one chassis so they all sit on a shelf at
// the same height; only the cabin rows on top differ.
//
// Legend: . transparent   0 outline     1 highlight   2 body
//         3 body shadow   4 glass       5 glass glint 6 headlight
//         7 taillight     8 tyre        9 wheel rim   a accent stripe
const CHASSIS = [
  '.0711111111111111111111111111160',
  '02222222222222222222222222222220',
  '02222000022222222222220000222220',
  '03330888803333333333308888033330',
  '.000089980000000000000899800000.',
  '....088880...........088880.....',
  '.....0000.............0000......',
]

const CABINS = {
  coupe: [
    '...........000000000............',
    '.........0011111111100..........',
    '........054440544444100.........',
    '.......05444405444444100........',
  ],
  muscle: [
    '......00000000000...............',
    '.....0111111111110..............',
    '.....0544405444440..............',
    '....0544440544444400............',
  ],
  pickup: [
    '..............0000000000........',
    '.............011111111110.......',
    '.............054440544440.......',
    '.0000000000000544405444440......',
  ],
  van: [
    '..00000000000000000000000000....',
    '.0111111111111111111111111110...',
    '.0222222222222222054440544440...',
    '.02222222222222220544405444400..',
    '.0aaaaaaaaaaaaaaa0222202222220..',
  ],
  racer: [
    '.000............................',
    '.010..........00000000..........',
    '..00........0054440544100.......',
    '..00.....000544440544441100.....',
  ],
}

export const SPRITE_WIDTH = 32

// Collapse each row into horizontal runs of one colour. A sprite is then a
// few dozen <rect>s instead of a few hundred, which matters when a rack shows
// forty cars at once.
function toRuns(rows) {
  const runs = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const char = row[x]
      let end = x + 1
      while (end < row.length && row[end] === char) end += 1
      if (char !== '.') runs.push({ x, y, width: end - x, char })
      x = end
    }
  })
  return runs
}

export const BODIES = Object.fromEntries(
  Object.entries(CABINS).map(([name, cabin]) => {
    const rows = [...cabin, ...CHASSIS]
    return [name, { height: rows.length, runs: toRuns(rows) }]
  }),
)

export const BODY_NAMES = Object.keys(BODIES)
