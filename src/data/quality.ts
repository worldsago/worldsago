/** How much detail the picture has, as the learner chooses it. */
export type Quality = 'low' | 'medium' | 'high' | 'highest';

/** With 'auto' the simulator finds what the device keeps smooth. */
export type QualityChoice = Quality | 'auto';

/** From the least detail. */
export const QUALITIES: Quality[] = ['low', 'medium', 'high', 'highest'];
