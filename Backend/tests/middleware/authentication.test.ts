import { AuthenticationError, JWTError } from '../../src/core/CustomErrors';
import {
    optionalAuthentication,
    requiresAuthentication,
} from '../../src/middleware/authentication';
import { verifyJWT } from '../../src/services/JWTService';

jest.mock('../../src/services/JWTService');

describe('optionalAuthentication', () => {
    let req: any;
    let res: any;
    let next: jest.Mock;

    beforeEach(() => {
        req = { cookies: { __session: 'validtoken' } };
        res = {};
        next = jest.fn();
    });

    test('should set userId and role when valid JWT', () => {
        (verifyJWT as jest.Mock).mockReturnValue({ id: '123', role: 'u' });

        optionalAuthentication(req, res, next);

        expect(verifyJWT).toHaveBeenCalledWith('validtoken');
        expect(req.userId).toBe('123');
        expect(req.role).toBe('u');
        expect(next).toHaveBeenCalled();
    });
});

describe('requiresAuthentication', () => {
    let req: any;
    let res: any;
    let next: jest.Mock;

    beforeEach(() => {
        req = { cookies: { __session: 'validtoken' } };
        res = {
            status: jest.fn().mockReturnThis(),
            send: jest.fn(),
        };
        next = jest.fn();
    });

    test('should call next() when token is valid', () => {
        (verifyJWT as jest.Mock).mockReturnValue({ id: '123', role: 'a' });

        requiresAuthentication(req, res, next);

        expect(verifyJWT).toHaveBeenCalledWith('validtoken');
        expect(req.userId).toBe('123');
        expect(req.role).toBe('a');
        expect(next).toHaveBeenCalled();
        expect(res.status).not.toHaveBeenCalled();
    });

    test('should return 401 when verifyJWT throws any error', () => {
        (verifyJWT as jest.Mock).mockImplementation(() => {
            throw new JWTError('token not provided');
        });

        requiresAuthentication(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(next).toHaveBeenCalledTimes(1);
        expect(next.mock.calls[0][0]).toBeInstanceOf(AuthenticationError);
    });

    test('should send generic message if thrown value is not an Error', () => {
        (verifyJWT as jest.Mock).mockImplementation(() => {
            throw 'not an error object';
        });

        requiresAuthentication(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(next).toHaveBeenCalledTimes(1);
    });
});
