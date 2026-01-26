import { verifyToken } from '../lib/jwt';
import { prisma } from '../prisma/client';

export interface Context {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    prisma: any;
    user: { userId: string; email: string; role: string } | null;
}

export const buildContext = async ({ req }: any) => {
    const token = req.headers.authorization || '';
    let user = null;

    if (token) {
        const bearer = token.startsWith('Bearer ') ? token.slice(7) : token;
        user = verifyToken(bearer);
    }

    return {
        prisma,
        user,
    };
};
