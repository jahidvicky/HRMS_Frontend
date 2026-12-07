import DOMPurify from "dompurify";

export const sanitizePolicyHtml = (html = "") => DOMPurify.sanitize(String(html), {
    ALLOWED_TAGS: ["p", "br", "strong", "b", "em", "i", "u", "s", "ul", "ol", "li", "h1", "h2", "h3", "blockquote", "a", "span"],
    ALLOWED_ATTR: ["href", "target", "rel", "class"],
    ALLOW_DATA_ATTR: false,
});
