
import React, { useMemo, useState } from "react";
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
} from "date-fns";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useGettripsQuery } from "@/store/api/trips";

interface StartDate {
  date: string | Date;
  seats?: number | string;
}

interface Trip {
  _id: string;
  title: string;
  startDates: (StartDate | string)[];
}

const parseTripDate = (item: StartDate | string): Date | null => {
  const rawDate = typeof item === "string" ? item : item?.date;

  if (!rawDate) return null;

  if (rawDate instanceof Date) {
    return isValid(rawDate) ? rawDate : null;
  }

  // Your existing trip cards use dd-MM-yyyy.
  const parsed = parse(rawDate, "dd-MM-yyyy", new Date());

  if (isValid(parsed)) return parsed;

  // Also support ISO date strings if returned by the API.
  const isoDate = parseISO(rawDate);

  return isValid(isoDate) ? isoDate : null;
};

const TripCalendar: React.FC = () => {
  const navigate = useNavigate();
  const { data, isLoading, isError } = useGettripsQuery({});

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const trips: Trip[] = Array.isArray(data) ? data : [];

  // Build a lookup: date -> trips scheduled on that date.
  const tripsByDate = useMemo(() => {
    const result: Record<string, Trip[]> = {};

    trips.forEach((trip) => {
      trip.startDates?.forEach((item) => {
        const date = parseTripDate(item);

        if (!date) return;

        const key = format(date, "yyyy-MM-dd");

        if (!result[key]) result[key] = [];

        // Avoid adding the same trip twice to one date.
        if (!result[key].some((existing) => existing._id === trip._id)) {
          result[key].push(trip);
        }
      });
    });

    return result;
  }, [trips]);

  // Generate all calendar cells, including leading/trailing days.
  const calendarDays = eachDayOfInterval({
    start: startOfWeek(startOfMonth(currentMonth)),
    end: endOfWeek(endOfMonth(currentMonth)),
  });

  const openDateTrips = (date: Date) => {
    const dateKey = format(date, "yyyy-MM-dd");
    navigate(`/calendar-trips?date=${dateKey}`);
  };

  const openMonthTrips = () => {
    navigate(`/calendar-trips?month=${format(currentMonth, "yyyy-MM")}`);
  };

  if (isLoading) {
    return (
      <section className="py-12 text-center">
        <p className="text-gray-500">Loading trip calendar...</p>
      </section>
    );
  }

  if (isError) {
    return (
      <section className="py-12 text-center">
        <p className="text-red-500">Unable to load the trip calendar.</p>
      </section>
    );
  }

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Heading */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-3">
            <CalendarDays className="w-9 h-9 text-orange-500" />
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold text-gray-800">
            Explore Trips by Date
          </h2>

          <p className="text-gray-500 mt-3">
            Find your next adventure and discover our upcoming trips.
          </p>
        </div>

        {/* Month navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h3 className="text-xl sm:text-2xl font-semibold text-gray-800">
            {format(currentMonth, "MMMM yyyy")}
          </h3>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setCurrentMonth((month) => subMonths(month, 1));
                setSelectedDate(null);
              }}
              className="p-2 rounded-lg border hover:bg-orange-50"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <button
              onClick={openMonthTrips}
              className="px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600"
            >
              View Trip
            </button>

            <button
              onClick={() => {
                setCurrentMonth((month) => addMonths(month, 1));
                setSelectedDate(null);
              }}
              className="p-2 rounded-lg border hover:bg-orange-50"
              aria-label="Next month"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Calendar */}
        <div className="border rounded-xl overflow-visible shadow-sm">
          <div className="grid grid-cols-7 bg-orange-50 rounded-t-xl">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <div
                  key={day}
                  className="text-center py-3 text-sm font-semibold text-gray-700"
                >
                  {day}
                </div>
              )
            )}
          </div>

          <div className="grid grid-cols-7">
            {calendarDays.map((day) => {
              const dateKey = format(day, "yyyy-MM-dd");
              const dayTrips = tripsByDate[dateKey] || [];
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isSelected = selectedDate === dateKey;

              return (
                <div
                  key={dateKey}
                  className={`relative min-h-24 sm:min-h-32 border-t border-r p-1 sm:p-2 group ${
                    !isCurrentMonth ? "bg-gray-50" : "bg-white"
                  }`}
                >
                  <button
                    onClick={() =>
                      setSelectedDate(isSelected ? null : dateKey)
                    }
                    className={`w-7 h-7 flex items-center justify-center rounded-full text-sm ${
                      isSameDay(day, new Date())
                        ? "bg-orange-500 text-white"
                        : isCurrentMonth
                        ? "text-gray-800 hover:bg-orange-100"
                        : "text-gray-400"
                    }`}
                  >
                    {format(day, "d")}
                  </button>

                  {/* Trip indicators */}
                  <div className="mt-1 space-y-1">
                    {dayTrips.slice(0, 2).map((trip) => (
                      <div
                        key={trip._id}
                        className="bg-orange-100 text-orange-800 text-[10px] sm:text-xs rounded px-1 py-1 truncate"
                        title={trip.title}
                      >
                        {trip.title}
                      </div>
                    ))}

                    {dayTrips.length > 2 && (
                      <p className="text-[10px] text-orange-600">
                        +{dayTrips.length - 2} more
                      </p>
                    )}
                  </div>

                  {/* Hover popup on desktop, tap popup on mobile */}
                  <div
                    className={`z-30 ${
                      isSelected ? "block" : "hidden group-hover:block"
                    } absolute left-1/2 top-full -translate-x-1/2 w-52 bg-white border shadow-xl rounded-lg p-3`}
                  >
                    <p className="font-semibold text-sm text-gray-800 mb-2">
                      {format(day, "dd MMM yyyy")}
                    </p>

                    {dayTrips.length > 0 ? (
                      <>
                        {dayTrips.map((trip) => (
                          <p
                            key={trip._id}
                            className="text-xs text-gray-600 mb-1"
                          >
                            • {trip.title}
                          </p>
                        ))}

                        <button
                          onClick={() => openDateTrips(day)}
                          className="text-sm text-orange-600 font-semibold mt-2 hover:underline"
                        >
                          View More →
                        </button>
                      </>
                    ) : (
                      <p className="text-xs text-gray-500">
                        No trips planned for this trip.
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-gray-500 mt-4 text-center">
          Select a date to see its trip details.
        </p>
      </div>
    </section>
  );
};

export default TripCalendar;
