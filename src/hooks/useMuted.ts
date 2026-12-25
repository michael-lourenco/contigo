import { useState } from "react";

/** No site, a escolha do som vale só enquanto a partida está aberta. */
export const useMuted = () => useState(false);
