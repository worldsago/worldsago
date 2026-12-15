import type { QuizQuestion } from '@/data/facts';
import { sceneAt, type SceneKey } from '@/data/scenes';
import { speciesAt, type SpeciesKey } from '.';

/** The questions about a time, in the language of what is given: its animals and its land. */
export function quizAt(
  time: number,
  species: Record<SpeciesKey, { quiz?: QuizQuestion[] }>,
  scenes: Record<SceneKey, { quiz: QuizQuestion[] }>,
) {
  const scene = sceneAt(time);
  return [
    ...speciesAt(time).flatMap((key) => species[key].quiz ?? []),
    ...(scene ? scenes[scene].quiz : []),
  ];
}
