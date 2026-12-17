import { apiPaths, getJson } from '../api/client.js';
import { useApiData } from '../api/useApiData.js';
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

async function loadSuggestions() {
  const response = await getJson<{ suggestions: WorkoutSuggestion[] }>(
    apiPaths.workoutSuggestions(userEmail),
  );
  return response.suggestions;
}

export default function Workouts() {
  const { items, loading, error } = useApiData(loadSuggestions);
  return (
    <CapabilityCard<WorkoutSuggestion>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      items={items}
      loading={loading}
      error={error}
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
