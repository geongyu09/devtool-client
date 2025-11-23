export const getStatusColor = (status?: number, error?: string): string => {
  if (error) return "#d32f2f";
  if (!status) return "#666666";
  if (status >= 200 && status < 300) return "#2e7d32";
  if (status >= 300 && status < 400) return "#f57c00";
  if (status >= 400) return "#d32f2f";
  return "#666666";
};
