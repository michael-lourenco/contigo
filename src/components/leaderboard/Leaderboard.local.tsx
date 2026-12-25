import { useAuth } from "@/hooks/useAuth";
import { MatchHistory } from "@/components/player/MatchHistory";

/** Sem servidor não há ranking: o lugar dele mostra as cinco últimas partidas deste aparelho. */
export const LeaderboardByOwnerAndDate = () => {
  const matches = useAuth().user?.match_history ?? [];
  if (matches.length === 0) return null;
  return (
    <MatchHistory
      matchHistory={matches.slice(0, 5).map((match) => ({
        ...match,
        id: String(match.id),
        date: match.date.toISOString(),
      }))}
    />
  );
};
