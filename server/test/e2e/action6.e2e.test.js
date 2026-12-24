// END-TO-END-TESTS: echte HTTP-requests naar de hele app (routes -> controllers -> services -> db).
const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const loadExpress = require('../../loaders/express');
const rabbitmq = require('../../loaders/rabbitmq');
const Prediction = require('../../models/predictionModel');
const { createTestData } = require('../testData');

// instellingen voor de test (in plaats van .env)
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
    jest.restoreAllMocks();
});

// Inloggen en de cookies teruggeven
async function login(username, password) {
    const response = await request(app)
        .post('/security/login')
        .send({ username: username, password: password });
    return response.headers['set-cookie'];
}

describe('POST /matches/:id/predictions (6a)', function () {
    test('401 zonder token', async function () {
        await request(app)
            .post(`/matches/${data.futureMatch._id}/predictions`)
            .send({ homeScore: 1, awayScore: 0 })
            .expect(401);
    });

    test('403 als admin', async function () {
        const cookie = await login('admin', 'admin123');
        await request(app)
            .post(`/matches/${data.futureMatch._id}/predictions`)
            .set('Cookie', cookie)
            .send({ homeScore: 1, awayScore: 0 })
            .expect(403);
    });

    test('201 bij een geldige voorspelling', async function () {
        const cookie = await login('player1', 'player123');
        const response = await request(app)
            .post(`/matches/${data.futureMatch._id}/predictions`)
            .set('Cookie', cookie)
            .send({ homeScore: 2, awayScore: 1 })
            .expect(201);
        expect(response.body.homeScore).toBe(2);
        expect(response.body.user).toBe(data.player._id.toString());
    });

    test('400 als de match al gestart is', async function () {
        const cookie = await login('player1', 'player123');
        await request(app)
            .post(`/matches/${data.pastMatch._id}/predictions`)
            .set('Cookie', cookie)
            .send({ homeScore: 2, awayScore: 1 })
            .expect(400);
    });

    test('400 als de scores ontbreken', async function () {
        const cookie = await login('player1', 'player123');
        await request(app)
            .post(`/matches/${data.futureMatch._id}/predictions`)
            .set('Cookie', cookie)
            .send({})
            .expect(400);
    });
});

describe('POST /matches/:id/result (6b)', function () {
    test('403 als player', async function () {
        const cookie = await login('player1', 'player123');
        await request(app)
            .post(`/matches/${data.pastMatch._id}/result`)
            .set('Cookie', cookie)
            .send({ homeScore: 2, awayScore: 1 })
            .expect(403);
    });

    test('202, match finished en event gepubliceerd', async function () {
        const spy = jest.spyOn(rabbitmq, 'publishEvent').mockImplementation(function () {
            return true;
        });
        const cookie = await login('admin', 'admin123');
        const response = await request(app)
            .post(`/matches/${data.pastMatch._id}/result`)
            .set('Cookie', cookie)
            .send({ homeScore: 2, awayScore: 1 })
            .expect(202);
        expect(response.body.status).toBe('finished');
        expect(spy).toHaveBeenCalledTimes(1);

        // de API berekent zelf geen punten meer
        const prediction = await Prediction.findOne({ user: data.player._id, match: data.pastMatch._id });
        expect(prediction.points).toBe(null);
    });

    test('400 als er al een uitslag is', async function () {
        const cookie = await login('admin', 'admin123');
        await request(app)
            .post(`/matches/${data.finishedMatch._id}/result`)
            .set('Cookie', cookie)
            .send({ homeScore: 2, awayScore: 1 })
            .expect(400);
    });

    test('400 als de match niet bestaat', async function () {
        const cookie = await login('admin', 'admin123');
        await request(app)
            .post('/matches/onbestaand/result')
            .set('Cookie', cookie)
            .send({ homeScore: 2, awayScore: 1 })
            .expect(400);
    });
});