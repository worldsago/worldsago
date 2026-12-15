import type { SpeciesKey } from '..';
import type { Knowledge } from '../species';
import { knowledge as allo } from '../allosaurus/knowledge.en';
import { knowledge as ankylo } from '../ankylosaurus/knowledge.en';
import { knowledge as brachio } from '../brachiosaurus/knowledge.en';
import { knowledge as bronto } from '../brontosaurus/knowledge.en';
import { knowledge as camara } from '../camarasaurus/knowledge.en';
import { knowledge as campto } from '../camptosaurus/knowledge.en';
import { knowledge as cerato } from '../ceratosaurus/knowledge.en';
import { knowledge as draptor } from '../dakotaraptor/knowledge.en';
import { knowledge as diplo } from '../diplodocus/knowledge.en';
import { knowledge as ornitho } from '../ornithomimus/knowledge.en';
import { knowledge as pachy } from '../pachycephalosaurus/knowledge.en';
import { knowledge as quetz } from '../quetzalcoatlus/knowledge.en';
import { knowledge as stego } from '../stegosaurus/knowledge.en';
import { knowledge as trike } from '../triceratops/knowledge.en';
import { knowledge as trex } from '../tyrannosaurus/knowledge.en';

/** What the learner is told of each species in English, loaded when that language is chosen. */
export const knowledge: Record<SpeciesKey, Knowledge> = {
  ...{ trex, draptor, trike, ankylo, pachy, ornitho, quetz },
  ...{ allo, cerato, bronto, diplo, camara, brachio, stego, campto },
};
