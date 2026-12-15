/** Lengths and masses as a language writes them, such as "8,5 m" for pl-PL. */
export function unitsOf(locale: string) {
  const number = (value: number, decimals = 1) =>
    new Intl.NumberFormat(locale, { maximumFractionDigits: decimals }).format(value);
  return {
    metres: (value: number, decimals?: number) => `${number(value, decimals)} m`,
    /** A mass, in tonnes where it is a tonne or more. */
    kilograms: (value: number) =>
      value >= 1000 ? `${number(value / 1000)} t` : `${number(value)} kg`,
  };
}

export type Units = ReturnType<typeof unitsOf>;
