import { apiPaths, getJson } from '../api/client.js';
import { useApiData } from '../api/useApiData.js';
import { CapabilityCard } from './CapabilityCard.js';

type TeamItem = {
  _id?: string;
  name: string;
  mascot?: string;
  members?: string[];
};

async function loadTeams() {
  const response = await getJson<{ teams: TeamItem[] }>(apiPaths.teams);
  return response.teams;
}

export default function Teams() {
  const { items, loading, error } = useApiData(loadTeams);
  return (
    <CapabilityCard<TeamItem>
      title="Teams"
      description="Manage teams and members."
      items={items}
      loading={loading}
      error={error}
      emptyMessage="No teams yet."
      renderItem={(team, index) => (
        <li className="list-group-item" key={team._id ?? index}>
          <strong>{team.name}</strong>
          {team.mascot && <span> — Mascot: {team.mascot}</span>}
          <div>Members: {team.members?.length ? team.members.join(', ') : 'None'}</div>
        </li>
      )}
    />
  );
}
