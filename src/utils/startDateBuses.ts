export type BusConfiguration = { seats: number; count: number };

export function getBusConfigurations(startDate: {
  seats?: number | string;
  numberOfBusesAvailable?: number | string;
  busConfigurations?: BusConfiguration[];
  vehicles?: unknown[];
} | null | undefined): BusConfiguration[] {
  if (Array.isArray(startDate?.busConfigurations) && startDate.busConfigurations.length) {
    return startDate.busConfigurations
      .map((config) => ({ seats: Number(config.seats), count: Number(config.count) }))
      .filter((config) => Number.isInteger(config.seats) && config.seats > 0 && Number.isInteger(config.count) && config.count > 0);
  }
  const seats = Number(startDate?.seats);
  const count = Math.max(1, Number(startDate?.numberOfBusesAvailable) || startDate?.vehicles?.length || 1);
  return Number.isInteger(seats) && seats > 0 ? [{ seats, count }] : [];
}

export function getBusSeatCounts(startDate: Parameters<typeof getBusConfigurations>[0]): number[] {
  return getBusConfigurations(startDate).flatMap(({ seats, count }) => Array.from({ length: count }, () => seats));
}

export function getBusBookableSeats(seats: number): number {
  return seats === 20 ? 19 : seats === 32 ? 31 : Math.max(0, seats);
}

export function getStartDateBookableCapacity(startDate: Parameters<typeof getBusConfigurations>[0]): number {
  return getBusSeatCounts(startDate).reduce((total, seats) => total + getBusBookableSeats(seats), 0);
}

export function getStartDateConfiguredCapacity(startDate: Parameters<typeof getBusConfigurations>[0]): number {
  return getBusSeatCounts(startDate).reduce((total, seats) => total + seats, 0);
}
