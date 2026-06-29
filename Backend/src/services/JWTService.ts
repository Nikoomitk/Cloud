import { JwtPayload, sign, verify, Algorithm } from 'jsonwebtoken';
import { login } from '../services/LoginService';
import { env } from '../config/configENV';
import { AuthenticationError, JWTError } from '../core/CustomErrors';
import { LoginResource } from '../core/Resources';

/**
 * Authenticates a user using identifier (email or username) and password.
 * If valid, creates a new signed JWT.
 */
export async function verifyUserAndCreateJWT(
    identifier: string,
    password: string
): Promise<string | undefined> {
    const user = await login(identifier, password);
    if (!user) throw new AuthenticationError('invalid login credentials');

    // Add minimal and secure information to the JWT payload
    const payload: JwtPayload = {
        sub: user.id,
        role: user.role, // either 'a' (admin) or 'u' (user)
    };

    // Create signed JWT
    return sign(payload, env.JWT_SECRET, {
        expiresIn: env.JWT_TTL,
        algorithm: env.JWT_ALG as Algorithm,
    });
}

/**
 * Verifies a JWT token and returns its decoded payload.
 * The token normally comes from a secure HTTP-only cookie.
 */
export function verifyJWT(jwtString: string | undefined): LoginResource {
    if (!jwtString) throw new JWTError('token not provided');

    // Ensure the result is a valid payload object
    const payload = verify(jwtString, env.JWT_SECRET);
    if (!payload || typeof payload === 'string') {
        throw new JWTError('token not valid');
    }

    return {
        id: payload.sub!, // user id
        role: payload.role,
        exp: payload.exp!, // expiration timestamp
    };
}
