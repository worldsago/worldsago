import type { SceneKey } from '@/data/scenes';
import type { Scenery } from '../scenery';
import hellCreek from './hellCreek';
import morrison from './morrison';

/** What each scene looks like without its animals. One folder for each, like the species have. */
export const SCENERY: Record<SceneKey, Scenery> = { morrison, hellCreek };
