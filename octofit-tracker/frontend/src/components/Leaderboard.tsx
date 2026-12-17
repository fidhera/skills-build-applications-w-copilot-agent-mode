import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardItem = {
  teamName: string;
  totalPoints: number;
  rank: number;
};

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardItem>
      title="Leaderboard"
      description="Compare team point totals."
      endpoint="/api/leaderboard"
      responseKey="leaderboard"
      emptyMessage="No leaderboard rankings yet."
      renderItem={(team, index) => (
        <li className="list-group-item" key={`${team.rank}-${team.teamName}-${index}`}>
          <strong>#{team.rank} {team.teamName}</strong> — {team.totalPoints} points
        </li>
      )}
    />
  );
}
