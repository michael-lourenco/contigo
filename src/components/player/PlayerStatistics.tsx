import React, { useEffect, useState } from "react";
import { Icon } from "../icons";
import { Pedra } from "../visual/Pedra";
import { UserData } from "@/services/auth/NextAuthenticationService";

interface PlayerStatisticsProps {
  user: UserData | null;
  handleLogin: () => void;
  handleLogout: () => void;
}

export const PlayerStatistics: React.FC<PlayerStatisticsProps> = ({
  user,
  handleLogin,
}) => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  useEffect(() => {
    if (user?.photoURL) {
      try {
        const cleanPhotoUrl = user.photoURL.split("=")[0];
        setAvatarUrl(`${cleanPhotoUrl}=s150`);
      } catch (error) {
        console.error("Erro ao formatar a URL da imagem:", error);
        setAvatarUrl(null);
      }
    } else {
      setAvatarUrl(null);
    }
  }, [user]);

  if (!user && !localStorage.getItem("user")) {
    return (
      <div className="ficha pt-8">
        <Pedra>
          <Icon name="PiUserFill" className="h-1/2 w-1/2" />
        </Pedra>
        <button onClick={handleLogin} className="botao-linha">
          Sign in with Google
        </button>
      </div>
    );
  }

  const stats = [
    { title: "Best Score", note: "Personal Record", icon: "LuTrophy", value: user?.best_score?.value },
    { title: "Coins", note: "Available Balance", icon: "LuCoins", value: user?.currency?.value },
    { title: "Total Games", note: "Games Played", icon: "LuGamepad2", value: user?.total_games?.value },
    // Ainda não há como ganhar créditos no jogo: só aparece para quem tem.
    ...(user?.credits?.value
      ? [{ title: "Credits", note: "Available Balance", icon: "LuStar", value: user.credits.value } as const]
      : []),
  ] as const;

  return (
    <section className="ficha">
      <Pedra>
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="Player avatar" />
        ) : (
          user?.displayName?.charAt(0) || "MP"
        )}
      </Pedra>
      <div>
        <h1>{user?.displayName}</h1>
        <p className="mt-2 text-apoio">Player Profile</p>
      </div>
      <dl className="marcas">
        {stats.map(({ title, note, icon, value }) => (
          <div key={title}>
            <dt>
              {title}
              <Icon name={icon} />
            </dt>
            <dd>{value ?? 0}</dd>
            <small>{note}</small>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default PlayerStatistics;
