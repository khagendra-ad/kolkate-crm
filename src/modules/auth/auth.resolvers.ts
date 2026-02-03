import { authService } from './auth.service';
import { logAPI } from '../../lib/logger';

export const authResolvers = {
    Mutation: {
        register: async (_: any, args: any) => {
            logAPI.auth('register_attempt', undefined, args.email);
            try {
                const result = await authService.register(args.email, args.password, args.displayName);
                logAPI.auth('register_success', result.user.id, result.user.email);
                return result;
            } catch (error) {
                logAPI.error('register', error as Error, undefined, { email: args.email });
                throw error;
            }
        },
        login: async (_: any, args: any) => {
            logAPI.auth('login_attempt', undefined, args.email);
            try {
                const result = await authService.login(args.email, args.password);
                logAPI.auth('login_success', result.user.id, result.user.email);
                return result;
            } catch (error) {
                logAPI.error('login', error as Error, undefined, { email: args.email });
                throw error;
            }
        },
    },
};
