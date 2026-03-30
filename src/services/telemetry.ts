import { createTelemetryDeck } from '@typedigital/telemetrydeck-react';

export const td = createTelemetryDeck({
  appID: 'D341C791-F6E0-4FCD-9774-8E49228AAAD8',
  clientUser: 'anonymous',
});

export function signalAppOpened() {
  td.signal('App.opened');
}

export function signalMissionStarted(durationSeconds: number) {
  td.signal('Mission.started', {
    durationMinutes: String(Math.round(durationSeconds / 60)),
  });
}

export function signalMissionFailed(reason: 'exit' | 'timeout') {
  td.signal('Mission.failed', { reason });
}

export function signalAdWatched() {
  td.signal('Ad.watched');
}
