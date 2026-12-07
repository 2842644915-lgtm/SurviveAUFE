export type SubmissionType = '纠错勘误' | '补充校内信息' | '新增攻略'

export type InlineSegment =
  | { kind: 'text'; value: string }
  | { kind: 'bold'; value: string }
  | { kind: 'code'; value: string }
  | { kind: 'link'; text: string; href: string; external: boolean }

export type CalloutVariant = 'tip' | 'info' | 'warning'

export type PreviewBlock =
  | { kind: 'h2' | 'h3' | 'h4'; segments: InlineSegment[] }
  | { kind: 'quote'; lines: InlineSegment[][] }
  | { kind: 'tip'; variant: CalloutVariant; title: string; lines: InlineSegment[][] }
  | { kind: 'ul' | 'ol'; items: InlineSegment[][] }
  | { kind: 'table'; headers: InlineSegment[][]; rows: InlineSegment[][][] }
  | { kind: 'code'; text: string }
  | { kind: 'hr' }
  | { kind: 'p'; segments: InlineSegment[] }

export interface GithubIssueInput {
  repo: string
  issueTemplateEdit: string
  issueTemplateNew: string
  submissionType: SubmissionType
  isNew: boolean
  issueTitle: string
  targetPath: string
  newSection: string
  newTitle: string
  campus: string
  verifyTime: string
  nickname: string
  content: string
  urlSafeLimit?: number
}

export interface GithubIssueRequest {
  fullUrl: string
  fallbackUrl: string
  clipboardBody: string
  exceedsSafeLimit: boolean
}

const DEFAULT_URL_SAFE_LIMIT = 1800

function buildQueryUrl(base: string, entries: Array<[string, string]>): string {
  const query = entries
    .filter(([, value]) => value.length > 0)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join('&')
  return query ? `${base}?${query}` : base
}

export function buildGithubIssueRequest(input: GithubIssueInput): GithubIssueRequest {
  const limit = input.urlSafeLimit ?? DEFAULT_URL_SAFE_LIMIT
  const isNewArticle = input.isNew || input.submissionType === '新增攻略'
  const template = isNewArticle ? input.issueTemplateNew : input.issueTemplateEdit
  const base = `https://github.com/${input.repo}/issues/new`
  const cleanContent = input.content.trim()
  const cleanNickname = input.nickname.trim() || '匿名安财同学'
  const cleanVerifyTime = input.verifyTime.trim()

  const metaParams: Array<[string, string]> = [
    ['template', template],
    ['title', input.issueTitle.trim()],
  ]

  if (isNewArticle) {
    const attribution = [cleanNickname, cleanVerifyTime].filter(Boolean).join(' · ')
    metaParams.push(
      ['section', input.newSection.trim()],
      ['article_title', input.newTitle.trim()],
      ['campus', input.campus.trim()],
      ['attribution', attribution]
    )
  } else {
    metaParams.push(
      ['target_page', input.targetPath.trim()],
      ['campus', input.campus.trim()],
      ['verified_at', cleanVerifyTime],
      ['attribution', cleanNickname]
    )
  }

  const fullUrl = buildQueryUrl(base, [...metaParams, ['content', cleanContent]])
  const fallbackUrl = buildQueryUrl(base, metaParams)

  return {
    fullUrl,
    fallbackUrl,
    clipboardBody: cleanContent,
    exceedsSafeLimit: fullUrl.length > limit,
  }
}

export function isSafeHref(rawHref: string): boolean {
  const trimmed = rawHref.trim()
  if (!trimmed || /[\u0000-\u001F\u007F\s]/.test(trimmed)) {
    return false
  }
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//') && !trimmed.includes('\\')
  }
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function pushTextSegment(segments: InlineSegment[], value: string) {
  if (!value) return
  const prev = segments[segments.length - 1]
  if (prev && prev.kind === 'text') {
    prev.value += value
  } else {
    segments.push({ kind: 'text', value })
  }
}

