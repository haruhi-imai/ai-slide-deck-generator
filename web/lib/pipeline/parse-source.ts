import { extractTextItems, getDocumentProxy } from 'unpdf'
import type { StructuredTextItem } from 'unpdf'

// extractText({mergePages:true})は改行を一切保持しない1本の塊になることを確認済み
// （見出し/箇条書きの構造がまるごと失われる）。extractTextItemsのhasEOLフラグを使って
// 実際の行区切りを復元する方式に変更している。

function reconstructLines(items: StructuredTextItem[]): string[] {
  const lines: string[] = []
  let current = ''
  for (const item of items) {
    current += item.str
    if (item.hasEOL) {
      lines.push(current)
      current = ''
    }
  }
  if (current) lines.push(current)
  return lines
}

// ページ番号などの可変部分を無視して、ヘッダー/フッターの繰り返し行を検出するための正規化
function normalizeForDedup(line: string): string {
  return line.trim().replace(/\d+/g, '#')
}

// 全ページの半数以上に同じ行（ページ番号違いを許容）が出現する場合、ヘッダー/フッターの
// 繰り返しとみなして除去する。ヒューリスティックな見出し検出（heuristic.ts）が、繰り返し
// 行を誤って見出し扱いしないようにするため。
function stripRepeatedBoilerplate(pages: string[][]): string[][] {
  const totalPages = pages.length
  if (totalPages < 2) return pages

  const pageCountByKey = new Map<string, number>()
  for (const lines of pages) {
    const seenOnThisPage = new Set<string>()
    for (const line of lines) {
      const key = normalizeForDedup(line)
      if (!key || seenOnThisPage.has(key)) continue
      seenOnThisPage.add(key)
      pageCountByKey.set(key, (pageCountByKey.get(key) ?? 0) + 1)
    }
  }

  const boilerplateKeys = new Set(
    [...pageCountByKey.entries()]
      .filter(([, count]) => count >= Math.ceil(totalPages / 2))
      .map(([key]) => key)
  )
  if (boilerplateKeys.size === 0) return pages

  return pages.map((lines) => lines.filter((line) => !boilerplateKeys.has(normalizeForDedup(line))))
}

export async function parsePdf(buffer: Buffer): Promise<string> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer))
  const { items } = await extractTextItems(pdf)
  const pages = stripRepeatedBoilerplate(items.map(reconstructLines))
  const text = pages.map((lines) => lines.join('\n')).join('\n\n')
  return normalizeOutline(text)
}

/** PDF抽出/貼り付けテキスト共通の正規化。空行の連続を畳むだけの軽い処理で、
 * 見出し・箇条書きの判定自体はheuristic prompt writer側が行う。 */
export function normalizeOutline(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
