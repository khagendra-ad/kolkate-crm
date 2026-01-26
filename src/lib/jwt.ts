import jwt from 'jsonwebtoken';
import { ENV } from '../config/env';

// Fallback secret for safety, but ENV should enforce it
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_do_not_use_in_prod';

export interface TokenPayload {
    userId: string;
    email: string;
    role: string;
}

export function signToken(payload: TokenPayload): string {
    return jwt.sign(
        {
            sub: payload.userId,
            email: payload.email,
            role: payload.role,
        },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
}

export function verifyToken(token: string): TokenPayload | null {
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as any;
        return {
            userId: decoded.sub,
            email: decoded.email,
            role: decoded.role,
        };
    } catch (error) {
        return null;
    }
}
