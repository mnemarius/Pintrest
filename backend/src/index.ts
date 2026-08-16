const { ApolloServer } = require('apollo-server');
const { typeDefs, resolvers } = require('./graphql/index');
const { prisma } = require('./database');
const jwt = require('jsonwebtoken');
import type { Request } from 'express';

const port = process.env.PORT || 3001;
const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost';
const JWT_SECRET = process.env.JWT_SECRET;

const server = new ApolloServer({
  typeDefs,
  resolvers,
  cache: "bounded",
  context: async ({ req }: { req: Request }) => {
    // Extract token from Authorization header
    let user = null;
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        user = await prisma.users.findUnique({
          where: { id: decoded.userId }
        });
      } catch (error) {
        console.log('Invalid token');
      }
    }

    return {
      user,
      prisma
    };
  },
  cors: {
    origin: true, // we should change this if we are ever planning on hosting on a domain (example: pintrest.no)
    credentials: true,
  },
});

server.listen({ port, host }).then(({ url }: { url: string }) => {
  if (process.env.NODE_ENV === 'production') {
    console.log(`Server runs at ${url}`);
  } else if (process.env.NODE_ENV !== 'production') {
    console.log(`Server runs at http://localhost:${port}/`);
    console.log(`🔒 Development mode: Server accessible only on localhost`);
  }
});
