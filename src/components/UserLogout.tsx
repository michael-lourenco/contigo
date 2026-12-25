import React from "react";
import { UserData } from "@/application/entities/User";
import { Icon } from "./icons";

interface UserLogoutProps {
  user: UserData | null;
  handleLogin: () => void;
  handleLogout: () => void;
}

export const UserLogout: React.FC<UserLogoutProps> = ({ user, handleLogout }) => {
  const hasLocalUser =
    typeof window !== "undefined" && localStorage.getItem("user") !== null;

  if (!user && !hasLocalUser) return null;
  return (
    <button onClick={handleLogout} className="botao-linha">
      <Icon name="LuLogOut" className="h-4 w-4" />
      Logout
    </button>
  );
};
