import { prisma } from '../../prisma/client';

interface LogInteractionParams {
    leadId: string;
    userId: string;
    occurredAt?: string;
    mode: 'visit' | 'call' | 'message' | 'whatsapp';
    status?: 'pending' | 'in_progress' | 'completed';
    outcome?: string;
    notes?: string;
    nextFollowupAt?: string;
    visitLat?: number;
    visitLng?: number;
    visitAccuracyM?: number;
    distanceM?: number;
    locationStatus?: string;
}

interface UpdateInteractionParams {
    occurredAt?: string;
    mode?: 'visit' | 'call' | 'message' | 'whatsapp';
    status?: 'pending' | 'in_progress' | 'completed';
    outcome?: string;
    notes?: string;
    nextFollowupAt?: string;
    visitLat?: number;
    visitLng?: number;
    visitAccuracyM?: number;
    distanceM?: number;
    locationStatus?: string;
}

export async function getLeadInteractions(leadId: string) {
    return await prisma.interaction.findMany({
        where: { leadId },
        orderBy: { occurredAt: 'desc' },
    });
}

export async function getInteractionById(id: string) {
    return await prisma.interaction.findUnique({
        where: { id },
    });
}

export interface GetInteractionsFilter {
    leadId?: string;
    createdByUserId?: string;
    occurredAtStart?: string;
    occurredAtEnd?: string;
    mode?: ('visit' | 'call' | 'message' | 'whatsapp')[];
    status?: ('pending' | 'in_progress' | 'completed')[];
    outcome?: string[];
    limit?: number;
    offset?: number;
}

export async function getAllInteractions(filter: GetInteractionsFilter, userRole: string, userId: string) {
    const where: any = {};

    // RBAC: If role is REP, restrict to assigned leads
    if (userRole === 'REP') {
        where.lead = {
            assignedToUserId: userId
        };
    }

    // Apply filters
    if (filter.leadId) {
        where.leadId = filter.leadId;
    }

    if (filter.createdByUserId) {
        where.createdByUserId = filter.createdByUserId;
    }

    if (filter.occurredAtStart || filter.occurredAtEnd) {
        where.occurredAt = {};
        if (filter.occurredAtStart) {
            where.occurredAt.gte = new Date(filter.occurredAtStart);
        }
        if (filter.occurredAtEnd) {
            where.occurredAt.lte = new Date(filter.occurredAtEnd);
        }
    }

    if (filter.mode && filter.mode.length > 0) {
        where.mode = { in: filter.mode };
    }

    if (filter.status && filter.status.length > 0) {
        where.status = { in: filter.status };
    }

    if (filter.outcome && filter.outcome.length > 0) {
        where.outcome = { in: filter.outcome };
    }

    return await prisma.interaction.findMany({
        where,
        orderBy: { occurredAt: 'desc' },
        take: filter.limit,
        skip: filter.offset,
        include: {
            lead: true, // Include lead details if needed to verify assignment etc
        }
    });
}

export async function logInteractionForLead(params: LogInteractionParams) {
    const {
        leadId,
        userId,
        occurredAt,
        mode,
        status,
        outcome,
        notes,
        nextFollowupAt,
        visitLat,
        visitLng,
        visitAccuracyM,
        distanceM,
        locationStatus,
    } = params;

    // Default outcome to 'visited' if not provided
    const finalOutcome = outcome || 'visited';

    // Default occurredAt to now if not provided
    const finalOccurredAt = occurredAt ? new Date(occurredAt) : new Date();

    // Create the interaction
    const interaction = await prisma.interaction.create({
        data: {
            leadId,
            createdByUserId: userId,
            occurredAt: finalOccurredAt,
            mode,
            status: status || 'pending', // Default status
            outcome: finalOutcome,
            notes,
            nextFollowupAt: nextFollowupAt ? new Date(nextFollowupAt) : null,
            visitLat,
            visitLng,
            visitAccuracyM,
            distanceM,
            locationStatus,
            subject: `Interaction via ${mode}`, // Default subject
            creationType: 'selfCreated', // Default creation type
        },
    });

    // Update the lead's last_interaction_at and optionally next_followup_at
    const lead = await prisma.lead.update({
        where: { id: leadId },
        data: {
            lastInteractionAt: finalOccurredAt,
            ...(nextFollowupAt && { nextFollowupAt: new Date(nextFollowupAt) }),
        },
    });

    return { interaction, lead };
}

export async function updateInteraction(id: string, patch: UpdateInteractionParams) {
    // First, get the current interaction to preserve outcome if not provided
    const currentInteraction = await prisma.interaction.findUnique({
        where: { id },
        include: { lead: true },
    });

    if (!currentInteraction) {
        throw new Error('Interaction not found');
    }

    // Ensure outcome never becomes null
    const finalOutcome = patch.outcome !== undefined ? patch.outcome : currentInteraction.outcome;

    // Update the interaction
    const updatedInteraction = await prisma.interaction.update({
        where: { id },
        data: {
            ...(patch.occurredAt && { occurredAt: new Date(patch.occurredAt) }),
            ...(patch.mode && { mode: patch.mode }),
            ...(patch.status && { status: patch.status }),
            outcome: finalOutcome,
            ...(patch.notes !== undefined && { notes: patch.notes }),
            ...(patch.nextFollowupAt !== undefined && {
                nextFollowupAt: patch.nextFollowupAt ? new Date(patch.nextFollowupAt) : null
            }),
            ...(patch.visitLat !== undefined && { visitLat: patch.visitLat }),
            ...(patch.visitLng !== undefined && { visitLng: patch.visitLng }),
            ...(patch.visitAccuracyM !== undefined && { visitAccuracyM: patch.visitAccuracyM }),
            ...(patch.distanceM !== undefined && { distanceM: patch.distanceM }),
            ...(patch.locationStatus !== undefined && { locationStatus: patch.locationStatus }),
        },
    });

    // Check if this is the latest interaction for the lead
    const latestInteraction = await prisma.interaction.findFirst({
        where: { leadId: currentInteraction.leadId },
        orderBy: { occurredAt: 'desc' },
    });

    // If this is the latest interaction and nextFollowupAt was updated, propagate to lead
    if (latestInteraction?.id === id && patch.nextFollowupAt !== undefined) {
        await prisma.lead.update({
            where: { id: currentInteraction.leadId },
            data: {
                nextFollowupAt: patch.nextFollowupAt ? new Date(patch.nextFollowupAt) : null,
            },
        });
    }

    return updatedInteraction;
}
