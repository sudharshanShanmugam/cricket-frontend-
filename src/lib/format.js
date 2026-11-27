export const formatDate = (value) =>
  new Date(value).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export const oversLabel = (n) => `${n} ${n === 1 ? 'over' : 'overs'}`;

/** The final is always labelled, whatever title it was given. */
export const matchTitle = ({ stage, title }) =>
  stage === 'final' && !/\bfinal\b/i.test(title) ? ['Final', title].filter(Boolean).join(' · ') : title;

/** Score in the match itself. */
export const teamScore = (match, teamIndex) => match.innings?.find((i) => i.battingTeam === teamIndex && !i.superOver);

/** Score in the latest Super Over, if the team has batted in one. */
export const superScore = (match, teamIndex) => match.innings?.findLast((i) => i.battingTeam === teamIndex && i.superOver);

export const superOverName = (n) => (n > 1 ? `Super Over ${n}` : 'Super Over');

export const nameOf = (match, teamIndex, id) => match.teams[teamIndex].players.find((p) => p.id === id)?.name ?? '';
