import { db } from '@/db';
import { userRoles } from '@/db/schema';

async function main() {
    const sampleUserRoles = [
        {
            userId: 'user_1',
            role: 'seeker',
            createdAt: new Date().toISOString(),
        },
        {
            userId: 'user_2',
            role: 'helper',
            createdAt: new Date().toISOString(),
        },
        {
            userId: 'user_3',
            role: 'helper',
            createdAt: new Date().toISOString(),
        },
        {
            userId: 'user_4',
            role: 'seeker',
            createdAt: new Date().toISOString(),
        },
        {
            userId: 'user_5',
            role: 'admin',
            createdAt: new Date().toISOString(),
        }
    ];

    await db.insert(userRoles).values(sampleUserRoles);
    
    console.log('✅ User roles seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});