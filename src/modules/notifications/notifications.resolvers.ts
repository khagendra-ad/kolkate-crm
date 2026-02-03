import {
    getUserNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
    softDeleteNotification,
} from './notifications.service';
import { logAPI } from '../../lib/logger';

interface Context {
    user?: {
        userId: string;
        email: string;
        role: string;
    };
}

export const notificationResolvers = {
    Query: {
        myNotifications: async (_: any, { unreadOnly, limit, offset }: any, context: Context) => {
            const userId = context.user?.userId;
            if (!userId) {
                logAPI.error('myNotifications', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }

            logAPI.request('myNotifications', userId, { unreadOnly, limit, offset });
            try {
                const result = await getUserNotifications(userId, unreadOnly, limit, offset);
                logAPI.success('myNotifications', userId, { count: result.length });
                return result;
            } catch (error) {
                logAPI.error('myNotifications', error as Error, userId);
                throw error;
            }
        },
        unreadNotificationCount: async (_: any, __: any, context: Context) => {
            const userId = context.user?.userId;
            if (!userId) {
                logAPI.error('unreadNotificationCount', new Error('Authentication required'), undefined);
                throw new Error('Authentication required');
            }

            try {
                const count = await getUnreadCount(userId);
                return count;
            } catch (error) {
                logAPI.error('unreadNotificationCount', error as Error, userId);
                throw error;
            }
        },
    },
    Mutation: {
        markNotificationRead: async (_: any, { id }: { id: string }, context: Context) => {
            const userId = context.user?.userId;
            if (!userId) {
                throw new Error('Authentication required');
            }

            logAPI.request('markNotificationRead', userId, { id });
            try {
                const result = await markAsRead(id, userId);
                logAPI.success('markNotificationRead', userId, { id });
                return result;
            } catch (error) {
                logAPI.error('markNotificationRead', error as Error, userId, { id });
                throw error;
            }
        },
        markAllNotificationsRead: async (_: any, __: any, context: Context) => {
            const userId = context.user?.userId;
            if (!userId) {
                throw new Error('Authentication required');
            }

            logAPI.request('markAllNotificationsRead', userId, {});
            try {
                const result = await markAllAsRead(userId);
                logAPI.success('markAllNotificationsRead', userId, {});
                return result;
            } catch (error) {
                logAPI.error('markAllNotificationsRead', error as Error, userId);
                throw error;
            }
        },
        deleteNotification: async (_: any, { id }: { id: string }, context: Context) => {
            const userId = context.user?.userId;
            if (!userId) {
                throw new Error('Authentication required');
            }

            logAPI.request('deleteNotification', userId, { id });
            try {
                const result = await softDeleteNotification(id, userId);
                logAPI.success('deleteNotification', userId, { id });
                return result;
            } catch (error) {
                logAPI.error('deleteNotification', error as Error, userId, { id });
                throw error;
            }
        },
    },
    Notification: {
        createdAt: (parent: any) => parent.createdAt?.toISOString(),
        readAt: (parent: any) => parent.readAt?.toISOString(),
    }
};
