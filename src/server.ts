import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import { typeDefs } from './graphql/schema';
import { resolvers } from './graphql/resolvers';
import { buildContext } from './context/buildContext';
import { ENV } from './config/env';
import { prisma } from './prisma/client';

async function startServer() {
    // DB Connection Test
    try {
        await prisma.$queryRaw`SELECT 1`;
        console.log('✅ DB connection successful');
    } catch (error) {
        console.warn('⚠️ DB connection failed:', error);
    }

    const server = new ApolloServer({
        typeDefs,
        resolvers,
    });

    const { url } = await startStandaloneServer(server, {
        listen: { port: Number(ENV.PORT) },
        context: buildContext,
    });

    console.log(`🚀 Server ready at: ${url}`);
}

startServer();
