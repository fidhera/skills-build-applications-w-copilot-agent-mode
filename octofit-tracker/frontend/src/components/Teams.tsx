import { CapabilityCard } from './CapabilityCard.js';

type TeamItem = {
  _id?: string;
  name: string;
  mascot?: string;
  members?: string[];
};

export default function Teams() {
  return (
    <CapabilityCard<TeamItem>
      title="Teams"
      description="Manage teams and members."
      endpoint="/api/teams"
      responseKey="teams"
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
