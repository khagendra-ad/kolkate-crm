export const notificationTypeDefs = `#graphql
  enum NotificationType {
    LeadAssigned
    InteractionScheduled
    System
  }

  type Notification {
    id: ID!
    userId: ID!
    link: String
    title: String!
    description: String!
    type: NotificationType!
    readStatus: Boolean!
    readAt: String
    createdAt: String!
  }

  extend type Query {
    myNotifications(unreadOnly: Boolean, limit: Int, offset: Int): [Notification!]!
    unreadNotificationCount: Int!
  }

  extend type Mutation {
    markNotificationRead(id: ID!): Notification!
    markAllNotificationsRead: Boolean!
    deleteNotification(id: ID!): Boolean!
  }
`;
