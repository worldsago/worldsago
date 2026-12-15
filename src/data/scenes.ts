export type SceneKey = 'morrison' | 'hellCreek';

/**
 * A place in a stretch of time. Which animals are in it, their species say; what is told of it,
 * the dictionaries of src/i18n.
 */
export interface Scene {
  name: string;
  /** In millions of years ago. The stretches of two scenes do not meet. */
  lasted: [from: number, to: number];
  /** The time to go to when the scene is chosen by its name. */
  best: number;
}

/** From the oldest. */
export const SCENES: Record<SceneKey, Scene> = {
  morrison: { name: 'Morrison', lasted: [156, 147], best: 152 },
  hellCreek: { name: 'Hell Creek', lasted: [68, 66], best: 66 },
};

export const SCENE_ORDER = Object.keys(SCENES) as SceneKey[];

/** Where the simulator begins. */
export const FIRST_TIME = SCENES.hellCreek.best;

/** The scene of a time, if there is one. */
export function sceneAt(time: number): SceneKey | undefined {
  return SCENE_ORDER.find((key) => {
    const [from, to] = SCENES[key].lasted;
    return time <= from && time >= to;
  });
}
