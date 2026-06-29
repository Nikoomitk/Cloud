import app from '../../src/app';
import supertest from 'supertest';
import { performAuthentication, supertestWithAuth } from '../supertestWithAuth';
import { HydratedDocument } from 'mongoose';
import { IUser, User } from '../../src/model/UserModel';
import { INote, Note } from '../../src/model/NoteModel';
import * as NoteService from '../../src/services/NoteService';

const note_uri = '/api/note';
let john: HydratedDocument<IUser>;
let ben: HydratedDocument<IUser>;
let noteText: HydratedDocument<INote>;

beforeEach(async () => {
    await User.deleteMany({});
    john = await User.create({
        username: 'john',
        firstname: 'John',
        lastname: 'Doe',
        mail: 'john@gmail.com',
        birthdate: '01.01.2000',
        password: 'gBawg.421!wW',
        admin: true,
    });

    ben = await User.create({
        username: 'ben',
        firstname: 'Ben',
        lastname: 'Mueller',
        mail: 'ben@gmail.com',
        birthdate: '01.01.2000',
        password: 'gBawg.421!wW',
    });

    noteText = await Note.create({
        owner: john._id,
        content: 'einkaufsliste',
        contentType: 'text',
        contributors: [],
    });
});

describe('positive cases', () => {
    describe('POST', () => {
        test('text note', async () => {
            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.post(`${note_uri}`).send({
                owner: john._id,
                content: 'sport',
                contentType: 'text',
                contributors: [],
            });
            expect(response.status).toBe(201);
            expect(response.body.id).toBeDefined();
            expect(response.body.owner).toBe(john.id);
            expect(response.body.content).toBe('sport');
            expect(response.body.contentType).toBe('text');
            expect(response.body.fileInfo).toBeUndefined();
            expect(response.body.contributors).toStrictEqual([]);
            expect(response.body.createdAt).toBeDefined();
            expect(response.body.updatedAt).toBeDefined();
        });

        test('file note', async () => {
            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.post(`${note_uri}`).send({
                owner: john._id,
                content: 'screenshot2.png',
                contentType: 'file',
                fileInfo: {
                    name: 'screenshot2.png',
                    filePath: 'test2',
                    fileType: 'image',
                    fileCategory: 'image',
                    downloadUrl:
                        'https://firebasestorage.googleapis.com/v0/b/website-test2/screenshot2',
                    sizeInBytes: 150,
                },
                contributors: ['ben'],
            });
            expect(response.status).toBe(201);
            expect(response.body.id).toBeDefined();
            expect(response.body.owner).toBe(john.id);
            expect(response.body.content).toBe('screenshot2.png');
            expect(response.body.contentType).toBe('file');
            expect(response.body.fileInfo).toBeDefined();
            expect(response.body.fileInfo.name).toBe('screenshot2.png');
            expect(response.body.fileInfo.filePath).toBe('test2');
            expect(response.body.contributors).toBeDefined();
            expect(response.body.createdAt).toBeDefined();
            expect(response.body.updatedAt).toBeDefined();
        });
    });

    describe('GET', () => {
        test('retrieve notes by user id', async () => {
            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${note_uri}`);
            expect(response.status).toBe(200);
            expect(typeof response.body).toBe('object');
            expect(response.body.length).toBe(1);
        });
    });

    describe('PUT', () => {
        test('change content & contributors', async () => {
            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .put(`${note_uri}/${noteText._id}`)
                .send({
                    content: 'updated content',
                    contributors: ['ben'],
                });
            expect(response.status).toBe(200);
            expect(response.body.id).toBeDefined();
            expect(response.body.content).toBe('updated content');
            expect(response.body.contributors).toStrictEqual(['ben']);
        });
    });

    describe('DELETE', () => {
        test('note by id', async () => {
            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(`${note_uri}/${noteText._id}`);
            expect(response.status).toBe(204);
        });
    });
});

describe('negative cases', () => {
    describe('POST', () => {
        test('not authorised', async () => {
            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.post(`${note_uri}`).send({
                owner: ben._id,
                content: 'einkaufsliste',
                contentType: 'text',
                contributors: [],
            });
            expect(response.status).toBe(403);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('AuthorizationError');
        });

        test('coverage - call next(err) when createNote throws', async () => {
            // mock Service
            jest.spyOn(NoteService, 'createNote').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.post(`${note_uri}`).send({
                owner: john._id,
                content: 'sport',
                contentType: 'text',
            });
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');
        });
    });

    describe('GET', () => {
        test('coverage - call next(err) when getAllNotes throws', async () => {
            // mock Service
            jest.spyOn(NoteService, 'getAllNotes').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.get(`${note_uri}`);
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');
        });
    });

    describe('PUT', () => {
        test('not authorised', async () => {
            const cookie = await performAuthentication(
                ben.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .put(`${note_uri}/${noteText._id}`)
                .send({
                    content: 'updated content',
                });
            expect(response.status).toBe(403);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('AuthorizationError');
        });

        test('coverage - call next(err) when updateNote throws', async () => {
            // mock Service
            jest.spyOn(NoteService, 'updateNote').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee
                .put(`${note_uri}/${noteText._id}`)
                .send({
                    content: 'sport',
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
                ben.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(`${note_uri}/${noteText._id}`);
            expect(response.status).toBe(403);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('AuthorizationError');
        });

        test('nonexistent user id', async () => {
            const cookie = await performAuthentication(
                john.mail,
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(
                `${note_uri}/610638ah0b15aa952b966904`
            );
            expect(response.status).toBe(400);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('ValidationError');
        });

        test('coverage - call next(err) when deleteNote throws', async () => {
            // mock Service
            jest.spyOn(NoteService, 'deleteNote').mockRejectedValueOnce(
                new Error('DB exploded')
            );

            const cookie = await performAuthentication(
                'john@gmail.com',
                'gBawg.421!wW'
            );
            const testee = supertestWithAuth(app, cookie);

            const response = await testee.delete(`${note_uri}/${noteText._id}`);
            expect(response.status).toBe(500);
            expect(response.body.id).toBeUndefined();
            expect(typeof response.body.error).toBe('object');
            expect(response.body.error.name).toBe('Error');
        });
    });

    describe('validation errors', () => {
        describe('POST', () => {
            test('not authenticated', async () => {
                const testee = supertest(app);

                const response = await testee.post(`${note_uri}`).send({
                    owner: john._id,
                    content: 'einkaufsliste',
                    contentType: 'text',
                });
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('AuthenticationError');
            });

            describe('missing required parameters', () => {
                test('no owner', async () => {
                    const cookie = await performAuthentication(
                        john.mail,
                        'gBawg.421!wW'
                    );
                    const testee = supertestWithAuth(app, cookie);

                    const response = await testee.post(`${note_uri}`).send({
                        content: 'test',
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });

                test('no content', async () => {
                    const cookie = await performAuthentication(
                        john.mail,
                        'gBawg.421!wW'
                    );
                    const testee = supertestWithAuth(app, cookie);

                    const response = await testee.post(`${note_uri}`).send({
                        owner: john._id,
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });
            });

            describe('invalid data', () => {
                test('invalid owner id', async () => {
                    const cookie = await performAuthentication(
                        john.mail,
                        'gBawg.421!wW'
                    );
                    const testee = supertestWithAuth(app, cookie);

                    const response = await testee.post(`${note_uri}`).send({
                        owner: 'invalid_id',
                        content: 'einkaufsliste',
                        contentType: 'text',
                        contributors: [],
                    });
                    expect(response.status).toBe(400);
                    expect(response.body.id).toBeUndefined();
                    expect(typeof response.body.error).toBe('object');
                    expect(response.body.error.name).toBe('ValidationError');
                });

                // Further invalid data tests can be added here
            });
        });

        describe('GET', () => {
            test('not authenticated', async () => {
                const testee = supertest(app);

                const response = await testee.get(`${note_uri}`);
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('AuthenticationError');
            });
        });

        describe('PUT', () => {
            test('not authenticated', async () => {
                const testee = supertest(app);

                const response = await testee
                    .put(`${note_uri}/${noteText._id}`)
                    .send({
                        content: 'updated content',
                    });
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('AuthenticationError');
            });

            test('invalid content length', async () => {
                const cookie = await performAuthentication(
                    john.mail,
                    'gBawg.421!wW'
                );
                const testee = supertestWithAuth(app, cookie);

                const response = await testee
                    .put(`${note_uri}/${noteText._id}`)
                    .send({
                        content: '',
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
                    `${note_uri}/${noteText._id}`
                );
                expect(response.status).toBe(401);
                expect(response.body.id).toBeUndefined();
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('AuthenticationError');
            });

            test('user by id - invalid mongoose id', async () => {
                const cookie = await performAuthentication(
                    john.mail,
                    'gBawg.421!wW'
                );
                const testee = supertestWithAuth(app, cookie);

                const response = await testee.delete(`${note_uri}/invalid_id`);
                expect(response.status).toBe(400);
                expect(response.body.id).toBeUndefined();
                expect(typeof response.body.error).toBe('object');
                expect(response.body.error.name).toBe('ValidationError');
            });
        });
    });
});
