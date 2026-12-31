import type { Question } from '../types';
import { EBSERH_2027_QUESTIONS } from '../data/ebserhData.ts';
import { CEBRASPE_QUESTIONS as BASE_CEBRASPE_QUESTIONS } from './cebraspeQuestions.ts';
import { CESGRANRIO_QUESTIONS } from './cesgranrioQuestions.ts';
import { FCC_QUESTIONS } from './fccQuestions.ts';
import { FGV_QUESTIONS as BASE_FGV_QUESTIONS } from './fgvQuestions.ts';
import {
  BACEN_2027_FGV_QUESTIONS,
  BACEN_PROCURADOR_2027_QUESTIONS,
  PRF_2027_QUESTIONS,
} from './prfBacenQuestions.ts';
import { VUNESP_QUESTIONS } from './vunespQuestions.ts';

export const CEBRASPE_QUESTIONS: Question[] = [
  ...BASE_CEBRASPE_QUESTIONS,
  ...PRF_2027_QUESTIONS,
  ...BACEN_PROCURADOR_2027_QUESTIONS,
];

export const FGV_QUESTIONS: Question[] = [
  ...BASE_FGV_QUESTIONS,
  ...BACEN_2027_FGV_QUESTIONS,
  ...EBSERH_2027_QUESTIONS,
];

export {
  FCC_QUESTIONS,
  VUNESP_QUESTIONS,
  CESGRANRIO_QUESTIONS,
  PRF_2027_QUESTIONS,
  BACEN_2027_FGV_QUESTIONS,
  BACEN_PROCURADOR_2027_QUESTIONS,
  EBSERH_2027_QUESTIONS,
};

export const ALL_OFFICIAL_QUESTIONS: Question[] = [
  ...CEBRASPE_QUESTIONS,
  ...FGV_QUESTIONS,
  ...FCC_QUESTIONS,
  ...VUNESP_QUESTIONS,
  ...CESGRANRIO_QUESTIONS,
];

export const TOTAL_QUESTIONS_COUNT = ALL_OFFICIAL_QUESTIONS.length;

export const BANCA_QUESTION_COUNTS = {
  Cebraspe: CEBRASPE_QUESTIONS.length,
  FGV: FGV_QUESTIONS.length,
  FCC: FCC_QUESTIONS.length,
  Vunesp: VUNESP_QUESTIONS.length,
  Cesgranrio: CESGRANRIO_QUESTIONS.length,
  Total: TOTAL_QUESTIONS_COUNT,
};
