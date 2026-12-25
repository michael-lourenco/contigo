/** Formato do save no aparelho. Mudou o formato? Suba VERSION e trate a versão antiga em `migrate`. */
export const VERSION = 2;
export const MAX_MATCHES = 10;

export interface SavedMatch {
  id: number;
  date: string;
  score: number;
  /** Erros cometidos e segundos jogados. `null` nas partidas da versão 1, que gravava outros números. */
  errors: number | null;
  duration: string | null;
}

export interface SaveData {
  version: number;
  bestScore: number;
  coins: number;
  totalGames: number;
  /** Da mais nova para a mais antiga. */
  matches: SavedMatch[];
  settings: { muted: boolean };
}

export const defaultSave = (): SaveData => ({
  version: VERSION,
  bestScore: 0,
  coins: 0,
  totalGames: 0,
  matches: [],
  settings: { muted: false },
});

const count = (value: unknown): number =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;

function match(value: unknown, version: number): SavedMatch[] {
  const raw = value as Partial<SavedMatch> | null;
  if (!raw || typeof raw !== "object") return [];
  if (typeof raw.date !== "string" || Number.isNaN(Date.parse(raw.date))) return [];
  return [
    {
      id: count(raw.id),
      date: raw.date,
      score: count(raw.score),
      errors: version < 2 || raw.errors === null ? null : count(raw.errors),
      duration: version < 2 || raw.duration === null ? null : String(count(Number(raw.duration))),
    },
  ];
}

/** Aceita qualquer coisa que estava guardada e devolve um save válido. */
export function migrate(value: unknown): SaveData {
  if (!value || typeof value !== "object") return defaultSave();
  const raw = value as Partial<SaveData>;
  return {
    version: VERSION,
    bestScore: count(raw.bestScore),
    coins: count(raw.coins),
    totalGames: count(raw.totalGames),
    matches: Array.isArray(raw.matches) ? raw.matches.flatMap((m) => match(m, count(raw.version))).slice(0, MAX_MATCHES) : [],
    settings: { muted: raw.settings?.muted === true },
  };
}

/** Mesma conta da versão do site: moedas somam os pontos e o histórico guarda as 10 últimas. */
export function addMatch(save: SaveData, result: Omit<SavedMatch, "id">): SaveData {
  const id = save.matches.reduce((max, m) => Math.max(max, m.id), 0) + 1;
  return {
    ...save,
    bestScore: Math.max(save.bestScore, result.score),
    coins: save.coins + result.score,
    totalGames: save.totalGames + 1,
    matches: [{ ...result, id }, ...save.matches].slice(0, MAX_MATCHES),
  };
}
