import { useState, useEffect } from "react";
import {
  findFirstByOwnerAndDate,
  Leaderboard,
  PlayerData,
} from "@/services/gamification/LeaderboardAPI";
import { Icon } from "@/components/icons";

type LeaderboardEntry = {
  name: string;
  date: string;
  score: number;
  id: string;
};

export const LeaderboardByOwnerAndDate = () => {
  const [firstLeaderboardByOwnerAndDate, setfindFirstByOwnerAndDate] =
    useState<Leaderboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const gettFirstByOwnerAndDate = async () => {
      try {
        console.log("getfindFirstByOwnerAndDates");
        const data = await findFirstByOwnerAndDate();
        setfindFirstByOwnerAndDate(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to fetch firstLeaderboardByOwnerAndDate",
        );
      }
    };

    gettFirstByOwnerAndDate();
  }, []);

  if (error)
    return (
      <div className="painel flex items-center gap-3" role="alert">
        <Icon name="LuAlertTriangle" className="h-6 w-6 shrink-0 text-perigo-alto" />
        <span className="min-w-0 break-words">Error: {error}</span>
      </div>
    );

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Icon name="LuTrophy" className="text-ouro" aria-label="1" />;
      case 1:
        return <Icon name="LuMedal" className="text-prata" aria-label="2" />;
      case 2:
        return <Icon name="LuAward" className="text-bronze" aria-label="3" />;
      default:
        return null;
    }
  };

  return (
    <section className="painel">
      <h2 className="text-xl">
        {firstLeaderboardByOwnerAndDate?.name || "Leaderboard"}
      </h2>
      {firstLeaderboardByOwnerAndDate?.description && (
        <p className="mt-1 text-apoio">
          {firstLeaderboardByOwnerAndDate.description}
        </p>
      )}
      <div className="mt-4">
        {firstLeaderboardByOwnerAndDate?.leaderboard?.map(
          (entry: PlayerData, index: number) => (
            <div key={entry.id} className="posicao">
              <span>{getRankIcon(index) || `#${index + 1}`}</span>
              <span className="min-w-0 break-words text-lg leading-tight">
                {entry.name}
              </span>
              <span>
                {entry.score}
                <small>points</small>
              </span>
            </div>
          ),
        )}
      </div>
      {(!firstLeaderboardByOwnerAndDate?.leaderboard ||
        firstLeaderboardByOwnerAndDate.leaderboard.length === 0) && (
        <p className="py-6 text-center text-apoio">No scores recorded yet</p>
      )}
    </section>
  );
};
