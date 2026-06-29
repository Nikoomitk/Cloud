import express from 'express';
import supertest, { Test } from 'supertest';
import app from '../src/app';
import { Cookie, parseCookies, supertestWithReqMiddleware } from 'restmatcher';
import { env } from '../src/config/configENV';

/**
 * Performs a login request and extracts the authentication cookie.
 * This cookie can then be reused in authenticated test requests.
 *
 * Usage:
 *   const cookie = await performAuthentication("john", "password123");
 *   const api = supertestWithAuth(app, cookie);
 */
export async function performAuthentication(
    identifier: string,
    password: string
) {
    const testee = supertest(app);

    // Execute login and parse cookies from the response
    const res = parseCookies(
        await testee.post(`/api/login`).send({ identifier, password })
    );

    // Extract JWT cookie
    const cookie = res.cookiesRaw.find((c) => c.name === env.JWT_COOKIE_NAME);
    if (cookie === undefined) {
        throw new Error(
            `Authentication failed, cannot login (no cookie found in response)`
        );
    }

    return cookie;
}

/**
 * A wrapper around supertest that automatically includes the JWT cookie.
 * Useful for testing routes that require authentication.
 *
 * Usage:
 *   const api = supertestWithAuth(app, cookie);
 *   const res = await api.get("/api/user/me");
 */
export function supertestWithAuth(
    app: express.Express,
    cookie: Cookie | undefined = undefined
) {
    if (!cookie)
        throw new Error(
            'Kein Cookie gefunden, bitte zunächst mit performAuthentication Authentifizierung durchführen.'
        );

    // Inject cookie for every request made through supertest
    return supertestWithReqMiddleware(app, (req: Test) => {
        return req.set('Cookie', [`${env.JWT_COOKIE_NAME}=${cookie.value}`]);
    });
}
