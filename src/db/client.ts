import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';
import config from '../config/config';

const adapter = new PrismaPg({
  connectionString: config.DB_URL!,
});

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma =
  globalForPrisma.prisma || new PrismaClient({
  log: ['info'],
  adapter,
}).$extends({query: {
  $allModels: {
    async create({ args, query }) {
      args = args ?? {};
      args.data.createdAt = new Date();
      args.data.updatedAt = new Date();
      return query(args);
    },

    async update({ args, query }) {
      args = args ?? {};
      args.data.updatedAt = new Date();
      return query(args);
    },

    async createManyAndReturn({ args, query }){
      args = args ?? {};
      if(Array.isArray(args.data)){
        let modifiedData = args.data.map(record => {
          return {
            ...record,
            createdAt: new Date(),
            updatedAt: new Date(),
          }
        });
        args.data = modifiedData as typeof args.data;
      }
      return query(args);
    },
    
    async updateManyAndReturn({ args, query }){
      args = args ?? {};
      if(Array.isArray(args.data)){
        let modifiedData = args.data.map(record => {
          return {
            ...record,
            updatedAt: new Date(),
          }
        });
        args.data = modifiedData as typeof args.data;
      }
      return query(args);
    }
  }
}});

if (process.env.NODE_ENV !== 'production') 
    globalForPrisma.prisma = prisma
