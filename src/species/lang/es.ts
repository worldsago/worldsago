import type { SpeciesKey } from '..';
import type { Knowledge } from '../species';
import { knowledge as allo } from '../allosaurus/knowledge.es';
import { knowledge as ankylo } from '../ankylosaurus/knowledge.es';
import { knowledge as brachio } from '../brachiosaurus/knowledge.es';
import { knowledge as bronto } from '../brontosaurus/knowledge.es';
import { knowledge as camara } from '../camarasaurus/knowledge.es';
import { knowledge as campto } from '../camptosaurus/knowledge.es';
import { knowledge as cerato } from '../ceratosaurus/knowledge.es';
import { knowledge as draptor } from '../dakotaraptor/knowledge.es';
import { knowledge as diplo } from '../diplodocus/knowledge.es';
import { knowledge as ornitho } from '../ornithomimus/knowledge.es';
import { knowledge as pachy } from '../pachycephalosaurus/knowledge.es';
import { knowledge as quetz } from '../quetzalcoatlus/knowledge.es';
import { knowledge as stego } from '../stegosaurus/knowledge.es';
import { knowledge as trike } from '../triceratops/knowledge.es';
import { knowledge as trex } from '../tyrannosaurus/knowledge.es';

/** What the learner is told of each species in Spanish, loaded when that language is chosen. */
export const knowledge: Record<SpeciesKey, Knowledge> = {
  ...{ trex, draptor, trike, ankylo, pachy, ornitho, quetz },
  ...{ allo, cerato, bronto, diplo, camara, brachio, stego, campto },
};
