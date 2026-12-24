// Hulpfuncties voor de tests: een kleine database klaarzetten.
const User = require('../models/userModel');
const Team = require('../models/teamModel');
const Match = require('../models/matchModel');
const Prediction = require('../models/predictionModel');

function daysFromNow(days) {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date;
}

async function createTestData() {
    await Prediction.deleteMany({});
    await Match.deleteMany({});
    await Team.deleteMany({});
    await User.deleteMany({});

    const admin = await new User({ username: 'admin', password: 'admin123', role: 'admin' }).save();
    const player = await new User({ username: 'player1', password: 'player123', role: 'player' }).save();
    const player2 = await new User({ username: 'player2', password: 'player456', role: 'player' }).save();

    const teamA = await new Team({ name: 'Team A', city: 'Stad A' }).save();
    const teamB = await new Team({ name: 'Team B', city: 'Stad B' }).save();

    const futureMatch = await new Match({ homeTeam: teamA._id, awayTeam: teamB._id, kickoffTime: daysFromNow(3) }).save();
    const pastMatch = await new Match({ homeTeam: teamB._id, awayTeam: teamA._id, kickoffTime: daysFromNow(-1) }).save();
    const finishedMatch = await new Match({
        homeTeam: teamA._id, awayTeam: teamB._id, kickoffTime: daysFromNow(-7),
        status: 'finished', homeScore: 1, awayScore: 0
    }).save();

    // voorspellingen op de gespeelde match zonder uitslag
    await new Prediction({ user: player._id, match: pastMatch._id, homeScore: 2, awayScore: 1 }).save();
    await new Prediction({ user: player2._id, match: pastMatch._id, homeScore: 0, awayScore: 0 }).save();

    return { admin, player, player2, futureMatch, pastMatch, finishedMatch };
}

module.exports = { createTestData };