export const formatDate = (value) =>
  new Date(value).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const oversLabel = (n) => `${n} ${n === 1 ? 'over' : 'overs'}`;

export const teamScore = (match, teamIndex) => match.innings?.find((i) => i.battingTeam === teamIndex);

export const nameOf = (match, teamIndex, id) => match.teams[teamIndex].players.find((p) => p.id === id)?.name ?? '';
