// components/player/MatchHistory.tsx
import React from "react";
import { Icon, IconName } from "../icons";
interface Match {
  id: string;
  date: string;
  score: number;
  errors: number | null;
  duration: string | null;
}

interface MatchHistoryProps {
  matchHistory: Match[] | null;
}

const formatDate: (date: string) => string = (date: string): string => {
  const parsedDate = new Date(date);
  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false, 
  }).replace(",", "");
};

/** Segundos viram minutos:segundos. */
const formatDuration = (seconds: string | null): string => {
  if (seconds === null) return "-";
  const total = Number(seconds) || 0;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

const headerItems = [
  { icon: "LuCalendar", label: "Data", mobileLabel: "Data" },
  { icon: "LuTarget", label: "Pontuação", mobileLabel: "Pontos" },
  { icon: "LuXCircle", label: "Erros", mobileLabel: "Erros" },
  { icon: "LuTimer", label: "Duração", mobileLabel: "Tempo" },
];

export const MatchHistory: React.FC<MatchHistoryProps> = ({ matchHistory }) =>
  matchHistory && (
    <section className="painel">
      <h2>Últimas partidas</h2>
      <div className="overflow-x-auto">
        <table className="tabela">
          <thead>
            <tr>
              {headerItems.map((item) => (
                <th key={item.label}>
                  <span className="flex items-center justify-center gap-1.5">
                    <Icon name={item.icon as IconName} size={16} />
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden">{item.mobileLabel}</span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {matchHistory.map((match, index) => (
              <tr key={index}>
                <td>{formatDate(match.date)}</td>
                <td>{match.score}</td>
                <td>{match.errors ?? "-"}</td>
                <td>{formatDuration(match.duration)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
