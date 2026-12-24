// INTEGRATION-TESTS: services + echte (in-memory) MongoDB samen testen.
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const Prediction = require('../../models/predictionModel');
const Match = require('../../models/matchModel');
const predictionService = require('../../services/predictionService');
const matchService = require('../../services/matchService');
const scoreService = require('../../services/scoreService');
const rabbitmq = require('../../loaders/rabbitmq');
const { ValidationError } = require('../../errors/error');
const { createTestData } = require('../testData');

let mongoServer;
let data;

beforeAll(async function () {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
});

afterAll(async function () {
    await mongoose.disconnect();
    await mongoServer.stop();
});

beforeEach(async function () {
    data = await createTestData();
    jest.restoreAllMocks();
});

describe('6a: predictionService.placePrediction', function () {
    test('slaat een geldige voorspelling op', async function () {
        const prediction = await predictionService.placePrediction(
            data.futureMatch._id.toString(), data.player._id, 2, 1
        );
        expect(prediction.homeScore).toBe(2);
        expect(prediction.points).toBe(null);
        const count = await Prediction.countDocuments({ match: data.futureMatch._id });
        expect(count).toBe(1);
    });

    test('ValidationError als de match niet bestaat', async function () {
        const unknownId = new mongoose.Types.ObjectId().toString();
        await expect(predictionService.placePrediction(unknownId, data.player._id, 1, 0))
            .rejects.toThrow(ValidationError);
    });

    test('ValidationError als de match al gestart is', async function () {
        await expect(predictionService.placePrediction(data.pastMatch._id.toString(), data.player._id, 1, 0))
            .rejects.toThrow(ValidationError);
    });

    test('ValidationError bij een tweede voorspelling', async function () {
        await predictionService.placePrediction(data.futureMatch._id.toString(), data.player._id, 1, 0);
        await expect(predictionService.placePrediction(data.futureMatch._id.toString(), data.player._id, 2, 2))
            .rejects.toThrow(ValidationError);
    });

    test('ValidationError bij een negatieve score', async function () {
        await expect(predictionService.placePrediction(data.futureMatch._id.toString(), data.player._id, -1, 0))
            .rejects.toThrow(ValidationError);
    });
});

describe('6b: matchService.enterResult', function () {
    test('zet de match op finished en publiceert het event (punten nog niet berekend)', async function () {
        const spy = jest.spyOn(rabbitmq, 'publishEvent').mockImplementation(function () {
            return true;
        });
        await matchService.enterResult(data.pastMatch._id.toString(), 2, 1);

        const match = await Match.findById(data.pastMatch._id);
        expect(match.status).toBe('finished');
        expect(match.homeScore).toBe(2);

        expect(spy).toHaveBeenCalledWith({
            event: 'match.result.entered',
            matchId: data.pastMatch._id.toString(),
            homeScore: 2,
            awayScore: 1
        });

        const prediction = await Prediction.findOne({ user: data.player._id, match: data.pastMatch._id });
        expect(prediction.points).toBe(null);
    });

    test('ValidationError als er al een uitslag is', async function () {
        await expect(matchService.enterResult(data.finishedMatch._id.toString(), 1, 1))
            .rejects.toThrow(ValidationError);
    });

    test('ValidationError als de score geen getal is', async function () {
        await expect(matchService.enterResult(data.pastMatch._id.toString(), 'drie', 1))
            .rejects.toThrow(ValidationError);
    });
});

describe('6b: scoreService.calculateScores (de consumer)', function () {
    test('berekent en bewaart de punten van alle predictions van de match', async function () {
        const count = await scoreService.calculateScores(data.pastMatch._id.toString(), 2, 1);
        expect(count).toBe(2);

        const exact = await Prediction.findOne({ user: data.player._id, match: data.pastMatch._id });
        expect(exact.points).toBe(3);
        const wrong = await Prediction.findOne({ user: data.player2._id, match: data.pastMatch._id });
        expect(wrong.points).toBe(0);
    });
});