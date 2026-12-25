import { useSyncExternalStore } from "react";
import { addMatch, defaultSave, migrate, type SaveData, type SavedMatch } from "./schema";

/**
 * Progresso no aparelho, como no Formas do Caos: uma chave só, e só este arquivo lê e grava.
 * Se o navegador bloquear o armazenamento, o progresso vale até fechar a página e a tela avisa.
 */
export const SAVE_KEY = "conti-go.save";

interface LoadedSave {
  data: SaveData;
  persistent: boolean;
}

let loaded: LoadedSave | null = null;
const listeners = new Set<() => void>();

function storage(): Storage | null {
  try {
    const probe = `${SAVE_KEY}.probe`;
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
    return localStorage;
  } catch {
    return null;
  }
}

function read(): LoadedSave {
  const store = storage();
  if (!store) return { data: defaultSave(), persistent: false };
  try {
    return { data: migrate(JSON.parse(store.getItem(SAVE_KEY) ?? "null")), persistent: true };
  } catch {
    return { data: defaultSave(), persistent: true };
  }
}

function current(): LoadedSave {
  loaded ??= read();
  return loaded;
}

function publish(next: LoadedSave) {
  loaded = next;
  listeners.forEach((listener) => listener());
}

function commit(change: (save: SaveData) => SaveData) {
  // Relê antes de gravar: outra aba pode ter salvado uma partida.
  const before = current();
  const latest = before.persistent ? read() : before;
  const data = change(latest.persistent ? latest.data : before.data);
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    publish({ data, persistent: true });
  } catch {
    publish({ data, persistent: false });
  }
}

export const saveMatch = (result: Omit<SavedMatch, "id">) => commit((save) => addMatch(save, result));

export const saveMuted = (muted: boolean) => commit((save) => ({ ...save, settings: { ...save.settings, muted } }));

export function eraseSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
    publish({ data: defaultSave(), persistent: true });
  } catch {
    publish({ data: defaultSave(), persistent: false });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Save atual, ou `null` enquanto a página ainda não montou no navegador. */
export const useSave = () => useSyncExternalStore(subscribe, current, () => null);
