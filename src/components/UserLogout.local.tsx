import React, { useState } from "react";
import { eraseSave } from "@/lib/save";
import { Icon } from "./icons";
import { Janela } from "./Janela";

/** Sem conta para sair: no lugar do Logout fica apagar o progresso do aparelho. */
export const UserLogout: React.FC<Record<string, unknown>> = () => {
  const [asking, setAsking] = useState(false);
  const close = () => setAsking(false);

  return (
    <>
      <button onClick={() => setAsking(true)} className="botao-linha">
        <Icon name="LuTrash2" className="h-4 w-4" />
        Apagar progresso
      </button>
      {asking && (
        <Janela label="Apagar progresso" onClose={close} className="janela-curta">
          <h2 className="text-xl">Apagar progresso</h2>
          <p className="my-5 text-lg">
            Recorde, moedas, partidas e a escolha do som serão apagados deste aparelho. Não dá para desfazer.
          </p>
          <div className="flex flex-wrap gap-3">
            <button onClick={close} className="botao-borda flex-1">
              Cancelar
            </button>
            <button
              onClick={() => {
                eraseSave();
                close();
              }}
              className="botao-borda flex-1 !border-perigo"
            >
              <Icon name="LuTrash2" />
              Apagar
            </button>
          </div>
        </Janela>
      )}
    </>
  );
};
