import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then((data) => setEntries(data.leaderboard))
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      status={loading ? 'loading' : undefined}
      error={error || undefined}
      empty={!loading && !error && entries.length === 0}
      emptyText="No leaderboard scores yet"
    >
      <ol>{entries.map((entry) => <li key={entry.rank}>{entry.teamName}: {entry.totalPoints}</li>)}</ol>
    </CapabilityCard>
  );
}
