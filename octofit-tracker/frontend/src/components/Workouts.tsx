import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = {
  _id?: string;
  title: string;
  focus?: string;
  minutes?: number;
  difficulty?: string;
  reason?: string;
};

const userEmail = 'mona@example.com';

export default function Workouts() {
  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      endpoint={`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`}
      responseKey="suggestions"
      emptyMessage="No workout suggestions available."
      renderItem={(workout, index) => (
        <li className="list-group-item" key={workout._id ?? index}>
          <strong>{workout.title}</strong>
          {workout.focus && <div>Focus: {workout.focus}</div>}
          {workout.minutes !== undefined && <div>Duration: {workout.minutes} minutes</div>}
          {workout.difficulty && <div>Difficulty: {workout.difficulty}</div>}
          {workout.reason && <div>{workout.reason}</div>}
        </li>
      )}
    />
  );
}
