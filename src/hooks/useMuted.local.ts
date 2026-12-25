import { saveMuted, useSave } from "@/lib/save";

/** A escolha do som fica salva no aparelho. */
export const useMuted = (): [boolean, (muted: boolean) => void] => [
  useSave()?.data.settings.muted ?? false,
  saveMuted,
];
