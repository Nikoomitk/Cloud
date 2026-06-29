import { HydratedDocument } from 'mongoose';
import { User, IUser } from '../../src/model/UserModel';
import {
    createUser,
    getAllUser,
    getUser,
    updateUser,
    deleteUser,
} from '../../src/services/UserService';
import { UserResource } from '../../src/core/Resources';
import { UserNotFoundError } from '../../src/core/CustomErrors';

let john: HydratedDocument<IUser>;
let peter: HydratedDocument<IUser>;

beforeEach(async () => {
    john = new User({
        username: 'john',
        firstname: 'John',
        lastname: 'Doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'john12345!',
        verified: true,
        admin: true,
        usedStorage: 10,
    });

    peter = await User.create({
        username: 'peter',
        firstname: 'Peter',
        lastname: 'Mueller',
        mail: 'peter@gmail.com',
        birthdate: '01.01.2000',
        password: 'peter12345!',
    });
});

describe('positive cases', () => {
    describe('create user', () => {
        test('full body', async () => {
            const user = await createUser({
                username: 'bob',
                firstname: 'Bob',
                lastname: 'Doe',
                mail: 'bob@gmail.com',
                birthdate: '01.01.2000',
                password: 'peter12345!',
            });
            if (!user) {
                throw new Error('not created');
            }

            expect(user.id).toBeDefined();
            expect(user.username).toBe('bob');
            expect(user.firstname).toBe('Bob');
            expect(user.lastname).toBe('Doe');
            expect(user.mail).toBe('bob@gmail.com');
            expect(user.birthdate).toBe('01.01.2000');
            expect(user.password).toBeUndefined();
        });

        test('default values', async () => {
            const user = await createUser({
                username: 'bob',
                firstname: 'Bob',
                lastname: 'Doe',
                mail: 'bob@gmail.com',
                birthdate: '01.01.2000',
                password: 'john12345!',
            });
            if (!user) {
                throw new Error('not created');
            }

            expect(user.id).toBeDefined();
            expect(user.verified).toBeFalsy();
            expect(user.admin).toBeFalsy();
            expect(user.usedStorage).toBe(0);
        });
    });

    describe('retrieve user', () => {
        test('get all users', async () => {
            const users = await getAllUser();
            if (!users || users.length === 0) {
                throw new Error('no users found');
            }

            expect(users.length).toBe(1);
            expect(users[0].id).toBeDefined();
            expect(users[0].username).toBe(peter.username);
            expect(users[0].password).toBeUndefined();
        });

        test('get user by id', async () => {
            const user = await getUser(peter.id);
            if (!user) {
                throw new Error('no users found');
            }

            expect(user.id).toBeDefined();
            expect(user.username).toBe(peter.username);
            expect(user.password).toBeUndefined();
        });
    });

    describe('update user', () => {
        test('change mail & used storage', async () => {
            peter.mail = 'new_mail@gmail.com';
            peter.usedStorage = 20;
            const updatedUser = await updateUser(peter);

            expect(updatedUser.mail).toBe('new_mail@gmail.com');
            expect(updatedUser.usedStorage).toBe(20);
            expect(updatedUser.password).toBeUndefined();
        });
    });

    describe('delete user', () => {
        test('delete', async () => {
            await deleteUser(peter.id);

            await expect(async () => await getUser(peter.id)).rejects.toThrow();
        });
    });
});

describe('negative cases', () => {
    describe('retrieve user', () => {
        test('no id', async () => {
            await expect(async () => await getUser('')).rejects.toThrow(
                UserNotFoundError
            );
        });

        test('invalid id', async () => {
            await expect(
                async () => await getUser('681cebdc491828b5ab71f222')
            ).rejects.toThrow(UserNotFoundError);
        });
    });

    describe('update user', () => {
        test('user id missing', async () => {
            const userRes: UserResource = {
                id: '',
                username: '',
                firstname: '',
                lastname: '',
                mail: '',
                birthdate: '',
            };

            await expect(async () => await updateUser(userRes)).rejects.toThrow(
                UserNotFoundError
            );
        });

        test('invalid id', async () => {
            await expect(async () => await updateUser(john)).rejects.toThrow(
                UserNotFoundError
            );
        });
    });

    describe('delete user', () => {
        test('no id', async () => {
            await expect(async () => await deleteUser('')).rejects.toThrow(
                UserNotFoundError
            );
        });

        test('invalid id', async () => {
            await expect(
                async () => await deleteUser('681cebdc491828b5ab71f222')
            ).rejects.toThrow(UserNotFoundError);
        });
    });
});
