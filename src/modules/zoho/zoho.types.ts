export interface ZohoUserPayload {
    fieldSalesId?: string
    zohoId: string;
    email: string;
    displayName: string;
    role?: 'ADMIN' | 'REP' | 'MANAGER';
}

export interface ZohoLeadPayload {
    fieldSalesId?: string;
    zohoId: string;
    companyName: string;
    contactName?: string;
    email?: string;
    phone?: string;
    mobile?: string;
    area?: string;
    addressInfo?: string;
    leadSource?: string;
    leadType?: string;
    interestedProduct?: string;
    assignedToUserEmail?: string; // Link to user
}

export interface ZohoInteractionPayload {
    subject: string;
    notes?: string;
    occurredAt?: string;
    outcome?: string;
    zohoUserId: string; // Link to user
    fieldSaleslLeadId: string; // Link to lead
}
