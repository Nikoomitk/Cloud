import app from '../../src/app';
import supertest from 'supertest';
import { HydratedDocument } from 'mongoose';
import { performAuthentication, supertestWithAuth } from '../supertestWithAuth';
import { IUser, User } from '../../src/model/UserModel';
import * as UserService from '../../src/services/UserService';

const user_uri = '/api/user';
let userAdmin: HydratedDocument<IUser>;
let userNormal: HydratedDocument<IUser>;

beforeEach(async () => {
    await User.deleteMany({});
    userAdmin = await User.create({
        username: 'john',
        firstname: 'John',
        lastname: 'Doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'gBawg.421!wW',
        admin: true,
    });

    userNormal = await User.create({
        username: 'bob',
        firstname: 'Bob',
        lastname: 'Thomas',
        mail: 'bob@gmail.com',
        birthdate: '01.01.2000',
        password: 'gBawg.421!wW',
    });
});

describe('positive cases', () => {
    // describe('POST', () => {
    //     test('full body', async () => {
    //         const testee = supertest(app);

    //         const response = await testee.post(`${user_uri}`).send({
    //             username: 'peter',
    //             firstname: 'Peter',
    //             lastname: 'Mueller',
    //             mail: 'peter@gmail.com',
    //             birthdate: '01.01.2000',
    //             password: 'pETer62952!pe',
    //         });
    //         expect(response.status).toBe(201);
    //         expect(response.body.id).toBeDefined();
    //         expect(response.body.username).toBe('peter');
    //         expect(response.body.firstname).toBe('Peter');
    //         expect(response.body.lastname).toBe('Mueller');
    //         expect(response.body.mail).toBe('peter@gmail.com');
    //         expect(response.body.birthdate).toBe('01.01.2000');
    //         expect(response.body.usedStorage).toBe(100);
    //         expect(response.body.createdAt).toBeDefined();
    //         expect(response.body.password).toBeUndefined();
    //     });

    //     test('default values', async () => {
    //         const testee = supertest(app);
    //         const response = await testee.post(`${user_uri}`).send({
    //             username: 'peter',
    //             firstname: 'Peter',
    //             lastname: 'Mueller',
    //             mail: 'peter@gmail.com',
    //             birthdate: '01.01.2000',
    //             password: 'pETer62952!pe',
    //         });
    //         expect(response.status).toBe(201);
    //         expect(response.body.verified).toBeFalsy();
    //         expect(response.body.admin).toBeFalsy();
    //         expect(response.body.usedStorage).toBe(0);
    //     });
    // });

    describe('GET', () => {
        test('retrieve all users', async () => {
            const cookie = await performAuthentication(
                userAdmin.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${user_uri}/all`);
            expect(response.status).toBe(200);
            expect(typeof response.body).toBe('object');
            expect(response.body.length).toBe(2);
        });

        test('retrieve user by id', async () => {
            const cookie = await performAuthentication(
                userAdmin.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${user_uri}/${userNormal._id}`);
            expect(response.status).toBe(200);
            expect(response.body.id).toBeDefined();
            expect(response.body.username).toBe(userNormal.username);
            expect(response.body.firstname).toBe(userNormal.firstname);
            expect(response.body.lastname).toBe(userNormal.lastname);
            expect(response.body.mail).toBe(userNormal.mail);
            expect(response.body.birthdate).toBe(userNormal.birthdate);
            expect(response.body.verified).toBeFalsy();
            expect(response.body.admin).toBeFalsy();
            expect(response.body.usedStorage).toBe(0);
            expect(response.body.createdAt).toBeDefined();
            expect(response.body.password).toBeUndefined();
        });
    });

    describe('PUT', () => {
        test('change password & username values', async () => {
            const cookie = await performAuthentication(
                userNormal.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .put(`${user_uri}/${userNormal._id}`)
                .send({
                    username: 'bob_new',
                    password: 'gBawg.421!wW_new',
                });
            expect(response.status).toBe(200);
            expect(response.body.id).toBeDefined();
            expect(response.body.password).toBeUndefined();
        });
    });

    describe('DELETE', () => {
        test('user by id - self delete', async () => {
            // login as normal user
            const cookie = await performAuthentication(
                userNormal.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(
                `${user_uri}/${userNormal._id}`
            );
            expect(response.status).toBe(204);
        });

        test('user by id - admin delete', async () => {
            // login as admin
            const cookie = await performAuthentication(
                userAdmin.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(
                `${user_uri}/${userNormal._id}`
            );
            expect(response.status).toBe(204);
        });
    });
});

describe('negative cases', () => {
    // describe('POST', () => {
    //     test('duplicate username - mongoose error', async () => {
    //         const testee = supertest(app);
    //         const response = await testee.post(`${user_uri}`).send({
    //             username: 'john',
    //             firstname: 'Johnson',
    //             lastname: 'Mueller',
    //             mail: 'john123@gmail.com',
    //             birthdate: '01.01.2000',
    //             password: 'gBawg.421!wW',
    //         });
    //         expect(response.status).toBe(500);
    //         expect(response.body.id).toBeUndefined();
    //         expect(response.body.id).toBeUndefined();
    //         expect(typeof response.body.error).toBe('object');
    //         expect(response.body.error.name).toBe('AuthenticationError');
    //     });

    //     test('coverage - call next(err) when createUser throws', async () => {
    //         // mock Service
    //         jest.spyOn(UserService, 'createUser').mockRejectedValueOnce(
    //             new Error('DB exploded')
    //         );

    //         const cookie = await performAuthentication(
    //             'john@gmail.com',
    //             'gBawg.421!wW'
    //         );
    //         const testee = supertestWithAuth(app, cookie);

    //         const response = await testee.post(`${user_uri}`).send({
    //             username: 'peter',
    //             firstname: 'Peter',
    //             lastname: 'Mueller',
    //             mail: 'peter@gmail.com',
    //             birthdate: '01.01.2000',
    //             password: 'pETer62952!pe',
    //         });
    //         expect(response.status).toBe(500);
    //         expect(response.body.id).toBeUndefined();
    //         expect(typeof response.body.error).toBe('object');
    //         expect(response.body.error.name).toBe('AuthenticationError');
    //     });
    // });

    describe('GET', () => {
        test('retrieve all users without admin permission', async () => {
            const cookie = await performAuthentication(
                userNormal.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${user_uri}/all`);
            expect(response.status).toBe(403);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('AuthorizationError');
        });

        test('retrieve user without admin permission', async () => {
            const cookie = await performAuthentication(
                userNormal.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${user_uri}/${userAdmin._id}`);
            expect(response.status).toBe(403);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('AuthorizationError');
        });

        test('retrieve user with invalid id', async () => {
            const cookie = await performAuthentication(
                userNormal.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(
                `${user_uri}/610638ah0b15aa952b966904`
            );
            expect(response.status).toBe(400);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('ValidationError');
        });

        test('coverage - call next(err) when getAllUser throws', async () => {
            // mock Service
            jest.spyOn(UserService, 'getAllUser').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${user_uri}/all`);
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');
        });

        test('coverage - call next(err) when getUser throws', async () => {
            // mock Service
            jest.spyOn(UserService, 'getUser').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${user_uri}/${userNormal._id}`);
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');
        });
    });

    describe('PUT', () => {
        test('not authorised', async () => {
            const cookie = await performAuthentication(
                userNormal.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .put(`${user_uri}/${userAdmin._id}`)
                .send({
                    username: 'bob_new',
                });
            expect(response.status).toBe(403);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('AuthorizationError');
        });

        test('coverage - call next(err) when updateUser throws', async () => {
            // mock Service
            jest.spyOn(UserService, 'updateUser').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .put(`${user_uri}/${userAdmin._id}`)
                .send({
                    username: 'john_new',
                });
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');
        });
    });

    describe('DELETE', () => {
        test('not authorised', async () => {
            const cookie = await performAuthentication(
                userNormal.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(
                `${user_uri}/${userAdmin._id}`
            );
            expect(response.status).toBe(403);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('AuthorizationError');
        });

        test('nonexistent user id', async () => {
            const cookie = await performAuthentication(
                userNormal.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(
                `${user_uri}/610638ah0b15aa952b966904`
            );
            expect(response.status).toBe(400);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('ValidationError');
        });

        test('coverage - call next(err) when deleteUser throws', async () => {
            // mock Service
            jest.spyOn(UserService, 'deleteUser').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(
                `${user_uri}/${userNormal._id}`
            );
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');
        });
    });

    describe('validation errors', () => {
        describe('POST', () => {
            describe('invalid data', () => {
                test('invalid username length', async () => {
                    const testee = supertest(app);
                    const response = await testee.post(`${user_uri}`).send({
                        username: '',
                        firstname: 'Peter',
                        lastname: 'Mueller',
                        mail: 'peter@gmail.com',
                        birthdate: '01.01.2000',
                        password: 'pETer62952!pe',
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });

                // Further invalid data tests can be added here
            });

            describe('missing required parameters', () => {
                test('no username', async () => {
                    const testee = supertest(app);
                    const response = await testee.post(`${user_uri}`).send({
                        firstname: 'Peter',
                        lastname: 'Mueller',
                        mail: 'peter@gmail.com',
                        birthdate: '01.01.2000',
                        password: 'pETer62952!pe',
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });

                test('no firstname', async () => {
                    const testee = supertest(app);
                    const response = await testee.post(`${user_uri}`).send({
                        username: 'peter',
                        lastname: 'Mueller',
                        mail: 'peter@gmail.com',
                        birthdate: '01.01.2000',
                        password: 'pETer62952!pe',
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });

                test('no lastname', async () => {
                    const testee = supertest(app);
                    const response = await testee.post(`${user_uri}`).send({
                        username: 'peter',
                        firstname: 'Peter',
                        mail: 'peter@gmail.com',
                        birthdate: '01.01.2000',
                        password: 'pETer62952!pe',
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });

                test('no mail', async () => {
                    const testee = supertest(app);
                    const response = await testee.post(`${user_uri}`).send({
                        username: 'peter',
                        firstname: 'Peter',
                        lastname: 'Mueller',
                        birthdate: '01.01.2000',
                        password: 'pETer62952!pe',
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });

                test('no birthdate', async () => {
                    const testee = supertest(app);
                    const response = await testee.post(`${user_uri}`).send({
                        username: 'peter',
                        firstname: 'Peter',
                        lastname: 'Mueller',
                        mail: 'peter@gmail.com',
                        password: 'pETer62952!pe',
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });

                test('no password', async () => {
                    const testee = supertest(app);
                    const response = await testee.post(`${user_uri}`).send({
                        username: 'peter',
                        firstname: 'Peter',
                        lastname: 'Mueller',
                        mail: 'peter@gmail.com',
                        birthdate: '01.01.2000',
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });
            });
        });

        describe('GET', () => {
            test('all users - not authenticated', async () => {
                const testee = supertest(app);

                const response = await testee.get(`${user_uri}/all`);
                expect(response.status).toBe(401);
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('AuthenticationError');
            });

            test('user by id - not authenticated', async () => {
                const testee = supertest(app);

                const response = await testee.get(
                    `${user_uri}/${userNormal._id}`
                );
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('AuthenticationError');
            });

            test('user by id - invalid mongoose id', async () => {
                const cookie = await performAuthentication(
                    userNormal.mail,
                    'gBawg.421!wW'
                );
                const testee = supertestWithAuth(app, cookie);

                const response = await testee.get(`${user_uri}/invalid_id`);
                expect(response.status).toBe(400);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('ValidationError');
            });
        });

        describe('PUT', () => {
            test('invalid username length', async () => {
                const cookie = await performAuthentication(
                    userNormal.mail,
                    'gBawg.421!wW'
                );
                const testee = supertestWithAuth(app, cookie);

                const response = await testee
                    .put(`${user_uri}/${userNormal._id}`)
                    .send({
                        username: '',
                    });
                expect(response.status).toBe(400);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('ValidationError');
            });
        });

        describe('DELETE', () => {
            test('not authenticated', async () => {
                const testee = supertest(app);

                const response = await testee.delete(
                    `${user_uri}/${userNormal._id}`
                );
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('AuthenticationError');
            });

            test('user by id - invalid mongoose id', async () => {
                const cookie = await performAuthentication(
                    userNormal.mail,
                    'gBawg.421!wW'
                );
                const testee = supertestWithAuth(app, cookie);

                const response = await testee.delete(`${user_uri}/invalid_id`);
                expect(response.status).toBe(400);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('ValidationError');
            });
        });
    });
});
