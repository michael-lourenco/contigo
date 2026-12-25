import type { INavigationService } from "@/services/navigation/service";

/** Página única: a tela aberta fica depois do # no endereço. */
export const useNavigation = (): INavigationService => ({
  navigateTo: (path) => {
    window.location.hash = path;
  },
});
