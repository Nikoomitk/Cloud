import { HydratedDocument } from 'mongoose';
import { User, IUser } from '../../src/model/UserModel';
import { login } from '../../src/services/LoginService';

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

describe('login', () => {
    test('valid user - username, user role', async () => {
        const result = await login(bob.username, 'bob12345!');
        expect(result).toStrictEqual({ id: bob.id, role: 'u' });
    });

    test('valid user - mail, user role', async () => {
        const result = await login(bob.mail, 'bob12345!');
        expect(result).toStrictEqual({ id: bob.id, role: 'u' });
    });

    test('valid user, admin role', async () => {
        const result = await login(john.mail, 'peter12345!');
        expect(result).toStrictEqual({ id: john.id, role: 'a' });
    });

    test('invalid user', async () => {
        const result = await login('wrong_mail@gmail.com', 'wrong_password');
        expect(result).toBe(false);
    });
});
