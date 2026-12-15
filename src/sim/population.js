import { SPECIES } from '@/species';
import { Animal } from './animals/Animal';

/** Brings the herds of some species to life in the scene; each follows its first animal. */
export function populate(life, world, species) {
  const animals = [];
  for (const key of species) {
    const { herds, young } = SPECIES[key];
    for (const herd of herds) {
      const members = herd.map(({ scale = 1, young: isYoung, ...pose }) => {
        const creature = life.add(key, isYoung ? young.scale : scale, pose);
        animals.push(new Animal(world, creature));
        return creature;
      });
      const [leader] = members;
      for (const member of members) member.leader = leader;
      // Who cannot swim does not lead its young into water too deep for them.
      const wades = Math.min(...members.map((m) => m.traveller.standingDepth));
      if (!leader.traveller.swims) leader.traveller.standingDepth = wades;
    }
  }
  return animals;
}
