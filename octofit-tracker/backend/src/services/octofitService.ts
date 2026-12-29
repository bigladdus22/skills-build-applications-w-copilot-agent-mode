import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isObjectId(value: unknown): value is string {
  return typeof value === 'string' && mongoose.Types.ObjectId.isValid(value);
}

function stringField(input: Record<string, unknown>, key: string) {
  return typeof input[key] === 'string' && input[key].trim().length > 0 ? input[key].trim() : undefined;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError(400, 'Activity data is required');
  const body = input as Record<string, unknown>;
  const userId = body.userId;
  const teamId = body.teamId;
  const type = stringField(body, 'type');
  const minutes = body.minutes;
  if (!isObjectId(userId) || !isObjectId(teamId)) throw httpError(400, 'Valid userId and teamId are required');
  if (!type || typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes < 1) {
    throw httpError(400, 'A valid activity type and minutes are required');
  }
  const [user, team] = await Promise.all([User.findById(userId), Team.findById(teamId)]);
  if (!user || !team) throw httpError(404, 'User or team not found');
  return Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!input || typeof input !== 'object') throw httpError(400, 'Team data is required');
  const body = input as Record<string, unknown>;
  const name = stringField(body, 'name');
  const mascot = stringField(body, 'mascot');
  if (!name) throw httpError(400, 'Team name is required');
  if (!mascot) throw httpError(400, 'Team mascot is required');
  const members = Array.isArray(body.members)
    ? body.members.filter(isObjectId)
    : [];
  if (body.members && (!Array.isArray(body.members) || body.members.some((member) => !isObjectId(member)))) {
    throw httpError(400, 'Team members must be valid user IDs');
  }
  if (members.length > 0) {
    const count = await User.countDocuments({ _id: { $in: members } });
    if (count !== members.length) throw httpError(404, 'One or more team members were not found');
  }
  return Team.create({ name, mascot, members });
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $sort: { totalPoints: -1, _id: 1 } },
  ]);
  const teams = await Team.find({ _id: { $in: totals.map((entry) => entry._id) } }).lean();
  const names = new Map(teams.map((team) => [team._id.toString(), team.name]));
  return totals.map((entry, index) => ({
    teamName: names.get(entry._id.toString()) ?? 'Unknown team',
    totalPoints: entry.totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(userEmail: string) {
  const email = decodeURIComponent(userEmail).trim().toLowerCase();
  const user = await User.findOne({ email });
  if (!user) throw httpError(404, 'User not found');

  const recent = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const focus = recent?.type === 'run'
    ? 'endurance'
    : user.fitnessGoal === 'strength'
      ? 'strength'
      : user.fitnessGoal;

  const matching = await Workout.find({ focus }).lean();
  const workouts = matching.length > 0 ? matching : await Workout.find().lean();
  return workouts.map((workout) => ({
    ...workout,
    reason: recent
      ? `Matched to your recent ${recent.type} activity and ${focus} goal`
      : `Matched to your ${focus} goal`,
  }));
}

export { User };
