const crypto = require('crypto');

const slugify = (text = '') => {
  const base = String(text)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `item-${crypto.randomBytes(4).toString('hex')}`;
};

const makeUniqueSlug = (text = '', suffix = null) => {
  const base = slugify(text);
  const extra = suffix || crypto.randomBytes(3).toString('hex');
  return `${base}-${extra}`;
};

module.exports = { slugify, makeUniqueSlug };
