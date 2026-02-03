import { prisma } from '../../prisma/client';
import { ZohoUserPayload, ZohoLeadPayload, ZohoInteractionPayload } from './zoho.types';
import bcrypt from 'bcrypt';
import { InteractionMode, NotificationType } from '@prisma/client';
import { createNotification } from '../notifications/notifications.service';

export const zohoService = {
    async createOrUpdateUser(payload: ZohoUserPayload) {
        if (payload.fieldSalesId) {
            let user = await prisma.user.findUnique({
                where: { id: payload.fieldSalesId },
            });
            if (user) {
                return user;
            }
        }
        let user = await prisma.user.findUnique({
            where: { email: payload.email },
        });

        if (!user) {
            const hashedPassword = await bcrypt.hash('Unijoy@123', 10);
            user = await prisma.user.create({
                data: {
                    email: payload.email,
                    externalId: payload.zohoId,
                    displayName: payload.displayName,
                    passwordHash: hashedPassword,
                    role: payload.role || 'REP',
                    isActive: true,
                },
            });
        }
        return user;
    },

    async createOrUpdateLead(payload: ZohoLeadPayload) {
        // Find assigned user if email provided
        let assignedUser = null;
        if (payload.assignedToUserEmail) {
            assignedUser = await prisma.user.findUnique({
                where: { email: payload.assignedToUserEmail },
            });
        }

        let lead;
        if (payload.fieldSalesId) {
            lead = await prisma.lead.findFirst({
                where: { externalId: payload.fieldSalesId }, // Adjusted to match USER change
            });
        }

        if (!lead) {
            lead = await prisma.lead.create({
                data: {
                    externalId: payload.zohoId,
                    companyName: payload.companyName,
                    contactName: payload.contactName ?? undefined,
                    email: payload.email ?? undefined,
                    phone: payload.phone ?? undefined,
                    mobile: payload.mobile ?? undefined,
                    area: payload.area ?? '',
                    addressInfo: payload.addressInfo ?? undefined,
                    leadSource: payload.leadSource || 'Zoho',
                    leadType: payload.leadType ?? undefined,
                    interestedProduct: payload.interestedProduct ?? undefined,
                    stage: 'New',
                    assignedToUserId: assignedUser?.id,
                },
            });

            // Log notification if assigned
            if (assignedUser) {
                await createNotification(
                    assignedUser.id,
                    'New Lead Assigned',
                    `You have been assigned a new lead: ${payload.companyName}`,
                    NotificationType.LeadAssigned,
                    `/leads/${lead.id}`
                );
            }
        } else {
            // Optional: Update assignment if provided and different?
            if (assignedUser && lead.assignedToUserId !== assignedUser.id) {
                await prisma.lead.update({
                    where: { id: lead.id },
                    data: { assignedToUserId: assignedUser.id }
                });
                // Refresh lead
                lead = await prisma.lead.findUnique({ where: { id: lead.id } });

                // Log notification for assignment change
                await createNotification(
                    assignedUser.id,
                    'Lead Assigned',
                    `You have been assigned an existing lead: ${payload.companyName}`,
                    NotificationType.LeadAssigned,
                    `/leads/${lead?.id}`
                );
            }
        }
        return lead;
    },

    async createInteraction(payload: ZohoInteractionPayload) {
        // Note: USER changed payload to use external IDs, respecting that change
        const user = await prisma.user.findFirst({
            where: { externalId: payload.zohoUserId },
        });
        if (!user) throw new Error(`User not found: ${payload.zohoUserId}`);

        const lead = await prisma.lead.findFirst({
            where: { id: payload.fieldSaleslLeadId },
        });
        if (!lead) throw new Error(`Lead not found: ${payload.fieldSaleslLeadId}`);

        // Cast to any to avoid potential stale type issues
        const interactionDataAny: any = {
            subject: payload.subject,
            notes: payload.notes ?? undefined,
            occurredAt: payload.occurredAt ? new Date(payload.occurredAt) : new Date(),
            outcome: payload.outcome || 'visited',
            creationType: 'systemCreated',
            mode: InteractionMode.visit,
            leadId: lead.id,
            createdByUserId: user.id,
            assignedToUserId: user.id,
        };

        const interaction = await prisma.interaction.create({
            data: interactionDataAny,
        });

        // Log notification to the logged-in user (or assignee if different logic needed)
        // Request said: "log notification to the assigneduserid of the lead"
        if (lead.assignedToUserId) {
            const assigneeId = lead.assignedToUserId;
            // Don't notify if the creator is the assignee (self-interaction)??
            // Request says: "if interaction is created, log notification to the assigneduserid of the lead"
            // Usually field reps create interactions. If Zoho creates it using `externalUserId`, it might be a system sync.
            // Let's assume we notify the lead's assignee regardless, or maybe only if assignee != creator?
            // Simplest interpretation: Notify lead assignee.

            await createNotification(
                assigneeId,
                'You have a new task assigned by system',
                `A new interaction was logged for your lead: ${lead.companyName}`,
                NotificationType.InteractionScheduled,
                `/interactions/${interaction.id}`
            );
        }

        return interaction;
    }
};
