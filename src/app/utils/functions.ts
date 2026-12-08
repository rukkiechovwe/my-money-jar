import { DateValue } from '../types/index';

export const lightenColor = (hex: string, percent: number): string => {
  const hexToRgb = (hex: string) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
  };

  const rgbToHex = (r: number, g: number, b: number) => {
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase()}`;
  };

  const { r, g, b } = hexToRgb(hex);

  const newR = Math.min(255, Math.round(r + (255 - r) * percent));
  const newG = Math.min(255, Math.round(g + (255 - g) * percent));
  const newB = Math.min(255, Math.round(b + (255 - b) * percent));

  return rgbToHex(newR, newG, newB);
};

// Function to generate a unique random color
export const generateUniqueColors = (count: number): string[] => {
  const colors = new Set<string>();

  while (colors.size < count) {
    const color = `#${Math.floor(Math.random() * 16777215)
      .toString(16)
      .padStart(6, '0')}`;
    colors.add(color);
  }

  return Array.from(colors);
};

export const getLastFourDigits = (accountNumber: string): string => {
  if (!accountNumber) {
    return '';
  } else {
    return accountNumber.slice(-4);
  }
};

export const formatDateRange = (date: DateValue) => {
  if (Array.isArray(date) && date[0] && date[1]) {
    const start = date[0]?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    const end = date[1]?.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    return `${start} - ${end}`;
  }
  return 'Select dates';
};

// Set default to last 7 days (including today)
export const getDefaultDateRange = () => {
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6);
  return [sevenDaysAgo, today];
};

// Format dates for API
export const formatDateForAPI = (date: Date) => {
  return date.toISOString().split('T')[0];
};

export const getDateParams = (dateRange: DateValue) => {
  if (Array.isArray(dateRange) && dateRange[0] && dateRange[1]) {
    return {
      startDate: formatDateForAPI(dateRange[0]),
      endDate: formatDateForAPI(dateRange[1]),
      hasDateRange: true,
    };
  }
  return { startDate: '', endDate: '', hasDateRange: false };
};
