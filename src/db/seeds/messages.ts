import { db } from '@/db';
import { messages } from '@/db/schema';

async function main() {
    const sampleMessages = [
        {
            content: 'Hi Alice! I saw your request for help with groceries. Are you available this Saturday morning?',
            senderId: 'user_2',
            receiverId: 'user_1',
            read: 1,
            createdAt: new Date('2024-01-15T09:30:00').toISOString(),
            updatedAt: new Date('2024-01-15T09:30:00').toISOString(),
        },
        {
            content: 'Yes, that would be perfect! Would 10 AM work for you?',
            senderId: 'user_1',
            receiverId: 'user_2',
            read: 1,
            createdAt: new Date('2024-01-15T10:15:00').toISOString(),
            updatedAt: new Date('2024-01-15T10:15:00').toISOString(),
        },
        {
            content: '10 AM is great! Should I pick you up at your place or meet you at the store?',
            senderId: 'user_2',
            receiverId: 'user_1',
            read: 1,
            createdAt: new Date('2024-01-15T10:45:00').toISOString(),
            updatedAt: new Date('2024-01-15T10:45:00').toISOString(),
        },
        {
            content: 'Thank you so much for helping me with the groceries yesterday! You were a lifesaver!',
            senderId: 'user_1',
            receiverId: 'user_2',
            read: 1,
            createdAt: new Date('2024-01-20T15:00:00').toISOString(),
            updatedAt: new Date('2024-01-20T15:00:00').toISOString(),
        },
        {
            content: 'Hello Carol, I noticed you offer tutoring in math. My daughter needs help preparing for her exams. When are you available?',
            senderId: 'user_1',
            receiverId: 'user_3',
            read: 1,
            createdAt: new Date('2024-01-18T14:20:00').toISOString(),
            updatedAt: new Date('2024-01-18T14:20:00').toISOString(),
        },
        {
            content: 'Hi Alice! I have availability on Tuesday and Thursday evenings. What grade is your daughter in?',
            senderId: 'user_3',
            receiverId: 'user_1',
            read: 1,
            createdAt: new Date('2024-01-18T16:30:00').toISOString(),
            updatedAt: new Date('2024-01-18T16:30:00').toISOString(),
        },
        {
            content: 'She is in 8th grade. Tuesday evenings would work perfectly. What time?',
            senderId: 'user_1',
            receiverId: 'user_3',
            read: 0,
            createdAt: new Date('2024-01-18T17:10:00').toISOString(),
            updatedAt: new Date('2024-01-18T17:10:00').toISOString(),
        },
        {
            content: 'Hey Bob, I saw your offer to help with moving. I need to move some furniture this weekend. Are you still available?',
            senderId: 'user_4',
            receiverId: 'user_2',
            read: 1,
            createdAt: new Date('2024-01-22T11:00:00').toISOString(),
            updatedAt: new Date('2024-01-22T11:00:00').toISOString(),
        },
        {
            content: 'Hi David! Yes, I can help. What day works better for you, Saturday or Sunday?',
            senderId: 'user_2',
            receiverId: 'user_4',
            read: 1,
            createdAt: new Date('2024-01-22T12:30:00').toISOString(),
            updatedAt: new Date('2024-01-22T12:30:00').toISOString(),
        },
        {
            content: 'Sunday afternoon would be ideal. Around 2 PM? I have a truck but need help with the heavy items.',
            senderId: 'user_4',
            receiverId: 'user_2',
            read: 1,
            createdAt: new Date('2024-01-22T13:15:00').toISOString(),
            updatedAt: new Date('2024-01-22T13:15:00').toISOString(),
        },
        {
            content: 'Perfect! See you Sunday at 2 PM. Send me your address when you get a chance.',
            senderId: 'user_2',
            receiverId: 'user_4',
            read: 0,
            createdAt: new Date('2024-01-22T13:45:00').toISOString(),
            updatedAt: new Date('2024-01-22T13:45:00').toISOString(),
        },
        {
            content: 'Carol, do you happen to know anyone who can help with dog walking? I saw you help in the pet care category.',
            senderId: 'user_4',
            receiverId: 'user_3',
            read: 1,
            createdAt: new Date('2024-01-25T09:00:00').toISOString(),
            updatedAt: new Date('2024-01-25T09:00:00').toISOString(),
        },
        {
            content: 'Hi David! I actually do dog walking myself. What kind of schedule do you need?',
            senderId: 'user_3',
            receiverId: 'user_4',
            read: 1,
            createdAt: new Date('2024-01-25T10:30:00').toISOString(),
            updatedAt: new Date('2024-01-25T10:30:00').toISOString(),
        },
        {
            content: 'That is great! I need someone for weekday mornings, around 8 AM. My dog is a golden retriever, very friendly.',
            senderId: 'user_4',
            receiverId: 'user_3',
            read: 1,
            createdAt: new Date('2024-01-25T11:00:00').toISOString(),
            updatedAt: new Date('2024-01-25T11:00:00').toISOString(),
        },
        {
            content: 'Weekday mornings work for me! I love golden retrievers. When would you like to start?',
            senderId: 'user_3',
            receiverId: 'user_4',
            read: 0,
            createdAt: new Date('2024-01-25T11:30:00').toISOString(),
            updatedAt: new Date('2024-01-25T11:30:00').toISOString(),
        },
        {
            content: 'Bob, thank you again for helping with the move on Sunday! You made it so much easier.',
            senderId: 'user_4',
            receiverId: 'user_2',
            read: 1,
            createdAt: new Date('2024-01-28T18:00:00').toISOString(),
            updatedAt: new Date('2024-01-28T18:00:00').toISOString(),
        },
        {
            content: 'Happy to help, David! Let me know if you need anything else.',
            senderId: 'user_2',
            receiverId: 'user_4',
            read: 0,
            createdAt: new Date('2024-01-28T19:15:00').toISOString(),
            updatedAt: new Date('2024-01-28T19:15:00').toISOString(),
        },
        {
            content: 'Carol, the tutoring session went wonderfully! My daughter already feels more confident. Thank you!',
            senderId: 'user_1',
            receiverId: 'user_3',
            read: 0,
            createdAt: new Date('2024-01-30T20:30:00').toISOString(),
            updatedAt: new Date('2024-01-30T20:30:00').toISOString(),
        },
        {
            content: 'Hi Bob, I might need help with grocery shopping again next week. Would you be available on Wednesday?',
            senderId: 'user_1',
            receiverId: 'user_2',
            read: 0,
            createdAt: new Date('2024-02-01T10:00:00').toISOString(),
            updatedAt: new Date('2024-02-01T10:00:00').toISOString(),
        },
        {
            content: 'David, just confirming our dog walking schedule starts tomorrow at 8 AM. Looking forward to meeting your pup!',
            senderId: 'user_3',
            receiverId: 'user_4',
            read: 0,
            createdAt: new Date('2024-02-02T16:00:00').toISOString(),
            updatedAt: new Date('2024-02-02T16:00:00').toISOString(),
        },
    ];

    await db.insert(messages).values(sampleMessages);
    
    console.log('✅ Messages seeder completed successfully');
}

main().catch((error) => {
    console.error('❌ Seeder failed:', error);
});