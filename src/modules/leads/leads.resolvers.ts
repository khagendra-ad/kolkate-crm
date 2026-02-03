import {
    createLead,
    updateLead,
    getLeadById,
    getLeads,
    getMyLeads,
    assignLead,
    deleteLead,
} from './leads.service';
import { logAPI } from '../../lib/logger';

interface Context {
    user?: {
        userId: string;
    };
}

export const leadResolvers = {
    Query: {
        lead: async (_: any, { id }: { id: string }, context: Context) => {
            logAPI.request('getLead', context.user?.userId, { id });
            try {
                const result = await getLeadById(id);
                logAPI.success('getLead', context.user?.userId, { leadId: id, found: !!result });
                return result;
            } catch (error) {
                logAPI.error('getLead', error as Error, context.user?.userId, { id });
                throw error;
            }
        },
        leads: async (
            _: any,
            { filter, limit, offset }: { filter?: any; limit?: number; offset?: number },
            context: Context
        ) => {
            logAPI.request('getLeads', context.user?.userId, { filter, limit, offset });
            try {
                const result = await getLeads(filter, limit, offset);
                logAPI.success('getLeads', context.user?.userId, { count: result.length });
                return result;
            } catch (error) {
                logAPI.error('getLeads', error as Error, context?.user?.userId, { filter, limit, offset });
                throw error;
            }
        },
        myLeads: async (_: any, __: any, context: Context) => {
            if (!context?.user?.userId) {
                logAPI.error('myLeads', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }
            logAPI.request('myLeads', context?.user?.userId);
            try {
                const result = await getMyLeads(context?.user?.userId);
                logAPI.success('myLeads', context?.user?.userId, { count: result.length });
                return result;
            } catch (error) {
                logAPI.error('myLeads', error as Error, context?.user?.userId);
                throw error;
            }
        },
    },
    Mutation: {
        createLead: async (_: any, { input }: { input: any }, context: Context) => {
            if (!context?.user?.userId) {
                logAPI.error('createLead', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }
            logAPI.request('createLead', context?.user?.userId, { companyName: input.companyName, area: input.area });
            try {
                const result = await createLead(input, context?.user?.userId);
                logAPI.success('createLead', context?.user?.userId, { leadId: result.id, companyName: result.companyName });
                return result;
            } catch (error) {
                logAPI.error('createLead', error as Error, context?.user?.userId, input);
                throw error;
            }
        },
        updateLead: async (
            _: any,
            { id, input }: { id: string; input: any },
            context: Context
        ) => {
            if (!context?.user?.userId) {
                logAPI.error('updateLead', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }
            logAPI.request('updateLead', context?.user?.userId, { id, updates: Object.keys(input) });
            try {
                const result = await updateLead(id, input);
                logAPI.success('updateLead', context?.user?.userId, { leadId: id });
                return result;
            } catch (error) {
                logAPI.error('updateLead', error as Error, context?.user?.userId, { id, input });
                throw error;
            }
        },
        assignLead: async (
            _: any,
            { leadId, userId }: { leadId: string; userId: string },
            context: Context
        ) => {
            if (!context?.user?.userId) {
                logAPI.error('assignLead', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }
            logAPI.request('assignLead', context?.user?.userId, { leadId, assignToUserId: userId });
            try {
                const result = await assignLead(leadId, userId);
                logAPI.success('assignLead', context?.user?.userId, { leadId, assignedTo: userId });
                return result;
            } catch (error) {
                logAPI.error('assignLead', error as Error, context?.user?.userId, { leadId, userId });
                throw error;
            }
        },
        deleteLead: async (_: any, { id }: { id: string }, context: Context) => {
            if (!context?.user?.userId) {
                logAPI.error('deleteLead', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }
            logAPI.request('deleteLead', context?.user?.userId, { id });
            try {
                const result = await deleteLead(id);
                logAPI.success('deleteLead', context?.user?.userId, { leadId: id });
                return result;
            } catch (error) {
                logAPI.error('deleteLead', error as Error, context?.user?.userId, { id });
                throw error;
            }
        },
    },
    Lead: {
        nextFollowupAt: (parent: any) => parent.nextFollowupAt?.toISOString(),
        lastInteractionAt: (parent: any) => parent.lastInteractionAt?.toISOString(),
        storeLocationUpdatedAt: (parent: any) => parent.storeLocationUpdatedAt?.toISOString(),
        createdAt: (parent: any) => parent.createdAt?.toISOString(),
        updatedAt: (parent: any) => parent.updatedAt?.toISOString(),
        metadata: (parent: any) => parent.metadata ? JSON.stringify(parent.metadata) : null,
    },
};
