/** The impact that ended the time of the great dinosaurs, in millions of years ago. */
export const IMPACT = 66;

export type Period = 'triassic' | 'jurassic' | 'cretaceous' | 'after';

/** The periods since the first dinosaurs, each from so many millions of years ago to the next. */
export const PERIODS: { key: Period; from: number }[] = [
  { key: 'triassic', from: 252 },
  { key: 'jurassic', from: 201 },
  { key: 'cretaceous', from: 145 },
  { key: 'after', from: IMPACT },
];

export type Epoch =
  | 'triassic'
  | 'earlyJurassic'
  | 'middleJurassic'
  | 'lateJurassic'
  | 'earlyCretaceous'
  | 'lateCretaceous';

const EPOCHS: [from: number, epoch: Epoch][] = [
  [252, 'triassic'],
  [201, 'earlyJurassic'],
  [175, 'middleJurassic'],
  [162, 'lateJurassic'],
  [145, 'earlyCretaceous'],
  [100, 'lateCretaceous'],
];

/** The epoch of a time between the first dinosaurs and the impact. */
export const epochOf = (time: number) => EPOCHS.findLast(([from]) => time <= from)![1];
