export const resolvers = {
    Query: {
        health: () => {
            return {
                ok: true,
                timestamp: new Date().toISOString(),
            };
        },
    },
};
