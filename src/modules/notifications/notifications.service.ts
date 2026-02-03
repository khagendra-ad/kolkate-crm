import { prisma } from '../../prisma/client';
import { NotificationType } from '@prisma/client';

export async function getUserNotifications(userId: string, unreadOnly?: boolean, limit: number = 20, offset: number = 0) {
    return await prisma.notification.findMany({
        where: {
            userId,
            isDeleted: false,
            ...(unreadOnly ? { readStatus: false } : {}),
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
    });
}

export async function getUnreadCount(userId: string) {
    return await prisma.notification.count({
        where: {
            userId,
            isDeleted: false,
            readStatus: false,
        },
    });
}

export async function createNotification(
    userId: string,
    title: string,
    description: string,
    type: NotificationType,
    link?: string
) {
    return await prisma.notification.create({
        data: {
            userId,
            title,
            description,
            type,
            link,
        },
    });
}

export async function markAsRead(id: string, userId: string) {
    const notification = await prisma.notification.findFirst({
        where: { id, userId },
    });

    if (!notification) {
        throw new Error('Notification not found');
    }

    return await prisma.notification.update({
        where: { id },
        data: {
            readStatus: true,
            readAt: new Date(),
        },
    });
}

export async function markAllAsRead(userId: string) {
    await prisma.notification.updateMany({
        where: {
            userId,
            readStatus: false,
            isDeleted: false,
        },
        data: {
            readStatus: true,
            readAt: new Date(),
        },
    });
    return true;
}

export async function softDeleteNotification(id: string, userId: string) {
    const notification = await prisma.notification.findFirst({
        where: { id, userId },
    });

    if (!notification) {
        throw new Error('Notification not found');
    }

    await prisma.notification.update({
        where: { id },
        data: { isDeleted: true },
    });

    return true;
}
