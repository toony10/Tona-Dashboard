import "@/styles/HtmlContent.css"

import { sanitizeHtml } from "./sanitize-html"

export interface HtmlContentProps {
  content: string | null | undefined
}

/** Renders `RichTextEditor` HTML after cleaning it. Renders nothing when nothing is left. */
export function HtmlContent({ content }: HtmlContentProps) {
  if (!content) return null

  const html = sanitizeHtml(content)
  if (!html.trim()) return null

  // The text sets its own direction: English notes stay left-to-right on an
  // Arabic page, and Arabic notes right-to-left on an English one.
  return (
    <div
      dir="auto"
      className="html-content"
      dangerouslySetInnerHTML={ { __html: html } }
    />
  )
}
