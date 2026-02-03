export const leadTypeDefs = `#graphql
  enum LeadStage {
    New
    Contacted
    Interested
    Negotiation
    Converted
    Lost
  }

  enum LeadPriority {
    Low
    Medium
    High
  }

  type Lead {
    id: ID!
    companyName: String
    area: String!
    phone: String
    contactName: String
    mobile: String
    email: String
    addressInfo: String
    leadSource: String
    leadType: String
    interestedProduct: String
    stage: LeadStage!
    priority: LeadPriority
    nextFollowupAt: String
    lastInteractionAt: String
    assignedToUserId: String
    assignedTo: User
    storeLat: Float
    storeLng: Float
    storeLocationAccuracyM: Int
    storeLocationUpdatedAt: String
    metadata: String
    createdAt: String!
    updatedAt: String!
    interactions: [Interaction!]
  }

  input CreateLeadInput {
    companyName: String
    area: String!
    phone: String
    contactName: String
    mobile: String
    email: String
    addressInfo: String
    leadSource: String
    leadType: String
    interestedProduct: String
    stage: LeadStage
    priority: LeadPriority
    nextFollowupAt: String
    assignedToUserId: String
    storeLat: Float
    storeLng: Float
    storeLocationAccuracyM: Int
    storeLocationUpdatedAt: String
    metadata: String
  }

  input UpdateLeadInput {
    companyName: String
    area: String
    phone: String
    contactName: String
    mobile: String
    email: String
    addressInfo: String
    leadSource: String
    leadType: String
    interestedProduct: String
    stage: LeadStage
    priority: LeadPriority
    nextFollowupAt: String
    assignedToUserId: String
    storeLat: Float
    storeLng: Float
    storeLocationAccuracyM: Int
    storeLocationUpdatedAt: String
    metadata: String
  }

  input LeadFilterInput {
    assignedToUserId: String
    stage: LeadStage
    priority: LeadPriority
    area: String
  }

  extend type Query {
    lead(id: ID!): Lead
    leads(filter: LeadFilterInput, limit: Int, offset: Int): [Lead!]!
    myLeads(limit: Int, offset: Int): [Lead!]!
  }

  extend type Mutation {
    createLead(input: CreateLeadInput!): Lead!
    updateLead(id: ID!, input: UpdateLeadInput!): Lead!
    assignLead(leadId: ID!, userId: ID!): Lead!
    deleteLead(id: ID!): Boolean!
  }
`;
