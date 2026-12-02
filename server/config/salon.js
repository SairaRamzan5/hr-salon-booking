const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

const toHHMM = (mins) => {
  const h = String(Math.floor(mins / 60)).padStart(2, '0');
  const m = String(mins % 60).padStart(2, '0');
  return `${h}:${m}`;
};

module.exports = {
  toMinutes,
  toHHMM,
  get open() {
    return toMinutes(process.env.OPEN_TIME || '10:00');
  },
  get close() {
    return toMinutes(process.env.CLOSE_TIME || '20:00');
  },
  get slot() {
    return Number(process.env.SLOT_MINUTES || 30);
  },
  get staff() {
    return Number(process.env.STAFF_COUNT || 2);
  },
};
