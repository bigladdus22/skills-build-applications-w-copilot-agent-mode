import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; members?: string[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ teams: Team[] }>('/api/teams')
      .then((data) => setTeams(data.teams))
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      status={loading ? 'loading' : undefined}
      error={error || undefined}
      empty={!loading && !error && teams.length === 0}
      emptyText="No teams yet"
    >
      <ul>{teams.map((team, index) => <li key={index}>{team.name}</li>)}</ul>
    </CapabilityCard>
  );
}
