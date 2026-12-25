import React, { useState } from "react";
import { Icon, IconName } from "./icons";
import { Janela } from "./Janela";

export interface Round {
  dice_1: number;
  dice_2: number;
  dice_3: number;
  choosed_value: number;
  time: number;
  success: boolean;
  errors: number;
  createdAt: Date;
}

interface RoundsHistoryProps {
  roundsData: Round[];
}

const RoundsHistory: React.FC<RoundsHistoryProps> = ({ roundsData }) => {
  const [isTableVisible, setIsTableVisible] = useState(false);

  const toggleTableVisibility = () => {
    setIsTableVisible((prev) => !prev);
  };

  if (!roundsData || roundsData.length === 0) {
    return null;
  }

  // Header items with their respective icons and mobile-friendly labels
  const headerItems = [
    { icon: "LuHash", label: "Rodada", mobileLabel: "#" },
    { icon: "LuDices", label: "Dado 1", mobileLabel: "D1" },
    { icon: "LuDices", label: "Dado 2", mobileLabel: "D2" },
    { icon: "LuDices", label: "Dado 3", mobileLabel: "D3" },
    { icon: "LuTarget", label: "Resultado", mobileLabel: "R" },
    { icon: "LuTimer", label: "Tempo", mobileLabel: "T(s)" },
  ];

  return (
    <>
      <button
        onClick={toggleTableVisibility}
        className="botao-borda"
        aria-label="Jogadas"
      >
        <Icon name="LuHistory" />
      </button>

      {isTableVisible && (
        <Janela label="Jogadas" onClose={() => setIsTableVisible(false)}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-2xl">Jogadas</h2>
              <button
                onClick={toggleTableVisibility}
                className="grid h-11 w-11 place-items-center hover:text-luz"
                aria-label="Fechar"
              >
                <Icon name="LuX" size={24} />
              </button>
            </div>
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
                  {roundsData.map((round, index) => (
                    <tr key={index}>
                      <td>{index + 1}</td>
                      <td>{round.dice_1}</td>
                      <td>{round.dice_2}</td>
                      <td>{round.dice_3}</td>
                      <td>
                        <span
                          className="selo"
                          data-certo={round.success || undefined}
                          data-errado={!round.success || undefined}
                        >
                          <Icon name={round.success ? "LuCheck" : "LuX"} size={16} />
                          {round.choosed_value}
                        </span>
                      </td>
                      <td>{round.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        </Janela>
      )}
    </>
  );
};

export default RoundsHistory;
