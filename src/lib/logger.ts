import { createLogger, format, transports } from 'winston';

const { combine, timestamp, printf, colorize, errors } = format;

// Custom log format
const logFormat = printf(({ level, message, timestamp, stack, ...metadata }) => {
    let msg = `${timestamp} [${level}]: ${message}`;

    // Add metadata if present
    if (Object.keys(metadata).length > 0) {
        msg += ` ${JSON.stringify(metadata)}`;
    }

    // Add stack trace for errors
    if (stack) {
        msg += `\n${stack}`;
    }

    return msg;
});

// Create the logger
export const logger = createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: combine(
        errors({ stack: true }),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        logFormat
    ),
    transports: [
        // Console transport with colors
        new transports.Console({
            format: combine(
                colorize(),
                timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
                logFormat
            ),
        }),
        // File transport for errors
        new transports.File({
            filename: 'logs/error.log',
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
        // File transport for all logs
        new transports.File({
            filename: 'logs/combined.log',
            maxsize: 5242880, // 5MB
            maxFiles: 5,
        }),
    ],
});

// Helper functions for structured logging
export const logAPI = {
    request: (operation: string, userId?: string, params?: any) => {
        logger.info(`API Request: ${operation}`, {
            operation,
            userId,
            params: params ? JSON.stringify(params) : undefined,
        });
    },

    success: (operation: string, userId?: string, result?: any) => {
        logger.info(`API Success: ${operation}`, {
            operation,
            userId,
            result: result ? JSON.stringify(result) : undefined,
        });
    },

    error: (operation: string, error: Error, userId?: string, params?: any) => {
        logger.error(`API Error: ${operation}`, {
            operation,
            userId,
            error: error.message,
            stack: error.stack,
            params: params ? JSON.stringify(params) : undefined,
        });
    },

    auth: (action: string, userId?: string, email?: string) => {
        logger.info(`Auth: ${action}`, {
            action,
            userId,
            email,
        });
    },

    db: (operation: string, model: string, recordId?: string) => {
        logger.debug(`DB: ${operation} ${model}`, {
            operation,
            model,
            recordId,
        });
    },
};
