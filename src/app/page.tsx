"use client";
import React from "react";
import { Icon, type IconName } from "@/components/icons";
import { LeaderboardByOwnerAndDate } from "@/components/leaderboard/Leaderboard";
import { UserInfo } from "@/components/UserInfo";
import { useNavigation } from "@/hooks/useNavigation";
import { useAuth } from "@/hooks/useAuth";
import { Pedra } from "@/components/visual/Pedra";

export default function Home() {
  const navigationService = useNavigation();
  const { user, loading, status, handleLogin } = useAuth();

  const handleNavigation = (path: string) => () => {
    navigationService.navigateTo(path);
  };

  const shortcuts: { icon: IconName; label: string; onClick: () => void }[] = [
    { icon: "PiQuestionBold", label: "Como Jogar", onClick: handleNavigation("/how_to_play") },
    { icon: "PiUserFill", label: "Perfil", onClick: handleNavigation("/player") },
    {
      icon: "PiHeartFill",
      label: "Apoiar",
      onClick: () => window.open("https://buy.stripe.com/00g02GeSnaJC12g5kk", "_blank"),
    },
  ];

  if (loading) {
    return <div className="espera">Carregando...</div>;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="inicio flex-grow">
        {status !== "loading" && (
          <div className="inicio-conta">
            <UserInfo
              user={user}
              handleLogin={handleLogin}
              onOpenProfile={handleNavigation("/player")}
            />
          </div>
        )}

        <div className="inicio-abre">
          <h1>Conti GO</h1>
          <button
            onClick={handleNavigation("/gameplay")}
            className="jogar"
            aria-label="Jogar"
          >
            <Pedra>
              <Icon name="PiPlayFill" />
            </Pedra>
          </button>
          <nav className="inicio-atalhos" aria-label="Menu">
            {shortcuts.map(({ icon, label, onClick }) => (
              <button key={label} onClick={onClick} className="atalho">
                <Pedra>
                  <Icon name={icon} />
                </Pedra>
                {label}
              </button>
            ))}
          </nav>
        </div>

        <LeaderboardByOwnerAndDate />
      </main>
    </div>
  );
}
