export const typeDefs = `#graphql
  type Query {
    health: Health!
  }

  type Health {
    ok: Boolean!
    timestamp: String!
  }
`;
