import { apiPaths, getJson } from '../api/client.js';
import { useApiData } from '../api/useApiData.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardItem = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

async function loadLeaderboard() {
  const response = await getJson<{ leaderboard: LeaderboardItem[] }>(apiPaths.leaderboard);
  return response.leaderboard;
}

export default function Leaderboard() {
  const { items, loading, error } = useApiData(loadLeaderboard);
  return (
    <CapabilityCard<LeaderboardItem>
      title="Leaderboard"
      description="Compare team point totals."
      items={items}
      loading={loading}
      error={error}
      emptyMessage="No leaderboard rankings yet."
      renderItem={(team, index) => (
        <li className="list-group-item" key={`${team.rank}-${team.teamName}-${index}`}>
          <strong>#{team.rank} {team.teamName}</strong> — {team.totalPoints} points
        </li>
      )}
    />
  );
}
