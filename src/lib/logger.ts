/**
 * Production-ready Logger Module for QuranPulse
 * Safe logging utility designed for production and development environments.
 */

const IS_DEV = process.env.NODE_ENV !== 'production'

export const logger = {
  /**
   * Log development messages only (suppressed in production)
   */
  logDev: (...args: unknown[]): void => {
    if (IS_DEV) {
      console.log('[DEV-LOG]', ...args)
    }
  },

  /**
   * Info logging
   */
  info: (message: string, ...meta: unknown[]): void => {
    console.info(`[INFO] [${new Date().toISOString()}] ${message}`, ...meta)
  },

  /**
   * Warning logging
   */
  warn: (message: string, ...meta: unknown[]): void => {
    console.warn(`[WARN] [${new Date().toISOString()}] ${message}`, ...meta)
  },

  /**
   * Error logging
   */
  error: (message: string | unknown, ...meta: unknown[]): void => {
    const msgString = message instanceof Error ? message.message : String(message)
    console.error(`[ERROR] [${new Date().toISOString()}] ${msgString}`, ...meta)
  },

  /**
   * Debug logging (suppressed in production)
   */
  debug: (...args: unknown[]): void => {
    if (IS_DEV) {
      console.debug('[DEBUG]', ...args)
    }
  },
}

export const logDev = logger.logDev
export default logger
