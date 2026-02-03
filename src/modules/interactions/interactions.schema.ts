export const interactionTypeDefs = `#graphql
  enum InteractionMode {
    visit
    call
    message
    whatsapp
  }

  enum InteractionStatus {
    pending
    in_progress
    completed
  }

  type Interaction {
    id: ID!
    leadId: ID!
    lead: Lead
    createdByUserId: ID!
    occurredAt: String!
    mode: InteractionMode!
    status: InteractionStatus!
    outcome: String!
    notes: String
    nextFollowupAt: String
    visitLat: Float
    visitLng: Float
    visitAccuracyM: Int
    distanceM: Int
    locationStatus: String
    createdAt: String!
    updatedAt: String!
  }

  input LogInteractionInput {
    leadId: ID!
    occurredAt: String
    mode: InteractionMode!
    status: InteractionStatus
    outcome: String
    notes: String
    nextFollowupAt: String
    visitLat: Float
    visitLng: Float
    visitAccuracyM: Int
    distanceM: Int
    locationStatus: String
  }

  input UpdateInteractionInput {
    occurredAt: String
    mode: InteractionMode
    status: InteractionStatus
    outcome: String
    notes: String
    nextFollowupAt: String
    visitLat: Float
    visitLng: Float
    visitAccuracyM: Int
    distanceM: Int
    locationStatus: String
  }

  type LogInteractionPayload {
    interaction: Interaction!
    lead: Lead!
  }

  input InteractionFilterInput {
    leadId: ID
    createdByUserId: ID
    occurredAtStart: String
    occurredAtEnd: String
    mode: [InteractionMode!]
    status: [InteractionStatus!]
    outcome: [String!]
    limit: Int
    offset: Int
  }

  extend type Query {
    leadInteractions(leadId: ID!): [Interaction!]!
    interaction(id: ID!): Interaction
    getInteractions(filter: InteractionFilterInput): [Interaction!]!
  }

  extend type Mutation {
    logInteraction(input: LogInteractionInput!): LogInteractionPayload!
    updateInteraction(id: ID!, patch: UpdateInteractionInput!): Interaction!
  }
`;
