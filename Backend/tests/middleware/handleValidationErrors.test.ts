import supertest from 'supertest';
import { ValidationError } from '../../src/core/CustomErrors';
import { handleValidationErrors } from '../../src/middleware/handleValidationErrors';
import { validationResult } from 'express-validator';

jest.mock('express-validator', () => ({
    validationResult: jest.fn(),
}));

describe('Validation middleware', () => {
    let req: any;
    let res: any;
    let next: jest.Mock;

    beforeEach(() => {
        req = {};
        res = {};
        next = jest.fn();
        jest.clearAllMocks();
    });

    test('should catch validation Errors and throw them', () => {
        (validationResult as unknown as jest.Mock).mockReturnValue({
            isEmpty: () => false,
            array: () => [
                {
                    type: 'field',
                    value: 'bad',
                    msg: 'Invalid',
                    path: 'username',
                    location: 'body',
                },
            ],
        });

        handleValidationErrors(req, res, next);

        expect(next).toHaveBeenCalled();
        expect(next).toHaveBeenCalledTimes(1);
        expect(next.mock.calls[0][0]).toBeInstanceOf(ValidationError);
        expect(next.mock.calls[0][0].details).toHaveLength(1);
    });

    test('should call next with no args when no validation errors exist', () => {
        (validationResult as unknown as jest.Mock).mockReturnValue({
            isEmpty: () => true,
            array: () => [],
        });

        handleValidationErrors(req, res, next);

        expect(next).toHaveBeenCalledTimes(1);
        expect(next).toHaveBeenCalledWith();
    });
});
