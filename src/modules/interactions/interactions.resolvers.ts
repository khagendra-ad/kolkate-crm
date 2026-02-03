import {
    getLeadInteractions,
    getInteractionById,
    getAllInteractions,
    logInteractionForLead,
    updateInteraction,
} from './interactions.service';
import { logAPI } from '../../lib/logger';
import { prisma } from '../../prisma/client';

interface Context {
    user?: {
        userId: string;
        email: string;
        role: string;
    };
}

export const interactionResolvers = {
    Query: {
        leadInteractions: async (_: any, { leadId }: { leadId: string }, context: Context) => {
            const userId = context.user?.userId;
            logAPI.request('leadInteractions', userId, { leadId });
            try {
                const result = await getLeadInteractions(leadId);
                logAPI.success('leadInteractions', userId, { leadId, count: result.length });
                return result;
            } catch (error) {
                logAPI.error('leadInteractions', error as Error, userId, { leadId });
                throw error;
            }
        },
        interaction: async (_: any, { id }: { id: string }, context: Context) => {
            const userId = context.user?.userId;
            logAPI.request('getInteraction', userId, { id });
            try {
                const result = await getInteractionById(id);
                logAPI.success('getInteraction', userId, { interactionId: id, found: !!result });
                return result;
            } catch (error) {
                logAPI.error('getInteraction', error as Error, userId, { id });
                throw error;
            }

        },
        getInteractions: async (_: any, { filter }: { filter: any }, context: Context) => {
            const userId = context.user?.userId;
            const userRole = context.user?.role;

            if (!userId || !userRole) {
                logAPI.error('getInteractions', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }

            logAPI.request('getInteractions', userId, { filter });
            try {
                const result = await getAllInteractions(filter || {}, userRole, userId);
                logAPI.success('getInteractions', userId, { count: result.length });
                return result;
            } catch (error) {
                logAPI.error('getInteractions', error as Error, userId, { filter });
                throw error;
            }
        },
    },
    Mutation: {
        logInteraction: async (
            _: any,
            { input }: { input: any },
            context: Context
        ) => {
            const userId = context.user?.userId;
            // Require authentication
            if (!userId) {
                logAPI.error('logInteraction', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }

            // Default outcome to 'visited' if not provided
            const outcome = input.outcome || 'visited';

            logAPI.request('logInteraction', userId, {
                leadId: input.leadId,
                mode: input.mode,
                outcome
            });

            try {
                const result = await logInteractionForLead({
                    leadId: input.leadId,
                    userId: userId,
                    occurredAt: input.occurredAt,
                    mode: input.mode,
                    outcome,
                    notes: input.notes,
                    nextFollowupAt: input.nextFollowupAt,
                    visitLat: input.visitLat,
                    visitLng: input.visitLng,
                    visitAccuracyM: input.visitAccuracyM,
                    distanceM: input.distanceM,
                    locationStatus: input.locationStatus,
                });

                logAPI.success('logInteraction', userId, {
                    interactionId: result.interaction.id,
                    leadId: input.leadId,
                    mode: input.mode
                });

                return result;
            } catch (error) {
                logAPI.error('logInteraction', error as Error, userId, input);
                throw error;
            }
        },
        updateInteraction: async (
            _: any,
            { id, patch }: { id: string; patch: any },
            context: Context
        ) => {
            const userId = context.user?.userId;
            // Require authentication
            if (!userId) {
                logAPI.error('updateInteraction', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }

            logAPI.request('updateInteraction', userId, {
                id,
                updates: Object.keys(patch)
            });

            try {
                const result = await updateInteraction(id, patch);
                logAPI.success('updateInteraction', userId, { interactionId: id });
                return result;
            } catch (error) {
                logAPI.error('updateInteraction', error as Error, userId, { id, patch });
                throw error;
            }
        },
    },
    Interaction: {
        occurredAt: (parent: any) => parent.occurredAt?.toISOString(),
        nextFollowupAt: (parent: any) => parent.nextFollowupAt?.toISOString(),
        createdAt: (parent: any) => parent.createdAt?.toISOString(),
        updatedAt: (parent: any) => parent.updatedAt?.toISOString(),
        lead: async (parent: any) => {
            if (parent.lead) return parent.lead; // If already included
            return await prisma.lead.findUnique({ where: { id: parent.leadId } });
        }
    },
    Lead: {
        nextFollowupAt: (parent: any) => parent.nextFollowupAt?.toISOString(),
        lastInteractionAt: (parent: any) => parent.lastInteractionAt?.toISOString(),
        storeLocationUpdatedAt: (parent: any) => parent.storeLocationUpdatedAt?.toISOString(),
        createdAt: (parent: any) => parent.createdAt?.toISOString(),
        updatedAt: (parent: any) => parent.updatedAt?.toISOString(),
    },
};
