export const formatDate = (value) =>
  new Date(value).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const oversLabel = (n) => `${n} ${n === 1 ? 'over' : 'overs'}`;

/** The final is always labelled, whatever title it was given. */
export const matchTitle = ({ stage, title }) =>
  stage === 'final' && !/\bfinal\b/i.test(title) ? ['Final', title].filter(Boolean).join(' · ') : title;

export const teamScore = (match, teamIndex) => match.innings?.find((i) => i.battingTeam === teamIndex);

export const nameOf = (match, teamIndex, id) => match.teams[teamIndex].players.find((p) => p.id === id)?.name ?? '';
