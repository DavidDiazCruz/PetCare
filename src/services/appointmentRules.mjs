export const appointmentSlots = Array.from({ length: 20 }, (_, index) => {
  const hour = String(8 + Math.floor(index / 2)).padStart(2, '0');
  return hour + (index % 2 ? ':30' : ':00');
});

/** @param {unknown} date
 *  @param {unknown} time */
export function isBookableSlot(date, time) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      typeof time !== 'string' || !appointmentSlots.includes(time)) {
    return false;
  }
  // Todos los catálogos y horarios del prototipo usan la hora de Colombia.
  const instant = new Date(date + 'T' + time + ':00-05:00');
  return !Number.isNaN(instant.getTime()) && instant.toISOString().slice(0, 10) === date &&
    instant.getUTCDay() !== 0 && instant > new Date();
}
