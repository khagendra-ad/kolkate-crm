import { prisma } from '../../prisma/client';
import { hashPassword, comparePassword } from '../../lib/password';
import { signToken } from '../../lib/jwt';
import { User, Role } from '@prisma/client';

export class AuthService {
    async register(email: string, password: string, displayName?: string) {
        const existingUser = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });

        if (existingUser) {
            throw new Error('User already exists');
        }

        const hashedPassword = await hashPassword(password);

        const user = await prisma.user.create({
            data: {
                email: email.toLowerCase(),
                passwordHash: hashedPassword,
                displayName: displayName,
                role: Role.REP, // Default role
            },
        });

        const token = signToken({
            userId: user.id,
            email: user.email,
            role: user.role,
        });

        const { passwordHash, ...safeUser } = user;
        return { token, user: safeUser };
    }

    async login(email: string, password: string) {
        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase() },
        });

        if (!user || !user.isActive) {
            throw new Error('Invalid credentials');
        }

        const valid = await comparePassword(password, user.passwordHash);
        if (!valid) {
            throw new Error('Invalid credentials');
        }

        const token = signToken({
            userId: user.id,
            email: user.email,
            role: user.role,
        });

        const { passwordHash, ...safeUser } = user;
        return { token, user: safeUser };
    }
}

export const authService = new AuthService();
