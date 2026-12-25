const env = require('./env');

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = LEVELS[env.logLevel] ?? LEVELS.info;

const format = (level, message, meta) => {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...(meta ? { meta } : {}),
  };
  return env.isProduction ? JSON.stringify(entry) : `[${entry.timestamp}] ${level.toUpperCase()}: ${message}${meta ? ' ' + JSON.stringify(meta) : ''}`;
};

const logger = {
  error: (msg, meta) => currentLevel >= LEVELS.error && console.error(format('error', msg, meta)),
  warn: (msg, meta) => currentLevel >= LEVELS.warn && console.warn(format('warn', msg, meta)),
  info: (msg, meta) => currentLevel >= LEVELS.info && console.log(format('info', msg, meta)),
  debug: (msg, meta) => currentLevel >= LEVELS.debug && console.log(format('debug', msg, meta)),
};

module.exports = logger;
