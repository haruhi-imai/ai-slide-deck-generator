import type { SlideTemplate } from './types'
import { trainingTemplate } from './training'
import { presentationTemplate } from './presentation'
import { proposalTemplate } from './proposal'

export type { SlideTemplate }

export const TEMPLATES: SlideTemplate[] = [trainingTemplate, presentationTemplate, proposalTemplate]

export function getTemplate(id: string): SlideTemplate | undefined {
  return TEMPLATES.find((t) => t.id === id)
}
