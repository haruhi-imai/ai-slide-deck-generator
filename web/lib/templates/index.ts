import type { SlideTemplate } from './types'
import { trainingTemplate } from './training'
import { presentationTemplate } from './presentation'
import { proposalTemplate } from './proposal'
import {
  businessIntroTemplate,
  caseStudyTemplate,
  companyIntroTemplate,
  eventSeminarTemplate,
  externalTrainingTemplate,
  productIntroTemplate,
  recruitingPitchTemplate,
  salesProposalTemplate,
  serviceIntroTemplate,
} from './external'

export type { SlideTemplate }

export const TEMPLATES: SlideTemplate[] = [
  companyIntroTemplate,
  recruitingPitchTemplate,
  salesProposalTemplate,
  serviceIntroTemplate,
  eventSeminarTemplate,
  businessIntroTemplate,
  caseStudyTemplate,
  productIntroTemplate,
  externalTrainingTemplate,
  trainingTemplate,
  presentationTemplate,
  proposalTemplate,
]

export function getTemplate(id: string): SlideTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id)
}
