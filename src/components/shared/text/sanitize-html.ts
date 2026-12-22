import DOMPurify, {
  type ElementHook,
  type UponSanitizeAttributeHook,
} from "isomorphic-dompurify"

/** Everything `RichTextEditor` writes (TipTap StarterKit, text style, color, highlight, align, link). */
const ALLOWED_TAGS = [
  "p", "br", "hr",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "strong", "b", "em", "i", "u", "s", "del", "strike", "mark", "sub", "sup",
  "code", "pre", "blockquote",
  "ul", "ol", "li",
  "a", "span",
]

const ALLOWED_ATTR = ["href", "target", "rel", "style", "class", "dir", "start", "data-color"]

/** The only CSS the editor sets inline. Anything else (position, url(), …) is dropped. */
const ALLOWED_STYLES = new Set(["color", "background-color", "text-align"])
const UNSAFE_STYLE_VALUE = /url\(|expression|javascript:|[<>\\]/i

/** Code blocks carry `language-*`; any other class could reach the app's utility classes. */
const ALLOWED_CLASS = /^language-[\w-]+$/

const REL_KEEP = new Set(["nofollow", "ugc"])

function cleanStyle(value: string) {
  return value
    .split(";")
    .map((declaration) => {
      const colon = declaration.indexOf(":")
      if (colon === -1) return ""
      const property = declaration.slice(0, colon).trim().toLowerCase()
      const propertyValue = declaration.slice(colon + 1).trim()
      if (!ALLOWED_STYLES.has(property) || !propertyValue) return ""
      if (UNSAFE_STYLE_VALUE.test(propertyValue)) return ""
      return `${ property }: ${ propertyValue }`
    })
    .filter(Boolean)
    .join("; ")
}

const filterAttribute: UponSanitizeAttributeHook = (_node, data) => {
  if (data.attrName === "style") {
    data.attrValue = cleanStyle(data.attrValue)
  } else if (data.attrName === "class") {
    data.attrValue = data.attrValue
      .split(/\s+/)
      .filter((name) => ALLOWED_CLASS.test(name))
      .join(" ")
  } else if (data.attrName === "target") {
    data.attrValue = data.attrValue === "_blank" ? "_blank" : ""
  } else {
    return
  }
  if (!data.attrValue) data.keepAttr = false
}

/** Links that open a new tab can't reach back to this page. */
const secureNewTabLinks: ElementHook = (node) => {
  if (node.nodeName !== "A") return
  const element = node as Element
  if (element.getAttribute("target") !== "_blank") {
    element.removeAttribute("rel")
    return
  }
  const kept = (element.getAttribute("rel") ?? "")
    .split(/\s+/)
    .filter((token) => REL_KEEP.has(token.toLowerCase()))
  element.setAttribute("rel", ["noopener", "noreferrer", ...kept].join(" "))
}

/**
 * Cleans HTML from `RichTextEditor` before it is rendered: keeps its formatting,
 * drops scripts, event handlers, `javascript:` links and any other markup.
 * Runs on the server (through jsdom) and in the browser.
 */
export function sanitizeHtml(html: string): string {
  DOMPurify.addHook("uponSanitizeAttribute", filterAttribute)
  DOMPurify.addHook("afterSanitizeAttributes", secureNewTabLinks)
  try {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      ALLOW_DATA_ATTR: false,
    })
  } finally {
    DOMPurify.removeHook("uponSanitizeAttribute", filterAttribute)
    DOMPurify.removeHook("afterSanitizeAttributes", secureNewTabLinks)
  }
}
