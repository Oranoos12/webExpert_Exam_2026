// UNIT-TESTS: we testen één functie apart, zonder database.
const { isValidScore, getOutcome, calculatePoints } = require('../../utils/scoring');

describe('isValidScore', function () {
    test('accepteert 0 en positieve gehele getallen', function () {
        expect(isValidScore(0)).toBe(true);
        expect(isValidScore(3)).toBe(true);
    });

    test('weigert negatief, kommagetal, tekst en ontbrekend', function () {
        expect(isValidScore(-1)).toBe(false);
        expect(isValidScore(1.5)).toBe(false);
        expect(isValidScore('2')).toBe(false);
        expect(isValidScore(undefined)).toBe(false);
        expect(isValidScore(null)).toBe(false);
    });
});

describe('getOutcome', function () {
    test('geeft home, away of draw', function () {
        expect(getOutcome(2, 1)).toBe('home');
        expect(getOutcome(0, 3)).toBe('away');
        expect(getOutcome(1, 1)).toBe('draw');
    });
});

describe('calculatePoints', function () {
    test('exacte uitslag = 3 punten (1 + 2)', function () {
        expect(calculatePoints(2, 1, 2, 1)).toBe(3);
    });

    test('juiste winnaar maar niet exact = 1 punt', function () {
        expect(calculatePoints(3, 0, 2, 1)).toBe(1);
    });

    test('juist gelijkspel maar niet exact = 1 punt', function () {
        expect(calculatePoints(0, 0, 2, 2)).toBe(1);
    });

    test('verkeerde winnaar = 0 punten', function () {
        expect(calculatePoints(0, 1, 2, 1)).toBe(0);
    });
});