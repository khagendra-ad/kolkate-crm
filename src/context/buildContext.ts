import { prisma } from '../prisma/client';

export interface Context {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    prisma: any;
    user: null;
}

export const buildContext = async ({ req }: any) => {
    return {
        prisma,
        user: null,
    };
};
