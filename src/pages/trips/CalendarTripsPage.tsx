
import React, { useMemo } from "react";
import {
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  parse,
  parseISO,
  isValid,
  isSameMonth,
  isSameDay,
  isBefore,
  startOfDay,
} from "date-fns";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  MapPin,
  CalendarCheck,
} from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useGettripsQuery } from "@/store/api/trips";
import TripCard from "./TripCard";

interface StartDate {
  date: string | Date;
  seats?: number | string;
}

interface Trip {
  _id: string;
  title: string;
  location?: string;
  startDates?: (StartDate | string | null | undefined)[];
  [key: string]: any;
}

const parseTripDate = (
  item: StartDate | string | null | undefined
): Date | null => {
  const rawDate = typeof item === "string" ? item : item?.date;

  if (!rawDate) return null;

  if (rawDate instanceof Date) {
    return isValid(rawDate) ? rawDate : null;
  }

  const parsed = parse(rawDate, "dd-MM-yyyy", new Date());
  if (isValid(parsed)) return parsed;

  const isoDate = parseISO(rawDate);
  return isValid(isoDate) ? isoDate : null;
};

const CalendarTripsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const { data, isLoading, isError } = useGettripsQuery({});

  const trips: Trip[] = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : [];

  const dateParam = searchParams.get("date");
  const monthParam = searchParams.get("month");

  const selectedDate = useMemo(() => {
    if (!dateParam) return null;

    const parsed = parseISO(dateParam);
    return isValid(parsed) ? parsed : null;
  }, [dateParam]);

  const currentMonth = useMemo(() => {
    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      const parsed = parseISO(`${monthParam}-01`);
      if (isValid(parsed)) return parsed;
    }

    if (selectedDate) return selectedDate;

    return new Date();
  }, [monthParam, selectedDate]);

  const tripsByDate = useMemo(() => {
    const result: Record<string, Trip[]> = {};

    trips.forEach((trip) => {
      trip.startDates?.forEach((item) => {
        if (!item) return;

        const tripDate = parseTripDate(item);
        if (!tripDate) return;

        const key = format(tripDate, "yyyy-MM-dd");

        if (!result[key]) result[key] = [];

        if (!result[key].some((existing) => existing._id === trip._id)) {
          result[key].push(trip);
        }
      });
    });

    return result;
  }, [trips]);

  const dateWiseTrips = useMemo(() => {
    if (!selectedDate) return [];

    const selectedKey = format(selectedDate, "yyyy-MM-dd");

    return trips.filter((trip) =>
      trip.startDates?.some((item) => {
        if (!item) return false;

        const tripDate = parseTripDate(item);
        return tripDate
          ? format(tripDate, "yyyy-MM-dd") === selectedKey
          : false;
      })
    );
  }, [trips, selectedDate]);

  const calendarDays = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentMonth)),
    end: endOfWeek(endOfMonth(currentMonth)),
  });

  const goToMonth = (month: Date) => {
    setSearchParams({ month: format(month, "yyyy-MM") });
  };

  const goToDate = (date: Date) => {
    setSearchParams({ date: format(date, "yyyy-MM-dd") });
  };

  const showMonthView = () => {
    setSearchParams({ month: format(currentMonth, "yyyy-MM") });
  };

  const openTripDetails = (trip: Trip) => {
    navigate(`/trips/${trip._id}`, { state: { trip } });
  };

  if (isLoading) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your trips...
          </p>
        </div>
      </main>
    );
  }

  if (isError) {
    return (
      <main className="min-h-[60vh] flex items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <CalendarDays className="mx-auto h-12 w-12 text-orange-400" />
          <h2 className="mt-4 text-xl font-bold text-slate-800">
            Unable to load trips
          </h2>
          <p className="mt-2 text-slate-500">
            Please check your connection and try again.
          </p>
          <button
            onClick={() => navigate("/")}
            className="mt-5 rounded-xl bg-orange-500 px-5 py-2.5 font-semibold text-white hover:bg-orange-600"
          >
            Back to Home
          </button>
        </div>
      </main>
    );
  }

  // DATE-WISE VIEW
  if (dateParam) {
    return (
      <main className="min-h-screen bg-slate-50 pb-16">
        <section className="bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-12 text-white sm:py-16">
          <div className="mx-auto max-w-7xl">
            <button
              onClick={showMonthView}
              className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-50 transition hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Monthly Calendar
            </button>

            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-white/15 p-3">
                <CalendarCheck className="h-8 w-8" />
              </div>
              <div>
                <p className="text-sm font-medium text-orange-100">
                  Upcoming departures
                </p>
                <h1 className="text-3xl font-bold sm:text-4xl">
                  {selectedDate
                    ? format(selectedDate, "EEEE, dd MMMM yyyy")
                    : "Selected date"}
                </h1>
              </div>
            </div>

            <p className="mt-4 max-w-2xl text-orange-50">
              Explore all holiday packages scheduled for this departure date.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Available Trips
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {dateWiseTrips.length} trip
                {dateWiseTrips.length === 1 ? "" : "s"} found for this date
              </p>
            </div>

            <button
              onClick={showMonthView}
              className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm font-semibold text-orange-700 shadow-sm transition hover:bg-orange-50"
            >
              <CalendarDays className="h-4 w-4" />
              View Calendar
            </button>
          </div>

          {!selectedDate ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
              <p className="font-semibold text-amber-800">
                The selected date is invalid.
              </p>
              <button
                onClick={showMonthView}
                className="mt-4 font-semibold text-orange-600 hover:underline"
              >
                Return to calendar
              </button>
            </div>
          ) : dateWiseTrips.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {dateWiseTrips.map((trip) => (
                <TripCard key={trip._id} trip={trip} />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-50">
                <CalendarDays className="h-8 w-8 text-orange-500" />
              </div>
              <h3 className="mt-5 text-xl font-bold text-slate-800">
                No trips available on this date
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                There are currently no scheduled trips for this date. Explore
                other departure dates to find your next adventure.
              </p>
              <button
                onClick={showMonthView}
                className="mt-6 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-600"
              >
                Explore Other Dates
              </button>
            </div>
          )}
        </section>
      </main>
    );
  }

  // MONTH-WISE VIEW
  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      <section className="bg-gradient-to-r from-orange-600 to-amber-500 px-4 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white/15 p-3">
              <CalendarDays className="h-8 w-8" />
            </div>
            <div>
              <p className="text-sm font-medium text-orange-100">
                Plan your next adventure
              </p>
              <h1 className="text-3xl font-bold sm:text-4xl">
                Trips by Month
              </h1>
            </div>
          </div>
          <p className="mt-4 max-w-2xl text-orange-50">
            Browse our departure calendar and discover trips scheduled
            throughout the month.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-500">
              Select a departure date
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              {format(currentMonth, "MMMM yyyy")}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => goToMonth(subMonths(currentMonth, 1))}
              aria-label="Previous month"
              className="rounded-xl border border-slate-200 bg-white p-3 text-slate-700 shadow-sm transition hover:border-orange-300 hover:text-orange-600"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              onClick={() => goToMonth(new Date())}
              className="rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm font-semibold text-orange-700 shadow-sm transition hover:bg-orange-50"
            >
              Today
            </button>

            <button
              onClick={() => goToMonth(addMonths(currentMonth, 1))}
              aria-label="Next month"
              className="rounded-xl border border-slate-200 bg-white p-3 text-slate-700 shadow-sm transition hover:border-orange-300 hover:text-orange-600"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid grid-cols-7 border-b border-slate-200 bg-orange-50">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div
                key={day}
                className="py-3 text-center text-xs font-bold uppercase tracking-wide text-slate-600 sm:text-sm"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7">
            {calendarDays.map((day) => {
              const dateKey = format(day, "yyyy-MM-dd");
              const dayTrips = tripsByDate[dateKey] || [];
              const inMonth = isSameMonth(day, currentMonth);
              const isToday = isSameDay(day, new Date());
              const isPast = isBefore(startOfDay(day), startOfDay(new Date()));

              return (
                <button
                  key={dateKey}
                  type="button"
                  onClick={() => goToDate(day)}
                  className={`group min-h-24 border-b border-r border-slate-100 p-1.5 text-left transition sm:min-h-32 sm:p-3 ${
                    !inMonth
                      ? "bg-slate-50/70 text-slate-300"
                      : "bg-white hover:bg-orange-50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold sm:h-8 sm:w-8 sm:text-sm ${
                        isToday
                          ? "bg-orange-500 text-white"
                          : inMonth
                            ? "text-slate-700 group-hover:bg-orange-100 group-hover:text-orange-700"
                            : "text-slate-300"
                      }`}
                    >
                      {format(day, "d")}
                    </span>

                    {dayTrips.length > 0 && (
                      <span className="rounded-full bg-orange-100 px-1.5 py-0.5 text-[9px] font-bold text-orange-700 sm:text-[10px]">
                        {dayTrips.length} trips
                      </span>
                    )}
                  </div>

                  <div className="mt-2 space-y-1">
                    {dayTrips.slice(0, 2).map((trip) => (
                      <div
                        key={trip._id}
                        className="truncate rounded-md bg-orange-100 px-1.5 py-1 text-[9px] font-medium text-orange-800 sm:text-xs"
                        title={trip.title}
                      >
                        {trip.title}
                      </div>
                    ))}

                    {dayTrips.length > 2 && (
                      <p className="px-1 text-[9px] font-semibold text-orange-600 sm:text-xs">
                        +{dayTrips.length - 2} more
                      </p>
                    )}

                    {inMonth && dayTrips.length === 0 && (
                      <span className="hidden text-[10px] text-slate-400 group-hover:block sm:text-xs">
                        No trips
                      </span>
                    )}
                  </div>

                  {dayTrips.length > 0 && (
                    <div className="mt-1 hidden items-center gap-1 text-[10px] font-semibold text-orange-600 sm:flex">
                      View trips
                      <ChevronRight className="h-3 w-3" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Select any date to see its scheduled trips.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-400" />
            Dates with scheduled trips
          </div>
        </div>

        {trips.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <MapPin className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-3 font-semibold text-slate-700">
              No trips have been added yet.
            </p>
          </div>
        )}
      </section>
    </main>
  );
};

export default CalendarTripsPage;
