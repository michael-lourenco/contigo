import type { UserData } from "@/application/entities/User";
import { saveMatch } from "@/lib/save";
import type { MatchResult } from "./recordMatch";

/** Grava o fim da partida no aparelho. */
export async function recordMatch(_user: UserData, { date, score, errors, duration }: MatchResult): Promise<void> {
  saveMatch({ date: date.toISOString(), score, errors, duration });
}
