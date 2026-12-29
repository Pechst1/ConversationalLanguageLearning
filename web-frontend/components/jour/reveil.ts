/**
 * Le jour · whether somebody from the house may write in the morning (app/services/jour/rappel.py). Asked once on
 * each phone, after a day that was played, and only where a letter can arrive. The phone's own question comes after
 * a yes and never before; whoever says no finds the switch in the settings.
 */
import { enablePush, pushAvailability } from '@/lib/push';
import { readOptInAnswer, rememberOptInAnswer } from '@/lib/push-opt-in';
import apiService from '@/services/api';

/** `refus`: the phone does not allow it; `panne`: it did not work this time, and can be tried again. */
export type Issue = 'ok' | 'refus' | 'panne';
export type Reveil = {
  /** The hour somebody would write at («09:00»), or null when there is nothing to ask. */
  demander: () => Promise<string | null>;
  oui: () => Promise<Issue>;
  non: () => void;
};

type Reglages = { practice_reminders?: boolean; notifications_enabled?: boolean; reminder_time?: string };

const memoire = (): Storage | null => {
  try { return window.localStorage; } catch { return null; }
};

const telephone = { enablePush, pushAvailability };

export const leReveil = ({ api = apiService, phone = telephone }: { api?: Pick<typeof apiService, 'getSettings' | 'updateSettings'>; phone?: typeof telephone } = {}): Reveil => ({
  demander: async () => {
    if (readOptInAnswer(memoire()) !== null) return null;
    const { capability, permission } = await phone.pushAvailability();
    // «granted» without an answer: it was allowed, and then the phone did not get through to us
    if (capability === 'none' || (permission !== 'prompt' && permission !== 'granted')) return null;
    const reglages = (await api.getSettings()) as Reglages;
    // switched off by hand: that is an answer too
    if (reglages.practice_reminders === false || reglages.notifications_enabled === false) return null;
    return reglages.reminder_time ?? null;
  },
  oui: async () => {
    const { capability } = await phone.pushAvailability();
    if (await phone.enablePush(capability)) {
      // nine o'clock is nine o'clock where the phone is: without that the hour just promised is another one,
      // so the yes counts only once it is kept. A zone the server does not know (422) will not be known later either.
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const kept = !timezone || await api.updateSettings({ timezone }).then(() => true, (error) => error?.response?.status === 422);
      if (!kept) return 'panne';
      rememberOptInAnswer(memoire(), 'yes');
      return 'ok';
    }
    if ((await phone.pushAvailability()).permission !== 'denied') return 'panne';
    rememberOptInAnswer(memoire(), 'later');
    return 'refus';
  },
  non: () => rememberOptInAnswer(memoire(), 'later'),
});
