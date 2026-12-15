export type Behaviour =
  | 'idle'
  | 'walk'
  | 'graze'
  | 'browse'
  | 'forage'
  | 'rest'
  | 'flee'
  | 'alert'
  | 'hunt'
  | 'watch'
  | 'drink'
  | 'cross';

/** What an animal does, and how it moves meanwhile. The dictionaries of src/i18n put it in words. */
export interface Activity {
  behaviour: Behaviour;
  /** It does it, rather than being on its way to where it will. */
  settled: boolean;
  locomotion: 'stand' | 'walk' | 'run' | 'wade' | 'swim';
  /** The key of the species it flees from. */
  from?: string;
}
