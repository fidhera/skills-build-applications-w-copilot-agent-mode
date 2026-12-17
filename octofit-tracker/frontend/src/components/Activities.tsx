import { CapabilityCard } from './CapabilityCard.js';

type ActivityItem = {
  _id?: string;
  type: string;
  minutes: number;
  points: number;
  occurredAt?: string;
};

export default function Activities() {
  return (
    <CapabilityCard<ActivityItem>
      title="Activities"
      description="Track student activity minutes and points."
      endpoint="/api/activities"
      responseKey="activities"
      emptyMessage="No activities yet."
      renderItem={(activity, index) => (
        <li className="list-group-item" key={activity._id ?? index}>
          <strong>{activity.type}</strong> — {activity.minutes} minutes, {activity.points} points
        </li>
      )}
    />
  );
}
