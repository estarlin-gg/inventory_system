import { useState } from "react";
import { Mode, Period, Range } from "../../models/analytic";
import { SelectInput, TextInput } from "../ui/FormControls";

interface AnalyticsFilterBarProps {
  period: Period;
  onPeriodChange: (period: Period) => void;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  month: number;
  year: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onRangeChange: (range?: Range) => void;
}

const periods: { value: Period; label: string }[] = [
  { value: "day", label: "Día" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mes" },
  { value: "year", label: "Año" },
];

const months = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const years = Array.from(
  { length: 10 },
  (_, i) => new Date().getFullYear() - i
);

export const AnalyticsFilterBar = ({
  period,
  onPeriodChange,
  mode,
  onModeChange,
  month,
  year,
  onMonthChange,
  onYearChange,
  onRangeChange,
}: AnalyticsFilterBarProps) => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const handleRangeChange = (type: "start" | "end", value: string) => {
    const nextStart = type === "start" ? value : startDate;
    const nextEnd = type === "end" ? value : endDate;

    if (type === "start") setStartDate(value);
    if (type === "end") setEndDate(value);

    if (nextStart && nextEnd) {
      onRangeChange({
        startDate: new Date(`${nextStart}T00:00:00`),
        endDate: new Date(`${nextEnd}T23:59:59`),
      });
    } else {
      onRangeChange(undefined);
    }
  };

  return (
    <div className="flex flex-wrap items-end gap-3">
      <SelectInput
        label="Modo"
        value={mode}
        onChange={(e) => onModeChange(e.target.value as Mode)}
        containerClassName="w-full sm:w-40"
      >
        <option value="period">Período</option>
        <option value="monthly">Por meses</option>
        <option value="yearly">Por años</option>
        <option value="range">Rango de fechas</option>
      </SelectInput>

      {mode === "period" && (
        <div>
          <span className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Período
          </span>
          <div
            role="group"
            aria-label="Período de análisis"
            className="inline-flex rounded-lg border border-gray-300 bg-gray-100 p-1 dark:border-gray-600 dark:bg-gray-700/50"
          >
            {periods.map((item) => {
              const isActive = period === item.value;

              return (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onPeriodChange(item.value)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-white text-blue-700 shadow-sm dark:bg-gray-800 dark:text-blue-300"
                      : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {mode === "monthly" && (
        <>
          <SelectInput
            label="Mes"
            value={month}
            onChange={(e) => onMonthChange(parseInt(e.target.value))}
            containerClassName="w-full sm:w-36"
          >
            {months.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </SelectInput>

          <SelectInput
            label="Año"
            value={year}
            onChange={(e) => onYearChange(parseInt(e.target.value))}
            containerClassName="w-full sm:w-28"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </SelectInput>
        </>
      )}

      {mode === "yearly" && (
        <SelectInput
          label="Año"
          value={year}
          onChange={(e) => onYearChange(parseInt(e.target.value))}
          containerClassName="w-full sm:w-32"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </SelectInput>
      )}

      {mode === "range" && (
        <>
          <TextInput
            label="Desde"
            type="date"
            value={startDate}
            onChange={(e) => handleRangeChange("start", e.target.value)}
            containerClassName="w-full sm:w-40"
          />
          <TextInput
            label="Hasta"
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => handleRangeChange("end", e.target.value)}
            containerClassName="w-full sm:w-40"
          />
        </>
      )}
    </div>
  );
};
