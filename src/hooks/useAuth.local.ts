import { useMemo } from "react";
import type { UserData } from "@/application/entities/User";
import { useSave } from "@/lib/save";

const nothing = async () => {};

/** Sem conta: o jogador é o progresso salvo neste aparelho. */
export function useAuth() {
  const save = useSave();
  const user = useMemo<UserData | null>(() => {
    if (!save) return null;
    const { bestScore, coins, totalGames, matches } = save.data;
    const updatedAt = new Date();
    return {
      displayName: "Jogador",
      email: "",
      photoURL: "",
      best_score: { value: bestScore, updatedAt },
      currency: { value: coins, updatedAt },
      credits: { value: 0, updatedAt },
      total_games: { value: totalGames, updatedAt },
      match_history: matches.map((match) => ({ ...match, date: new Date(match.date) })),
    };
  }, [save]);

  return {
    user,
    loading: !save,
    status: "unauthenticated" as const,
    handleLogin: nothing,
    handleLogout: nothing,
  };
}
