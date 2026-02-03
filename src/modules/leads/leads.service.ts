import { prisma } from '../../prisma/client';

interface CreateLeadParams {
    companyName: string;
    area: string;
    phone?: string;
    contactName?: string;
    mobile?: string;
    email?: string;
    addressInfo?: string;
    leadSource?: string;
    leadType?: string;
    interestedProduct?: string;
    stage?: 'New' | 'Contacted' | 'Interested' | 'Negotiation' | 'Converted' | 'Lost';
    priority?: 'Low' | 'Medium' | 'High';
    nextFollowupAt?: string;
    assignedToUserId?: string;
    storeLat?: number;
    storeLng?: number;
    storeLocationAccuracyM?: number;
    metadata?: string;
}

interface UpdateLeadParams {
    companyName?: string;
    area?: string;
    phone?: string;
    contactName?: string;
    mobile?: string;
    email?: string;
    addressInfo?: string;
    leadSource?: string;
    leadType?: string;
    interestedProduct?: string;
    stage?: 'New' | 'Contacted' | 'Interested' | 'Negotiation' | 'Converted' | 'Lost';
    priority?: 'Low' | 'Medium' | 'High';
    nextFollowupAt?: string;
    assignedToUserId?: string;
    storeLat?: number;
    storeLng?: number;
    storeLocationAccuracyM?: number;
    storeLocationUpdatedAt?: string;
    metadata?: string;
}

interface LeadFilter {
    assignedToUserId?: string;
    stage?: 'New' | 'Contacted' | 'Interested' | 'Negotiation' | 'Converted' | 'Lost';
    priority?: 'Low' | 'Medium' | 'High';
    area?: string;
}

export async function createLead(params: CreateLeadParams, userId: string) {
    const {
        companyName,
        area,
        phone,
        contactName,
        mobile,
        email,
        addressInfo,
        leadSource,
        leadType,
        interestedProduct,
        stage,
        priority,
        nextFollowupAt,
        assignedToUserId,
        storeLat,
        storeLng,
        storeLocationAccuracyM,
        metadata,
    } = params;

    return await prisma.lead.create({
        data: {
            companyName,
            area,
            phone,
            contactName,
            mobile,
            email,
            addressInfo,
            leadSource,
            leadType,
            interestedProduct,
            stage: stage || 'New',
            priority: priority || 'Medium',
            nextFollowupAt: nextFollowupAt ? new Date(nextFollowupAt) : null,
            assignedToUserId: assignedToUserId ? assignedToUserId : userId,
            storeLat,
            storeLng,
            storeLocationAccuracyM,
            storeLocationUpdatedAt: (storeLat && storeLng) ? new Date() : null,
            metadata: metadata ? JSON.parse(metadata) : null,
        },
        include: {
            assignedTo: true,
        },
    });
}

export async function updateLead(id: string, params: UpdateLeadParams) {
    const updateData: any = {};

    if (params.companyName !== undefined) updateData.companyName = params.companyName;
    if (params.area !== undefined) updateData.area = params.area;
    if (params.phone !== undefined) updateData.phone = params.phone;
    if (params.contactName !== undefined) updateData.contactName = params.contactName;
    if (params.mobile !== undefined) updateData.mobile = params.mobile;
    if (params.email !== undefined) updateData.email = params.email;
    if (params.addressInfo !== undefined) updateData.addressInfo = params.addressInfo;
    if (params.leadSource !== undefined) updateData.leadSource = params.leadSource;
    if (params.leadType !== undefined) updateData.leadType = params.leadType;
    if (params.interestedProduct !== undefined) updateData.interestedProduct = params.interestedProduct;
    if (params.stage !== undefined) updateData.stage = params.stage;
    if (params.priority !== undefined) updateData.priority = params.priority;
    if (params.nextFollowupAt !== undefined) {
        updateData.nextFollowupAt = params.nextFollowupAt ? new Date(params.nextFollowupAt) : null;
    }
    if (params.assignedToUserId !== undefined) updateData.assignedToUserId = params.assignedToUserId;
    if (params.storeLat !== undefined) updateData.storeLat = params.storeLat;
    if (params.storeLng !== undefined) updateData.storeLng = params.storeLng;
    if (params.storeLocationAccuracyM !== undefined) updateData.storeLocationAccuracyM = params.storeLocationAccuracyM;
    if (params.storeLocationUpdatedAt !== undefined) {
        updateData.storeLocationUpdatedAt = params.storeLocationUpdatedAt ? new Date(params.storeLocationUpdatedAt) : null;
    }
    if (params.metadata !== undefined) {
        updateData.metadata = params.metadata ? JSON.parse(params.metadata) : null;
    }

    // Update location timestamp if lat/lng changed
    if (params.storeLat !== undefined || params.storeLng !== undefined) {
        updateData.storeLocationUpdatedAt = new Date();
    }

    return await prisma.lead.update({
        where: { id },
        data: updateData,
        include: {
            assignedTo: true,
        },
    });
}

export async function getLeadById(id: string) {
    return await prisma.lead.findUnique({
        where: { id },
        include: {
            assignedTo: true,
            interactions: {
                orderBy: { occurredAt: 'desc' },
                take: 10, // Limit to last 10 interactions
            },
        },
    });
}

export async function getLeads(filter?: LeadFilter, limit: number = 50, offset: number = 0) {
    const where: any = {};

    if (filter?.assignedToUserId) {
        where.assignedToUserId = filter.assignedToUserId;
    }
    if (filter?.stage) {
        where.stage = filter.stage;
    }
    if (filter?.priority) {
        where.priority = filter.priority;
    }
    if (filter?.area) {
        where.area = { contains: filter.area, mode: 'insensitive' };
    }

    return await prisma.lead.findMany({
        where,
        include: {
            assignedTo: true,
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset,
    });
}

export async function getMyLeads(userId: string) {
    return await prisma.lead.findMany({
        where: { assignedToUserId: userId },
        include: {
            assignedTo: true,
        },
        orderBy: { createdAt: 'desc' },
    });
}

export async function assignLead(leadId: string, userId: string) {
    return await prisma.lead.update({
        where: { id: leadId },
        data: { assignedToUserId: userId },
        include: {
            assignedTo: true,
        },
    });
}

export async function deleteLead(id: string) {
    await prisma.lead.delete({
        where: { id },
    });
    return true;
}
