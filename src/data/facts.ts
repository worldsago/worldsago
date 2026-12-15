/** How sure science is of a fact, from the surest. */
export type Confidence = 'ok' | 'mid' | 'hyp';

export const CONFIDENCES: Confidence[] = ['ok', 'mid', 'hyp'];

/** What science says, and how sure it is. The interface never shows one without the other. */
export type Fact = [confidence: Confidence, text: string];

export type QuizQuestion = [question: string, answers: string[], right: number, why: Fact];
