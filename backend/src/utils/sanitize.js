const sanitizeHtmlLib = require('sanitize-html');

const sanitizeRichHtml = (dirty = '') => {
  if (!dirty) return '';
  return sanitizeHtmlLib(String(dirty), {
    allowedTags: [
      'p', 'br', 'b', 'i', 'em', 'strong', 'u', 's', 'a',
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
      'hr', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
      'span', 'div',
    ],
    allowedAttributes: {
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
      '*': ['class'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
    transformTags: {
      a: sanitizeHtmlLib.simpleTransform('a', { rel: 'noopener noreferrer' }, true),
    },
  });
};

const sanitizePlainText = (input = '') => {
  if (input === null || input === undefined) return '';
  return sanitizeHtmlLib(String(input), { allowedTags: [], allowedAttributes: {} }).trim();
};

module.exports = { sanitizeRichHtml, sanitizePlainText };
