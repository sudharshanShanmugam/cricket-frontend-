import AwardCard from './AwardCard.jsx';

export default function PlayerOfMatch({ match }) {
  const player = match.playerOfMatch;
  if (!player) return null;
  const team = match.teams[player.team];

  return (
    <AwardCard
      title="Man of the Match"
      icon="🏅"
      player={player}
      shortName={team.shortName}
      teamName={team.name}
      note={match.innings.some((i) => i.superOver) && 'Figures include the Super Over.'}
    />
  );
}
