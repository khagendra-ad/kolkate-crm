import express from 'express';
import cors from 'cors';
import http from 'http';
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';

import { typeDefs as baseTypeDefs } from './graphql/schema';
import { resolvers as baseResolvers } from './graphql/resolvers';
import { authTypeDefs } from './modules/auth/auth.schema';
import { authResolvers } from './modules/auth/auth.resolvers';
import { leadTypeDefs } from './modules/leads/leads.schema';
import { leadResolvers } from './modules/leads/leads.resolvers';
import { interactionTypeDefs } from './modules/interactions/interactions.schema';
import { interactionResolvers } from './modules/interactions/interactions.resolvers';
import { notificationTypeDefs } from './modules/notifications/notifications.schema';
import { notificationResolvers } from './modules/notifications/notifications.resolvers';
import { buildContext } from './context/buildContext';
import { ENV } from './config/env';
import { prisma } from './prisma/client';
import { authRoutes } from './modules/auth/auth.routes';
import { zohoRoutes } from './modules/zoho/zoho.routes';
import { requireAuth } from './middleware/auth';
import { logger } from './lib/logger';

async function startServer() {
    const app = express();
    const httpServer = http.createServer(app);

    // DB Connection Test
    try {
        await prisma.$queryRaw`SELECT 1`;
        logger.info('✅ DB connection successful');
    } catch (error) {
        logger.error('⚠️ DB connection failed', { error });
    }

    const server = new ApolloServer({
        typeDefs: [baseTypeDefs, authTypeDefs, leadTypeDefs, interactionTypeDefs, notificationTypeDefs],
        resolvers: [baseResolvers, authResolvers, leadResolvers, interactionResolvers, notificationResolvers],
    });

    await server.start();

    // ✅ order matters
    app.use(cors({
        origin: 'http://localhost:8081',
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    }));
    app.use(express.json()); // ✅ simplest (replaces bodyParser.json)

    // REST routes
    app.use('/auth', authRoutes);
    app.use('/zoho', zohoRoutes);


    app.get('/protected', requireAuth, (req: any, res) => {
        res.json({ message: 'Access granted', user: req.user });
    });

    // ✅ GraphQL Endpoint (use /graphql, not /)
    app.use(
        '/graphql',
        expressMiddleware(server, {
            context: buildContext,
        })
    );

    await new Promise<void>((resolve) =>
        httpServer.listen({ port: Number(ENV.PORT) }, resolve)
    );

    logger.info(`🚀 REST ready at http://localhost:${ENV.PORT}/auth`);
    logger.info(`🚀 GraphQL ready at http://localhost:${ENV.PORT}/graphql`);
}

startServer();
