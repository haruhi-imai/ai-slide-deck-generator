import type { PromptWriterProvider } from './types'
import { heuristicPromptWriter } from './heuristic'

export * from './types'

/**
 * 差し替え用のfactory。現状は常にヒューリスティックのスタブを返す。
 * 将来、環境変数（例: PROMPT_WRITER_PROVIDER=claude）でLLMベースの
 * アダプタ実装に切り替えられるようにするための単一の窓口。
 */
export function getPromptWriter(): PromptWriterProvider {
  return heuristicPromptWriter
}
