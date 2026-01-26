import { authService } from './auth.service';

export const authResolvers = {
    Mutation: {
        register: async (_: any, args: any) => {
            return authService.register(args.email, args.password, args.displayName);
        },
        login: async (_: any, args: any) => {
            return authService.login(args.email, args.password);
        },
    },
};
