import mongoose from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    throw Object.assign(new Error('Activity input must be an object'), { status: 400 });
  }

  const { userId, teamId, type, minutes } = input as Record<string, unknown>;
  if (
    typeof userId !== 'string' ||
    !mongoose.isObjectIdOrHexString(userId) ||
    typeof teamId !== 'string' ||
    !mongoose.isObjectIdOrHexString(teamId) ||
    typeof type !== 'string' ||
    type.trim().length === 0 ||
    typeof minutes !== 'number' ||
    !Number.isFinite(minutes) ||
    minutes <= 0
  ) {
    throw Object.assign(new Error('Activity input is invalid'), { status: 400 });
  }

  const [userExists, teamExists] = await Promise.all([
    User.exists({ _id: userId }),
    Team.exists({ _id: teamId }),
  ]);
  if (!userExists || !teamExists) {
    throw Object.assign(new Error('Activity user or team was not found'), { status: 404 });
  }

  return Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input)) {
    throw Object.assign(new Error('Team input must be an object'), { status: 400 });
  }

  const { name, mascot } = input;
  if (
    typeof name !== 'string' ||
    name.trim().length === 0 ||
    typeof mascot !== 'string' ||
    mascot.trim().length === 0
  ) {
    throw Object.assign(new Error('Team name and mascot are required'), { status: 400 });
  }

  const memberInput = input.members ?? [];
  if (!Array.isArray(memberInput)) {
    throw Object.assign(new Error('Team members must be an array of user IDs'), { status: 400 });
  }
  const memberIds: string[] = [];
  for (const memberId of memberInput) {
    if (typeof memberId !== 'string' || !mongoose.isObjectIdOrHexString(memberId)) {
      throw Object.assign(new Error('Team member ID is invalid'), { status: 400 });
    }
    memberIds.push(memberId);
  }

  const uniqueMemberIds = [...new Set(memberIds)];
  const existingMembers = await User.countDocuments({ _id: { $in: uniqueMemberIds } });
  if (existingMembers !== uniqueMemberIds.length) {
    throw Object.assign(new Error('One or more team members were not found'), { status: 404 });
  }

  return Team.create({
    name: name.trim(),
    mascot: mascot.trim(),
    members: uniqueMemberIds,
  });
}

export async function getLeaderboard() {
  const [teams, activityTotals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map(activityTotals.map(({ _id, totalPoints }) => [_id.toString(), totalPoints]));

  return teams
    .map((team) => ({
      teamName: team.name,
      totalPoints: pointsByTeam.get(team._id.toString()) ?? 0,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints || left.teamName.localeCompare(right.teamName))
    .map((team, index) => ({ ...team, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const email = userEmail.trim();
  const user = await User.findOne({
    email: new RegExp(`^${escapeRegExp(email)}$`, 'i'),
  }).lean();
  if (!user) {
    throw Object.assign(new Error('User was not found'), { status: 404 });
  }

  const [recentActivities, workouts] = await Promise.all([
    Activity.find({ user: user._id })
      .sort({ occurredAt: -1, _id: -1 })
      .limit(5)
      .select('type')
      .lean(),
    Workout.find().lean(),
  ]);
  const goal = user.fitnessGoal.trim().toLowerCase();
  const activityFocus = (type: string) => {
    switch (type.trim().toLowerCase()) {
      case 'run':
      case 'running':
      case 'cycle':
      case 'cycling':
      case 'walk':
      case 'walking':
        return 'endurance';
      default:
        return type.trim().toLowerCase();
    }
  };
  const activityFocuses = new Set(recentActivities.map(({ type }) => activityFocus(type)));
  const activityTypes = recentActivities.map(({ type }) => type.trim()).filter(Boolean);
  const context = [
    goal ? `your ${user.fitnessGoal} goal` : '',
    activityTypes.length ? `your recent ${activityTypes.join(', ')} activity pattern` : '',
  ].filter(Boolean).join(' and ');
  const reason = context
    ? `Recommended based on ${context}.`
    : 'Recommended based on your recent activity pattern and fitness goal.';

  return workouts
    .sort((left, right) => {
      const leftFocus = left.focus.trim().toLowerCase();
      const rightFocus = right.focus.trim().toLowerCase();
      const leftMatches = Number(leftFocus === goal) + Number(activityFocuses.has(leftFocus));
      const rightMatches = Number(rightFocus === goal) + Number(activityFocuses.has(rightFocus));
      return rightMatches - leftMatches;
    })
    .map((workout) => ({ ...workout, reason }));
}

export { User };
