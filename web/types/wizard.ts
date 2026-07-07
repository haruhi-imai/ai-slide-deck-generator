import type { GeneratedSlidePrompt } from '@/lib/providers/prompt-writer/types'
import type { GeneratedImage } from '@/lib/providers/image-generator/types'

export type WizardStep = 1 | 2 | 3 | 4 | 5
export type SourceMode = 'pdf' | 'paste'

export interface WizardState {
  step: WizardStep
  templateId?: string
  sourceMode: SourceMode
  sourceText: string
  title: string
  author: string
  prompts: GeneratedSlidePrompt[]
  images: GeneratedImage[]
  loading: boolean
  error?: string
}

export const initialWizardState: WizardState = {
  step: 1,
  sourceMode: 'paste',
  sourceText: '',
  title: '',
  author: '',
  prompts: [],
  images: [],
  loading: false,
}

export type WizardAction =
  | { type: 'SELECT_TEMPLATE'; templateId: string }
  | { type: 'SET_SOURCE_MODE'; mode: SourceMode }
  | { type: 'SET_SOURCE_TEXT'; text: string }
  | { type: 'SET_TITLE'; title: string }
  | { type: 'SET_AUTHOR'; author: string }
  | { type: 'SET_LOADING'; loading: boolean }
  | { type: 'SET_ERROR'; error: string | undefined }
  | { type: 'SET_PROMPTS'; prompts: GeneratedSlidePrompt[] }
  | { type: 'UPDATE_PROMPT'; index: number; prompt: string }
  | { type: 'SET_IMAGES'; images: GeneratedImage[] }
  | { type: 'GO_TO_STEP'; step: WizardStep }

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SELECT_TEMPLATE':
      return { ...state, templateId: action.templateId, step: 2, error: undefined }
    case 'SET_SOURCE_MODE':
      return { ...state, sourceMode: action.mode, error: undefined }
    case 'SET_SOURCE_TEXT':
      return { ...state, sourceText: action.text }
    case 'SET_TITLE':
      return { ...state, title: action.title }
    case 'SET_AUTHOR':
      return { ...state, author: action.author }
    case 'SET_LOADING':
      return { ...state, loading: action.loading }
    case 'SET_ERROR':
      return { ...state, error: action.error, loading: false }
    case 'SET_PROMPTS':
      return { ...state, prompts: action.prompts, step: 3, loading: false, error: undefined }
    case 'UPDATE_PROMPT':
      return {
        ...state,
        prompts: state.prompts.map((p, i) => (i === action.index ? { ...p, prompt: action.prompt } : p)),
      }
    case 'SET_IMAGES':
      return { ...state, images: action.images, step: 4, loading: false, error: undefined }
    case 'GO_TO_STEP':
      return { ...state, step: action.step, error: undefined }
    default:
      return state
  }
}