export function tokenizeInline(line: string): InlineSegment[] {
  const segments: InlineSegment[] = []
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]\n]+\]\([^\s)\n]+\))/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      pushTextSegment(segments, line.slice(lastIndex, match.index))
    }

    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      segments.push({ kind: 'bold', value: token.slice(2, -2) })
    } else if (token.startsWith('`') && token.endsWith('`')) {
      segments.push({ kind: 'code', value: token.slice(1, -1) })
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]\n]+)\]\(([^\s)\n]+)\)$/)
      if (linkMatch && isSafeHref(linkMatch[2])) {
        const href = linkMatch[2].trim()
        segments.push({
          kind: 'link',
          text: linkMatch[1],
          href,
          external: /^https?:\/\//i.test(href),
        })
      } else {
        pushTextSegment(segments, token)
      }
    }

    lastIndex = tokenRegex.lastIndex
  }

  if (lastIndex < line.length) {
    pushTextSegment(segments, line.slice(lastIndex))
  }

  return segments.length > 0 ? segments : [{ kind: 'text', value: '' }]
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
  return trimmed.split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, '|').trim())
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim()
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false
  const cells = splitTableRow(trimmed)
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell))
}

const DEFAULT_CALLOUT_TITLES: Record<CalloutVariant, string> = {
  tip: '社区提示',
  info: '补充说明',
  warning: '注意事项',
}

export function parsePreviewBlocks(rawText: string): PreviewBlock[] {
  const raw = rawText.replace(/\r\n/g, '\n')
  if (!raw.trim()) return []

  const lines = raw.split('\n')
  const blocks: PreviewBlock[] = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i += 1
      continue
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = []
      i += 1
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i])
        i += 1
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i += 1
      }
      blocks.push({ kind: 'code', text: codeLines.join('\n') })
      continue
    }

    const calloutMatch = trimmed.match(/^:::\s*(tip|info|warning)\b(.*)$/i)
    if (calloutMatch) {
      const variant = calloutMatch[1].toLowerCase() as CalloutVariant
      const title = calloutMatch[2].trim() || DEFAULT_CALLOUT_TITLES[variant]
      const innerLines: InlineSegment[][] = []
      i += 1
      while (i < lines.length && lines[i].trim() !== ':::') {
        if (lines[i].trim()) {
          innerLines.push(tokenizeInline(lines[i]))
        }
        i += 1
      }
      if (i < lines.length && lines[i].trim() === ':::') {
        i += 1
      }
      blocks.push({ kind: 'tip', variant, title, lines: innerLines })
      continue
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push({ kind: 'hr' })
      i += 1
      continue
    }

    const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/)
    if (headingMatch) {
      const level = headingMatch[1].length
      const kind = level <= 2 ? 'h2' : level === 3 ? 'h3' : 'h4'
      blocks.push({ kind, segments: tokenizeInline(headingMatch[2]) })
      i += 1
      continue
    }

    if (trimmed.includes('|') && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headerCells = splitTableRow(trimmed)
      const headers = headerCells.map((cell) => tokenizeInline(cell))
      const rows: InlineSegment[][][] = []
      i += 2
      while (i < lines.length) {
        const rowLine = lines[i].trim()
        if (!rowLine || !rowLine.includes('|') || rowLine.startsWith('```') || rowLine.startsWith(':::')) {
          break
        }
        const cells = splitTableRow(rowLine)
        const normalized = headers.map((_, colIdx) => tokenizeInline(cells[colIdx] ?? ''))
        rows.push(normalized)
        i += 1
      }
      blocks.push({ kind: 'table', headers, rows })
      continue
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: InlineSegment[][] = []
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(tokenizeInline(lines[i].trim().replace(/^>\s?/, '')))
        i += 1
      }
      blocks.push({ kind: 'quote', lines: quoteLines })
      continue
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: InlineSegment[][] = []
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(tokenizeInline(lines[i].trim().replace(/^[-*]\s+/, '')))
        i += 1
      }
      blocks.push({ kind: 'ul', items })
      continue
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineSegment[][] = []
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(tokenizeInline(lines[i].trim().replace(/^\d+\.\s+/, '')))
        i += 1
      }
      blocks.push({ kind: 'ol', items })
      continue
    }

    blocks.push({ kind: 'p', segments: tokenizeInline(line) })
    i += 1
  }

  return blocks
}
