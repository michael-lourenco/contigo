import React, { useEffect, useRef } from "react";
import { Visto, Xis } from "./visual/Gemas";
import { estiloDaLaje } from "./visual/laje";
import { soltarFagulhas } from "./visual/fagulhas";

interface GridButtonsProps {
  gridValues: number[];
  isAuthenticated: (value: number) => boolean;
  handleGridItemClick: (value: number) => void;
  allDisabled: boolean;
  wrongValue: number | null;
}

/** Lajes vazias, antes da primeira partida. */
const EMPTY_CELLS = Array.from({ length: 64 }, (_, i) => i);

export const GridButtons: React.FC<GridButtonsProps> = ({
  gridValues,
  isAuthenticated,
  handleGridItemClick,
  allDisabled,
  wrongValue,
}) => {
  const marked = gridValues.filter(isAuthenticated).length;
  const lastMarked = useRef(marked);
  const lastClicked = useRef<Element | null>(null);

  useEffect(() => {
    if (marked > lastMarked.current && lastClicked.current) {
      soltarFagulhas(lastClicked.current, "--luz");
    }
    lastMarked.current = marked;
  }, [marked]);

  useEffect(() => {
    if (wrongValue !== null && lastClicked.current) {
      soltarFagulhas(lastClicked.current, "--perigo");
    }
  }, [wrongValue]);

  return (
    <div className="tabuleiro grid-cols-8">
      {gridValues.length === 0 &&
        EMPTY_CELLS.map((i) => (
          <div key={i} className="casa" style={estiloDaLaje(i)} aria-hidden="true" />
        ))}
      {gridValues.map((value, index) => {
        const authenticated = isAuthenticated(value);
        const wrong = value === wrongValue;
        return (
          <button
            key={index}
            className={`casa ${authenticated ? "authenticated" : ""}`}
            style={estiloDaLaje(index)}
            data-erro={wrong || undefined}
            onClick={(e) => {
              lastClicked.current = e.currentTarget;
              handleGridItemClick(value);
            }}
            disabled={allDisabled || authenticated}
          >
            <span>{value}</span>
            {authenticated && <Visto />}
            {wrong && <Xis />}
          </button>
        );
      })}
    </div>
  );
};
