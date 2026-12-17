import { apiPaths, getJson } from '../api/client.js';
import { useApiData } from '../api/useApiData.js';
import { CapabilityCard } from './CapabilityCard.js';

type ActivityItem = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
  occurredAt?: string;
};

async function loadActivities() {
  const response = await getJson<{ activities: ActivityItem[] }>(apiPaths.activities);
  return response.activities;
}

export default function Activities() {
  const { items, loading, error } = useApiData(loadActivities);
  return (
    <CapabilityCard<ActivityItem>
      title="Activities"
      description="Track student activity minutes and points."
      items={items}
      loading={loading}
      error={error}
      emptyMessage="No activities yet."
      renderItem={(activity, index) => (
        <li className="list-group-item" key={activity._id ?? index}>
          <strong>{activity.type}</strong> — {activity.minutes} minutes, {activity.points} points
        </li>
      )}
    />
  );
}
