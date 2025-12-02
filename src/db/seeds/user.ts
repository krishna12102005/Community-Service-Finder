import { db } from '@/db';
import { user } from '@/db/schema';

async function main() {
    const now = Date.now();
    
    const sampleUsers = [
        {
            id: 'user_1',
            name: 'Alice Johnson',
            email: 'alice.johnson@example.com',
            emailVerified: true,
            image: null,
            createdAt: new Date(now),
            updatedAt: new Date(now),
        },
        {
            id: 'user_2',
            name: 'Bob Martinez',
            email: 'bob.martinez@example.com',
            emailVerified: true,
            image: null,
            createdAt: new Date(now),
            updatedAt: new Date(now),
        },
        {
            id: 'user_3',
            name: 'Carol Williams',
            email: 'carol.williams@example.com',
            emailVerified: true,
            image: null,
            createdAt: new Date(now),
            updatedAt: new Date(now),
        },
        {
            id: 'user_4',
            name: 'David Chen',
            email: 'david.chen@example.com',
            emailVerified: true,
            image: null,
            createdAt: new Date(now),
            updatedAt: new Date(now),
        },
        {
            id: 'user_5',
            name: 'Emma Davis',
            email: 'emma.davis@example.com',
            emailVerified: true,
            image: null,
            createdAt: new Date(now),
            updatedAt: new Date(now),
        }
    ];

    await db.insert(user).values(sampleUsers);
    
    console.log('✅ Users seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});