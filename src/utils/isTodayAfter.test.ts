/* eslint-disable @typescript-eslint/naming-convention */
import { isTodayAfter } from './isTodayAfter';

describe('isTodayAfter', (): void => {
  test('11:10:00 is after 11:00:00', async () => {
    const date = new Date(`1970-01-01T11:10:00.000`);

    const result = isTodayAfter(date, '11:00:00');

    expect(result).toEqual(true);
  });

  test('11:10:00 is before 11:10:01', async () => {
    const date = new Date(`1970-01-01T11:10:00.000`);

    const result = isTodayAfter(date, '11:10:01');

    expect(result).toEqual(false);
  });

  test('10:15:45 is before 10:30:00', async () => {
    const date = new Date(`1970-01-01T10:15:45.000`);

    expect(isTodayAfter(date, '10:30:00')).toEqual(false);
  });

  test('10:30:00 is not before 10:30:00', async () => {
    const date = new Date(`1970-01-01T10:30:00.000`);

    expect(isTodayAfter(date, '10:30:00')).toEqual(true);
  });

  test('10:29:59 is before 10:30:00', async () => {
    const date = new Date(`1970-01-01T10:29:59.000`);

    expect(isTodayAfter(date, '10:30:00')).toEqual(false);
  });

  test('accepts a time without seconds', async () => {
    expect(isTodayAfter(new Date(`1970-01-01T09:59:00.000`), '10:00')).toEqual(false);
    expect(isTodayAfter(new Date(`1970-01-01T10:00:00.000`), '10:00')).toEqual(true);
  });
});
