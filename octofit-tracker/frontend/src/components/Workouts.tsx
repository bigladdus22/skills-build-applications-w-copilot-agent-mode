import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; reason?: string };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    getJson<{ suggestions: Workout[] }>('/api/workouts/suggestions/mona%40example.com')
      .then((data) => setSuggestions(data.suggestions))
      .catch((cause: Error) => setError(cause.message))
      .finally(() => setLoading(false));
  }, []);
  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      status={loading ? 'loading' : undefined}
      error={error || undefined}
      empty={!loading && !error && suggestions.length === 0}
      emptyText="No workout suggestions yet"
    >
      <ul>{suggestions.map((workout, index) => (
        <li key={index}>{workout.title}{workout.reason ? ` - ${workout.reason}` : ''}</li>
      ))}</ul>
    </CapabilityCard>
  );
}
