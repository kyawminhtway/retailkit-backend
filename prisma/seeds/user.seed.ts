import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';
import config from '../../src/config/config';
import UserService from '../../src/modules/app-user/services';
import type { NullableRecord } from '../../src/types/nullable-record';
import { AppUserGet, type AppUserData } from '../../src/modules/app-user/types';


const adapter = new PrismaPg({
    connectionString: config.DB_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
    let admin: NullableRecord<AppUserData> = await prisma.appUser.findFirst({ where: { username: 'admin' }, ...AppUserGet });
    if(!admin){
        let password = await UserService.hashPassword('admin');
        admin = await prisma.appUser.create({
            data: {
                name: 'Admin',
                username: 'admin',
                password: password,
                createdAt: new Date(),
                updatedAt: new Date(),
            }
        });
    }
}

main().then(async () => {
    await prisma.$disconnect();
}).catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});

