import { DateValue } from "@/types/index";

export const generateUniqueColors = (count: number): string[] => {
  const colors = new Set<string>();

  while (colors.size < count) {
    const color = `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, "0")}`;
    colors.add(color);
  }

  return Array.from(colors);
};

export const formatDateRange = (date: DateValue) => {
  if (Array.isArray(date) && date[0] && date[1]) {
    const start = date[0]?.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    const end = date[1]?.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    return `${start} - ${end}`;
  }
  return "Select dates";
};

export const formatDateForAPI = (date: Date) => {
  return date.toISOString().split("T")[0];
};

export const getDateParams = (dateRange: DateValue) => {
  if (Array.isArray(dateRange) && dateRange[0] && dateRange[1]) {
    return {
      startDate: formatDateForAPI(dateRange[0]),
      endDate: formatDateForAPI(dateRange[1]),
      hasDateRange: true,
    };
  }
  return { startDate: "", endDate: "", hasDateRange: false };
};
