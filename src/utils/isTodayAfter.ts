const isTodayAfter = (now: Date, dropAfter: string): boolean => {
  const [ hours = 0, minutes = 0, seconds = 0 ] = dropAfter.split(':').map(Number);

  const nowInSeconds = (now.getHours() * 3_600) + (now.getMinutes() * 60) + now.getSeconds();
  const dropAfterInSeconds = (hours * 3_600) + (minutes * 60) + seconds;

  return nowInSeconds >= dropAfterInSeconds;
};

export {
  isTodayAfter
};
