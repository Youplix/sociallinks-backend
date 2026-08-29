// utils/linkValidator.js
const PLATFORM_PATTERNS = {
  whatsapp: /(?:https?:\/\/)?(?:www\.)?(?:chat\.whatsapp\.com\/(?:invite\/)?[A-Za-z0-9_-]+|whatsapp\.com\/channel\/[A-Za-z0-9_-]+|wa\.me\/[0-9+]+)/i,
  telegram: /(?:https?:\/\/)?(?:www\.)?(?:t\.me\/(?:\+|joinchat\/)?[A-Za-z0-9_+-]+|telegram\.me\/[A-Za-z0-9_+-]+)/i,
  instagram: /(?:https?:\/\/)?(?:www\.)?(?:instagram\.com|instagr\.am)\/[A-Za-z0-9_.-]+/i,
  facebook: /(?:https?:\/\/)?(?:www\.|m\.)?(?:facebook\.com|fb\.com)\/(?:groups\/[A-Za-z0-9_.-]+|[A-Za-z0-9_.-]+)/i,
  snapchat: /(?:https?:\/\/)?(?:www\.)?(?:snapchat\.com\/add\/|t\.snapchat\.com\/)[A-Za-z0-9_.-]+/i,
};

function isValidPlatformLink(platform, url) {
  if (!url) return false;
  const trimmed = url.trim();
  if (platform && platform !== 'all') {
    const normalizedPlatform = platform.toLowerCase().trim();
    const regex = PLATFORM_PATTERNS[normalizedPlatform];
    if (regex && regex.test(trimmed)) return true;
  }
  // Check across all supported platform patterns
  return detectPlatform(trimmed) !== null;
}

function detectPlatform(url) {
  if (!url) return null;
  const trimmed = url.trim();
  for (const [platform, regex] of Object.entries(PLATFORM_PATTERNS)) {
    if (regex.test(trimmed)) {
      return platform;
    }
  }
  return null;
}

function normalizeUrl(url) {
  if (!url) return '';
  let trimmed = url.trim();
  const urlMatch = trimmed.match(/https?:\/\/[^\s]+/i);
  if (urlMatch) {
    trimmed = urlMatch[0];
  } else if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    trimmed = 'https://' + trimmed;
  }
  return trimmed;
}

module.exports = {
  PLATFORM_PATTERNS,
  isValidPlatformLink,
  detectPlatform,
  normalizeUrl,
};
