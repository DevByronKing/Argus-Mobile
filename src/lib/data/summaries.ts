import type { SmartSubjectSummary } from '../types';
import { EBSERH_SUMMARIES } from './ebserhData.ts';
import { PRF_BACEN_SUMMARIES } from './prfBacenStudyContent.ts';

export const INITIAL_MICRO_SUMMARIES: SmartSubjectSummary[] = [
  ...PRF_BACEN_SUMMARIES,
  ...EBSERH_SUMMARIES,
];
