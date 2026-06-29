import { HydratedDocument } from 'mongoose';
import { User, IUser } from '../../src/model/UserModel';
import {
    verifyUserAndCreateJWT,
    verifyJWT,
} from '../../src/services/JWTService';
import { env } from '../../src/config/configENV';
import { sign, JsonWebTokenError } from 'jsonwebtoken';
import { AuthenticationError, JWTError } from '../../src/core/CustomErrors';

let bob: HydratedDocument<IUser>;
let john: HydratedDocument<IUser>;

beforeEach(async () => {
    bob = await User.create({
        username: 'bob',
        firstname: 'Bob',
        lastname: 'Doe',
        mail: 'bob@gmail.com',
        birthdate: '01.01.2000',
        password: 'bob12345!',
    });

    john = await User.create({
        username: 'john',
        firstname: 'John',
        lastname: 'Doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'peter12345!',
        admin: true,
    });
});

describe('positive cases', () => {
    test('verify and create JWT with mail', async () => {
        const result = await verifyUserAndCreateJWT(bob.mail, 'bob12345!');

        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
    });

    test('verify and create JWT with username', async () => {
        const result = await verifyUserAndCreateJWT(bob.username, 'bob12345!');

        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
    });

    test('verify JWT', async () => {
        const jwtString = await verifyUserAndCreateJWT(bob.mail, 'bob12345!');

        const result = verifyJWT(jwtString);
        expect(result).toBeDefined();
        expect(typeof result.exp).toBe('number');
        expect(result.id).toBe(bob.id);
        expect(result.role).toBe('u');
    });
});

describe('negative cases', () => {
    describe('create JWT', () => {
        test('invalid user login', async () => {
            await expect(
                async () =>
                    await verifyUserAndCreateJWT(
                        'invalid_email',
                        'invalid_password'
                    )
            ).rejects.toThrow(AuthenticationError);
        });
    });

    describe('verify JWT', () => {
        test('no token', async () => {
            expect(() => verifyJWT(undefined)).toThrow(JWTError);
        });

        test('invalid jwt string', async () => {
            const token = sign('stringPayload', env.JWT_SECRET);

            expect(() => verifyJWT(token)).toThrow(JWTError);
        });
    });
});
