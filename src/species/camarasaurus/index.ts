import type { Species } from '../species';
import { knowledge } from './knowledge';
import { abilities, habits, herds } from './life';
import { model } from './model';
import { outlines } from './outlines';

export default {
  ...knowledge,
  abilities,
  habits,
  herds,
  outlines,
  model,
  body: () => import('./body'),
} satisfies Species;
