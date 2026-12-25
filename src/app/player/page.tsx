"use client";

import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { BackButton } from "@/components/BackButton";
import { PlayerStatistics } from "@/components/player/PlayerStatistics";
import { MatchHistory } from "@/components/player/MatchHistory";
import { UserLogout } from "@/components/UserLogout";

export default function PlayerDashboard() {
  const { user, loading, status, handleLogin, handleLogout } = useAuth();

  if (loading) {
    return <div className="espera">Carregando...</div>;
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="pagina flex-grow">
        <div className="topo">
          <BackButton />
        </div>
        {status === "loading" ? (
          <p>Loading...</p>
        ) : (
          <>
            <PlayerStatistics
              user={user}
              handleLogin={handleLogin}
              handleLogout={handleLogout}
            />
            <MatchHistory
              matchHistory={
                user?.match_history?.map((match) => ({
                  ...match,
                  id: String(match.id),
                  date:
                    match.date instanceof Date
                      ? match.date.toISOString()
                      : match.date,
                })) || null
              }
            />
            <div className="flex justify-center">
              <UserLogout
                user={user}
                handleLogin={handleLogin}
                handleLogout={handleLogout}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
