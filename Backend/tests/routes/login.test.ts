import app from '../../src/app';
import supertest from 'supertest';
import express from 'express';
import { HydratedDocument } from 'mongoose';
import { performAuthentication, supertestWithAuth } from '../supertestWithAuth';
import { IUser, User } from '../../src/model/UserModel';
import * as JWTService from '../../src/services/JWTService';
import { env } from '../../src/config/configENV';

const login_uri = '/api/login';
let user: HydratedDocument<IUser>;

beforeEach(async () => {
    await User.deleteMany({});
    user = await User.create({
        username: 'john',
        firstname: 'John',
        lastname: 'Doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'gBawg.421!wW',
    });
});

describe('positive cases', () => {
    describe('POST', () => {
        test('login', async () => {
            const testee = supertest(app);

            const response = await testee.post(`${login_uri}`).send({
                identifier: user.mail,
                password: 'gBawg.421!wW',
            });
            expect(response.status).toBe(201);
            expect(response.body.id).toBeDefined();
            expect(response.body.role).toBe('u');
            expect(response.body.exp).toBeDefined();
            expect(response.body.password).toBeUndefined();
        });

        test('login - coverage', async () => {
            env.PRODUCTION_MODE = !env.PRODUCTION_MODE;
            const testee = supertest(app);

            const response = await testee.post(`${login_uri}`).send({
                identifier: user.mail,
                password: 'gBawg.421!wW',
            });
            expect(response.status).toBe(201);
            expect(response.body.id).toBeDefined();
            expect(response.body.role).toBe('u');
            expect(response.body.exp).toBeDefined();
            expect(response.body.password).toBeUndefined();
            env.PRODUCTION_MODE = !env.PRODUCTION_MODE;
        });
    });

    describe('GET - retrieve login state', () => {
        test('not logged in -> false', async () => {
            const testee = supertest(app);
            const response = await testee.get(`${login_uri}`);
            expect(response.status).toBe(200);
            expect(response.body).toBe(false);
        });

        test('logged in -> user info', async () => {
            const cookie = await performAuthentication(
                user.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${login_uri}`);
            expect(response.status).toBe(200);
            expect(response.body.id).toBeDefined();
            expect(response.body.role).toBe('u');
            expect(response.body.id).toBeDefined();
            expect(response.body.password).toBeUndefined();
        });
    });

    describe('DELETE', () => {
        test('logout', async () => {
            const cookie = await performAuthentication(
                user.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(`${login_uri}`);
            expect(response.status).toBe(201);
            expect(response.body.id).toBeUndefined();
            expect(response.body.role).toBeUndefined();
            expect(response.body.exp).toBeUndefined();
            expect(response.body.password).toBeUndefined();
        });
    });
});

describe('negative cases', () => {
    describe('POST', () => {
        describe('validation errors', () => {
            test('wrong identifier format', async () => {
                const testee = supertest(app);

                const response = await testee.post(`${login_uri}`).send({
                    identifier: '.',
                    password: 'gBawg.421!wW',
                });
                expect(response.status).toBe(400);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('ValidationError');
            });

            test('easy password', async () => {
                const testee = supertest(app);

                const response = await testee.post(`${login_uri}`).send({
                    identifier: user.mail,
                    password: 'test123',
                });
                expect(response.status).toBe(400);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('ValidationError');
            });

            test('missing mail param', async () => {
                const testee = supertest(app);

                const response = await testee.post(`${login_uri}`).send({
                    password: 'john',
                });
                expect(response.status).toBe(400);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('ValidationError');
            });

            test('missing password param', async () => {
                const testee = supertest(app);

                const response = await testee.post(`${login_uri}`).send({
                    identifier: user.mail,
                });
                expect(response.status).toBe(400);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('ValidationError');
            });
        });

        describe('invalid data', () => {
            test('nonexistent mail', async () => {
                const testee = supertest(app);

                const response = await testee.post(`${login_uri}`).send({
                    identifier: 'not-registered@gmail.com',
                    password: 'gBawg.421!wW',
                });
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('LoginCredentialsError');
            });

            test('wrong password', async () => {
                const testee = supertest(app);

                const response = await testee.post(`${login_uri}`).send({
                    identifier: user.mail,
                    password: 'gBawg.421!wW-wrong',
                });
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('LoginCredentialsError');
            });
        });

        test('coverage - call next(err) when verifyUserAndCreateJWT throws', async () => {
            // mock Service
            jest.spyOn(
                JWTService,
                'verifyUserAndCreateJWT'
            ).mockRejectedValueOnce(new Error('DB exploded'));

            const testee = supertest(app);

            const response = await testee.post(`${login_uri}`).send({
                identifier: user.mail,
                password: 'gBawg.421!wW',
            });
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');
        });
    });

    describe('DELETE', () => {
        test('coverage - call next(err) when clearCookie throws', async () => {
            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            // mock Service
            const clearCookieMock = jest
                .spyOn(express.response, 'clearCookie')
                .mockImplementation(() => {
                    throw new Error('cookie failed');
                });

            const response = await testee.delete(`${login_uri}`);
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');

            clearCookieMock.mockRestore();
        });
    });
});
