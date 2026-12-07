/**
 * Structured JSON logging in the shape Cloud Logging understands (`severity`, `message`, fields).
 * The only module allowed to touch `console`. User text is never passed in: callers log ids,
 * counts and outcomes only (see SECURITY.md, "What we never store").
 */

/** Ordered log levels; messages below the configured level are dropped. */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/** Extra context attached to one log line. */
export type LogFields = Readonly<Record<string, string | number | boolean | undefined>>;

/** What every module receives instead of `console`. */
export interface Logger {
  debug(message: string, fields?: LogFields): void;
  info(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  error(message: string, fields?: LogFields): void;
}

const RANK: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };
const SEVERITY: Record<LogLevel, string> = {
  debug: 'DEBUG',
  info: 'INFO',
  warn: 'WARNING',
  error: 'ERROR',
};

/** Line sink, injectable so tests can capture output. */
export type LogSink = (line: string, level: LogLevel) => void;

const consoleSink: LogSink = (line, level) => {
  if (level === 'error' || level === 'warn') console.error(line);
  else console.log(line);
};

/** Creates a logger that writes one JSON object per line at or above `minLevel`. */
export function createLogger(minLevel: LogLevel, sink: LogSink = consoleSink): Logger {
  const write =
    (level: LogLevel) =>
    (message: string, fields: LogFields = {}) => {
      if (RANK[level] < RANK[minLevel]) return;
      sink(JSON.stringify({ severity: SEVERITY[level], message, ...fields }), level);
    };
  return { debug: write('debug'), info: write('info'), warn: write('warn'), error: write('error') };
}

/** A logger that discards everything, for tests that don't assert on logs. */
export const silentLogger: Logger = createLogger('error', () => undefined);
