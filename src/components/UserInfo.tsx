import React, { useEffect, useState } from "react";
import { UserData } from "@/application/entities/User";
import { Icon } from "./icons";
import { Ponto } from "./visual/Gemas";

interface UserInfoProps {
  user: UserData | null;
  handleLogin: () => void;
  onOpenProfile: () => void;
}

/** Recorde e moedas no alto do Início; tocar abre o Perfil. Sem conta, mostra o login. */
export const UserInfo: React.FC<UserInfoProps> = ({ user, handleLogin, onOpenProfile }) => {
  // O servidor não sabe se há conta: a faixa só aparece depois que a página monta.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="min-h-[44px]" />;

  if (!user && !localStorage.getItem("user")) {
    return (
      <button onClick={handleLogin} className="botao-linha">
        Sign in with Google
      </button>
    );
  }

  const best = user?.best_score?.value ?? 0;
  const coins = user?.currency?.value ?? 0;
  return (
    <button
      onClick={onOpenProfile}
      className="conta"
      aria-label={`Recorde ${best}, moedas ${coins}. Abrir perfil`}
    >
      <Icon name="PiTarget" className="h-6 w-6 text-luz" />
      <span className="mr-3">{best}</span>
      <Ponto className="h-5 w-5" />
      {coins}
    </button>
  );
};
