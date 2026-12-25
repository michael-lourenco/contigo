import type { UserData } from "@/application/entities/User";
import {
  dbFirestore,
  updateMatchHistory,
  updateUserBestScore,
  updateUserCurrency,
  updateUserTotalGames,
  type Round,
} from "@/services/firebase/FirebaseService";

export interface MatchResult {
  date: Date;
  score: number;
  /** Vidas perdidas, por casa errada ou Skip errado. */
  errors: number;
  /** Segundos jogados. */
  duration: string;
  rounds: Round[];
}

/** Grava o fim da partida na conta do jogador. */
export async function recordMatch(user: UserData, match: MatchResult): Promise<void> {
  const userScore = user.best_score?.value || 0;

  await updateUserCurrency(user.email, match.score, dbFirestore);
  await updateUserTotalGames(user.email, 1, dbFirestore);
  await updateMatchHistory(user.email, match, dbFirestore);

  if (match.score > userScore) {
    await updateUserBestScore(user.email, match.score, dbFirestore);
  }
}
