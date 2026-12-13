import { useState } from "react";
import { Mode, Period } from "../../models/analytic";
import { SelectInput, TextInput } from "../ui/FormControls";

interface AnalyticsSelectProps {
  period: Period;
  onPeriodChange: (period: Period) => void;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  month?: number;
  year?: number;
  onMonthChange?: (month: number) => void;
  onYearChange?: (year: number) => void;
  onRangeChange?: (range: { startDate: Date; endDate: Date }) => void;
}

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

export const AnalyticsSelect = ({
  period,
  onPeriodChange,
  mode,
  onModeChange,
  month,
  year,
  onMonthChange,
  onYearChange,
  onRangeChange,
}: AnalyticsSelectProps) => {
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  const handleRangeChange = (type: "start" | "end", value: string) => {
    const nextStart = type === "start" ? value : startDate;
    const nextEnd = type === "end" ? value : endDate;

    if (type === "start") setStartDate(value);
    if (type === "end") setEndDate(value);

    if (nextStart && nextEnd) {
      onRangeChange?.({
        startDate: new Date(`${nextStart}T00:00:00`),
        endDate: new Date(`${nextEnd}T23:59:59`),
      });
    }
  };

  const currentYear = year ?? new Date().getFullYear();

  return (
    <div className="flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
      <SelectInput
        label="Modo"
        value={mode}
        onChange={(e) => onModeChange(e.target.value as Mode)}
        containerClassName="w-full sm:w-52"
      >
        <option value="period">Por período</option>
        <option value="monthly">Por meses</option>
        <option value="yearly">Por años</option>
        <option value="range">Por rango de fechas</option>
      </SelectInput>

      {mode === "period" && (
        <SelectInput
          label="Período"
          value={period}
          onChange={(e) => onPeriodChange(e.target.value as Period)}
          containerClassName="w-full sm:w-52"
        >
          <option value="day">Ventas del día</option>
          <option value="week">Ventas de la semana</option>
          <option value="month">Ventas del mes</option>
          <option value="year">Ventas del año</option>
        </SelectInput>
      )}

      {mode === "monthly" && (
        <>
          <SelectInput
            label="Mes"
            value={month ?? new Date().getMonth()}
            onChange={(e) => onMonthChange?.(parseInt(e.target.value))}
            containerClassName="w-full sm:w-44"
          >
            {months.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </SelectInput>

          <SelectInput
            label="Año"
            value={currentYear}
            onChange={(e) => onYearChange?.(parseInt(e.target.value))}
            containerClassName="w-full sm:w-32"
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
          value={currentYear}
          onChange={(e) => onYearChange?.(parseInt(e.target.value))}
          containerClassName="w-full sm:w-36"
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
            containerClassName="w-full sm:w-44"
          />
          <TextInput
            label="Hasta"
            type="date"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => handleRangeChange("end", e.target.value)}
            containerClassName="w-full sm:w-44"
          />
        </>
      )}
    </div>
  );
};
