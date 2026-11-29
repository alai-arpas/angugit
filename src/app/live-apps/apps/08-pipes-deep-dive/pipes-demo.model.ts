export type TemperatureUnit = 'cel' | 'fah';
export type SortDirection = 'asc' | 'desc';

export interface CityTemperature {
  readonly id: string;
  readonly city: string;
  readonly rawValue: number;
  readonly inputType: TemperatureUnit;
  readonly defaultOutputType?: TemperatureUnit;
}

export const INITIAL_CITY_TEMPERATURES: readonly CityTemperature[] = [
  { id: 'ny', city: 'New York', rawValue: 18.1214, inputType: 'cel', defaultOutputType: 'fah' },
  { id: 'ber', city: 'Berlin', rawValue: 4.2749812, inputType: 'cel' },
  { id: 'par', city: 'Paris', rawValue: 72.1209001, inputType: 'fah', defaultOutputType: 'cel' },
  { id: 'chi', city: 'Chicago', rawValue: 65.0775238, inputType: 'fah' },
];

export const INITIAL_HISTORIC_TEMPERATURES: readonly number[] = [
  25, 37, 19, -4, 28, 21, 19, 28, 33, 31, 9, 11, 5, -12, -5,
];

export function formatTemperature(
  value: string | number | null | undefined,
  inputType: TemperatureUnit,
  outputType?: TemperatureUnit,
): string {
  if (value === null || value === undefined || value === '') {
    return '';
  }

  const numericValue = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (!Number.isFinite(numericValue)) {
    return '';
  }

  let outputTemp: number;
  if (inputType === 'cel' && outputType === 'fah') {
    outputTemp = numericValue * (9 / 5) + 32;
  } else if (inputType === 'fah' && outputType === 'cel') {
    outputTemp = (numericValue - 32) * (5 / 9);
  } else {
    outputTemp = numericValue;
  }

  const effectiveUnit = outputType ?? inputType;
  const symbol = effectiveUnit === 'cel' ? '°C' : '°F';
  return `${outputTemp.toFixed(2)} ${symbol}`;
}

export function sortTemperatures(
  values: readonly number[],
  direction: SortDirection = 'asc',
): number[] {
  return [...values].sort((a, b) => (direction === 'asc' ? a - b : b - a));
}
