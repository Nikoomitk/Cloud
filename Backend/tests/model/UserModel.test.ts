import { HydratedDocument } from 'mongoose';
import { User, IUser, IUserMethods } from '../../src/model/UserModel';

let john: HydratedDocument<IUser, IUserMethods>;

beforeEach(async () => {
    john = await User.create({
        username: 'john',
        firstname: 'John',
        lastname: 'Doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'peter12345!',
        verified: false,
        admin: true,
        usedStorage: 10,
    });
});

describe('positiv cases', () => {
    describe('create user', () => {
        test('full body', async () => {
            const user = new User({
                username: 'peter123',
                firstname: 'Peter',
                lastname: 'Mueller',
                mail: 'peter@gmail.com',
                birthdate: '01.01.2000',
                password: 'peter12345!',
                verified: false,
                admin: true,
                usedStorage: 10,
            });
            await user.save();

            const userFound = await User.findById(user._id).exec();
            if (!userFound) throw new Error('user not found');

            expect(userFound.id).toBeDefined();
            expect(userFound.username).toBe('peter123');
            expect(userFound.firstname).toBe('Peter');
            expect(userFound.lastname).toBe('Mueller');
            expect(userFound.mail).toBe('peter@gmail.com');
            expect(userFound.birthdate).toBe('01.01.2000');
            expect(userFound.verified).toBeFalsy();
            expect(userFound.admin).toBeTruthy();
            expect(userFound.usedStorage).toBe(10);
            expect(userFound.createdAt).toBeDefined();

            const isPasswordSame = await user.isCorrectPassword('peter12345!');
            expect(isPasswordSame).toBeTruthy();
        });

        test('default values', async () => {
            const user = new User({
                username: 'peter123',
                firstname: 'Peter',
                lastname: 'Mueller',
                mail: 'peter@gmail.com',
                birthdate: '01.01.2000',
                password: 'peter12345!',
            });
            await user.save();

            const userFound = await User.findById(user._id).exec();
            if (!userFound) throw new Error('user not found');

            expect(userFound.verified).toBeFalsy();
            expect(userFound.admin).toBeFalsy();
            expect(userFound.usedStorage).toBe(0);
        });
    });

    describe('retrieve user', () => {
        test('by username', async () => {
            const userFound = await User.findOne({
                username: 'john',
            }).exec();

            expect(userFound).toBeDefined();
        });
    });

    describe('update user', () => {
        test('change email & password', async () => {
            await User.updateOne(
                { username: 'john' },
                {
                    username: 'new_username   ',
                    mail: 'new_mail@gmail.com',
                    password: 'new_password',
                }
            ).exec();

            const userFound = await User.findById(john._id).exec();
            if (!userFound) throw new Error('user not found');

            const isPasswordSame = await userFound.isCorrectPassword(
                'new_password'
            );

            expect(userFound.username).toBe('new_username');
            expect(userFound.mail).toBe('new_mail@gmail.com');
            expect(isPasswordSame).toBeTruthy();
        });
    });

    describe('delete user', () => {
        test('via mail', async () => {
            await User.deleteOne({
                mail: 'john@gmail.com',
            }).exec();

            const userFound = await User.findOne({
                username: 'john',
            }).exec();

            expect(userFound).toBeNull();
        });
    });

    describe('Type check', () => {
        test('', async () => {
            const userFound = await User.findOne({
                username: 'john',
            }).exec();

            if (!userFound) throw new Error('user not found');

            expect(typeof userFound.username).toBe('string');
            expect(typeof userFound.firstname).toBe('string');
            expect(typeof userFound.lastname).toBe('string');
            expect(typeof userFound.mail).toBe('string');
            expect(typeof userFound.birthdate).toBe('string');
            expect(typeof userFound.password).toBe('string');
            expect(typeof userFound.verified).toBe('boolean');
            expect(typeof userFound.admin).toBe('boolean');
            expect(typeof userFound.usedStorage).toBe('number');
            expect(typeof userFound.createdAt).toBe('object');
        });
    });
});

describe('negativ cases', () => {
    describe('create user', () => {
        test('missing required parameters', async () => {
            const user = new User({
                username: 'ben',
            });
            await expect(async () => await user.save()).rejects.toThrow();
        });

        test('duplicate unique parameter "username"', async () => {
            const user = new User({
                username: 'john',
                firstname: 'Ben',
                lastname: 'Mueller',
                mail: 'ben@gmail.com',
                birthdate: '01.01.2000',
                password: 'ben12345!',
            });
            await expect(async () => await user.save()).rejects.toThrow();
        });

        test('password not hashed, before .save()', async () => {
            const user = new User({
                username: 'john',
                firstname: 'Ben',
                lastname: 'Mueller',
                mail: 'ben@gmail.com',
                birthdate: '01.01.2000',
                password: 'ben12345!',
            });

            await expect(
                async () => await user.isCorrectPassword('ben12345!')
            ).rejects.toThrow();
        });
    });

    describe('retrieve user', () => {});

    describe('update user', () => {});

    describe('delete user', () => {
        // negativ case?
        test('invalid username', async () => {
            const user = await User.deleteOne({
                username: 'invalid_username',
            }).exec();

            expect(user.deletedCount).toBe(0);
        });
    });
});
