import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

beforeAll(async () => {
    if (!process.env.MONGO_URI) {
        throw new Error('MongoDB URI not set, please fix globalSetup.');
    }
    await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
});

afterEach(async () => {
    const collections = Object.values(mongoose.connection.collections);
    for (const collection of collections) {
        await collection.deleteMany({});
    }
});
