import { sceneAt } from '@/data/scenes';
import type { Outline, Species } from './species';
import allo from './allosaurus';
import ankylo from './ankylosaurus';
import brachio from './brachiosaurus';
import bronto from './brontosaurus';
import camara from './camarasaurus';
import campto from './camptosaurus';
import cerato from './ceratosaurus';
import draptor from './dakotaraptor';
import diplo from './diplodocus';
import ornitho from './ornithomimus';
import pachy from './pachycephalosaurus';
import quetz from './quetzalcoatlus';
import stego from './stegosaurus';
import trike from './triceratops';
import trex from './tyrannosaurus';

/**
 * The species of the simulator, in the order of the menu. To add one, make a folder like those
 * beside this file and enter it here; the README says how.
 */
const LIST = {
  ...{ trex, draptor, trike, ankylo, pachy, ornitho, quetz },
  ...{ allo, cerato, bronto, diplo, camara, brachio, stego, campto },
} satisfies Record<string, Species>;

export type SpeciesKey = keyof typeof LIST;

export const SPECIES: Record<SpeciesKey, Species> = LIST;

export const SPECIES_ORDER = Object.keys(LIST) as SpeciesKey[];

/** The species of the scene of a time that lived then. */
export function speciesAt(time: number) {
  const scene = sceneAt(time);
  return SPECIES_ORDER.filter((key) => {
    const { found, lived } = SPECIES[key];
    return found === scene && time <= lived[0] && time >= lived[1];
  });
}

/** An animal from its left side; that of an adult where the young have none of their own. */
export function outlineOf(species: SpeciesKey, juvenile = false): Outline {
  const { adult, young } = SPECIES[species].outlines;
  return (juvenile && young) || adult;
}
