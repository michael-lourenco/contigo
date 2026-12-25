import React from "react";

type Props = React.SVGProps<SVGSVGElement>;

export const Coracao = (p: Props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path fill="var(--perigo)" d="M12 21 2 11V6l4-3h3l3 3 3-3h3l4 3v5z" />
    <path fill="var(--perigo-alto)" d="M6 5h3l3 3-4 3-4-2V7z" />
  </svg>
);

export const Ponto = (p: Props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...p}>
    <path fill="var(--ouro)" d="m12 1 9 11-9 11-9-11z" />
    <path fill="var(--ouro-alto)" d="m12 1 0 11-9 0z" />
    <path fill="var(--ouro-baixo)" d="m12 23 0-11 9 0z" />
  </svg>
);

const traco = { fill: "none", stroke: "currentColor", strokeWidth: 5 } as const;
export const Visto = () => <svg viewBox="0 0 24 24" aria-hidden="true" {...traco}><path d="m3 13 6 6L21 5" /></svg>;
export const Xis = () => <svg viewBox="0 0 24 24" aria-hidden="true" {...traco}><path d="m4 4 16 16M20 4 4 20" /></svg>;
