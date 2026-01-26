export const authTypeDefs = `#graphql
  type User {
    id: String!
    email: String!
    displayName: String
    role: String!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Mutation {
    register(email: String!, password: String!, displayName: String): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
  }
`;
