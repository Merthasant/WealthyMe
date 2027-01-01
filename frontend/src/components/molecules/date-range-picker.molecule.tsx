import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  formatDateRange,
  getDatePresets,
  toDateInput,
} from "@/lib/utils/date-input.utils";
import { addYears, parseISO, subMonths } from "date-fns";
import { CalendarDays } from "lucide-react";
import { useState } from "react";

interface DateRangePickerProps {
  id: string;
  // berbentuk "2026-12-31"
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
}

// pilih rentang tanggal dari pilihan cepat, atau klik 2 tanggal di kalender
export default function DateRangePicker({
  id,
  from,
  to,
  onChange,
}: DateRangePickerProps) {
  const isMobile = useIsMobile();
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // tanggal yang pertama di klik, menunggu tanggal kedua
  const [firstDate, setFirstDate] = useState<Date | null>(null);

  // pilihan yang belum selesai dibuang setiap popup dibuka atau ditutup
  const handleOpenChange = (open: boolean) => {
    setFirstDate(null);
    setIsOpen(open);
  };

  const handleSelect = (newFrom: string, newTo: string) => {
    onChange(newFrom, newTo);
    handleOpenChange(false);
  };

  const handleDayClick = (date: Date) => {
    if (!firstDate) return setFirstDate(date);

    // tanggal kedua boleh lebih awal dari yang pertama
    const [start, end] =
      firstDate <= date ? [firstDate, date] : [date, firstDate];
    handleSelect(toDateInput(start), toDateInput(end));
  };

  const selected = firstDate
    ? { from: firstDate, to: firstDate }
    : { from: parseISO(from), to: parseISO(to) };

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant={"outline"}
          className="w-full justify-start font-normal sm:w-auto"
        >
          <CalendarDays className="text-muted-foreground" />
          {formatDateRange(from, to)}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-auto sm:flex-row">
        <div className="grid grid-cols-2 gap-1 sm:flex sm:flex-col">
          {getDatePresets().map((preset) => {
            const isActive = preset.from === from && preset.to === to;

            return (
              <Button
                key={preset.label}
                type="button"
                variant={isActive ? "secondary" : "ghost"}
                aria-pressed={isActive}
                className="justify-start"
                onClick={() => handleSelect(preset.from, preset.to)}
              >
                {preset.label}
              </Button>
            );
          })}
        </div>

        <div>
          <Calendar
            mode="range"
            captionLayout="dropdown"
            numberOfMonths={isMobile ? 1 : 2}
            // supaya tanggal yang sama tidak tampil di dua bulan
            showOutsideDays={false}
            // di desktop tampil 2 bulan, bulan tanggal akhir ada di kanan
            defaultMonth={
              isMobile ? parseISO(to) : subMonths(parseISO(to), 1)
            }
            startMonth={new Date(2000, 0)}
            endMonth={addYears(new Date(), 1)}
            selected={selected}
            onSelect={(_, date) => handleDayClick(date)}
            // di mobile tanggalnya lebih besar, supaya mudah disentuh
            className="p-1 [--cell-size:--spacing(10)] md:[--cell-size:--spacing(6)]"
          />
          <p className="pt-2 text-center text-muted-foreground">
            {firstDate ? "Now pick the end date" : "Pick the start date"}
          </p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
