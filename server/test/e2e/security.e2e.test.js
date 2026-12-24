// END-TO-END-TESTS voor de access- en refresh-tokens.
const mongoose = require('mongoose');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');
const loadExpress = require('../../loaders/express');
const { createTestData } = require('../testData');

process.env.JWT_ACCESS_SECRET = 'test_access_secret';
process.env.JWT_ACCESS_EXPIRATION = '30m';
process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
process.env.JWT_REFRESH_EXPIRATION = '7d';

let mongoServer;
let app;
let data;

beforeAll(async function () {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    app = loadExpress({ origin: 'http://localhost:8082', credentials: true });
});

afterAll(async function () {
    await mongoose.disconnect();
    await mongoServer.stop();
});

beforeEach(async function () {
    data = await createTestData();
});

// Zoekt een cookie (bv. 'refreshToken') in de Set-Cookie headers
function findCookie(cookies, name) {
    for (const cookie of cookies) {
        if (cookie.startsWith(name + '=')) {
            return cookie.split(';')[0];
        }
    }
    return null;
}

describe('access- en refresh-tokens', function () {
    test('login geeft een access-cookie (30 min) en een refresh-cookie (7 dagen)', async function () {
        const response = await request(app)
            .post('/security/login')
            .send({ username: 'player1', password: 'player123' })
            .expect(200);
        const cookies = response.headers['set-cookie'];
        expect(cookies.join(' ')).toMatch(/accessToken=.*Max-Age=1800/);
        expect(cookies.join(' ')).toMatch(/refreshToken=.*Max-Age=604800/);
    });

    test('verlopen access token geeft 401', async function () {
        const expired = jwt.sign(
            { _id: data.player._id.toString(), username: 'player1', role: 'player', exp: Math.floor(Date.now() / 1000) - 10 },
            process.env.JWT_ACCESS_SECRET
        );
        const response = await request(app)
            .get('/teams')
            .set('Cookie', [`accessToken=${expired}`])
            .expect(401);
        expect(response.body.error.message).toBe('Access token expired');
    });

    test('met het refresh token krijg je een nieuw access token', async function () {
        const loginResponse = await request(app)
            .post('/security/login')
            .send({ username: 'player1', password: 'player123' });
        const refreshCookie = findCookie(loginResponse.headers['set-cookie'], 'refreshToken');

        const response = await request(app)
            .post('/security/refresh')
            .set('Cookie', [refreshCookie])
            .expect(200);
        expect(response.body.username).toBe('player1');
        const newAccess = findCookie(response.headers['set-cookie'], 'accessToken');
        expect(newAccess).not.toBe(null);

        // met het nieuwe access token werkt een beveiligde route
        await request(app)
            .get('/teams')
            .set('Cookie', [newAccess])
            .expect(200);
    });

    test('401 zonder of met een ongeldig refresh token', async function () {
        await request(app).post('/security/refresh').expect(401);
        await request(app)
            .post('/security/refresh')
            .set('Cookie', ['refreshToken=ongeldig'])
            .expect(401);
    });
});