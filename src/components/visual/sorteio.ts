/** Número fixo de 0 a 1 para cada semente: a mesma laje sai sempre igual. */
export const sorteio = (semente: number) => {
  const x = Math.sin(semente * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
