/**
 * Le jour · one take of the microphone: it opens on a tap, stops by itself when the sentence is over,
 * and is let go at once. The recording goes to whoever turns it into text and is kept nowhere.
 */
import { createAudioMediaRecorder, recordedAudioBlob } from '@/lib/audio-recording';

import { Silence } from './oral';
import { audioContext } from './sounds';
import { hush } from './voice';

/** `refus`: the person or the phone said no; `sans`: there is none; `rien`: nobody spoke. */
export type Panne = 'refus' | 'sans' | 'rien';
export class ErreurMicro extends Error {
  constructor(readonly panne: Panne) { super(panne); }
}

export const canListen = (): boolean =>
  typeof window !== 'undefined' && typeof navigator !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia) && typeof MediaRecorder !== 'undefined';

export class Prise {
  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private cap: ReturnType<typeof setTimeout> | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private gone = false;
  private quiet = false;

  constructor(private readonly max = 20000) {}

  /** Resolves with the recording once it is over. `onOpen`: it is listening now; `onLevel`: how loud, 0–1. */
  async record(onOpen: () => void, onLevel: (level: number) => void): Promise<Blob> {
    hush();
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (error) {
      throw new ErreurMicro(['NotAllowedError', 'SecurityError', 'PermissionDeniedError'].includes((error as Error)?.name) ? 'refus' : 'sans');
    }
    if (this.gone) { this.release(); throw new ErreurMicro('rien'); }
    try {
      const recorder = createAudioMediaRecorder(this.stream);
      this.recorder = recorder;
      const chunks: Blob[] = [];
      const whole = new Promise<Blob>((done, fail) => {
        recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        recorder.onerror = () => fail(new ErreurMicro('sans'));
        recorder.onstop = () => done(recordedAudioBlob(chunks, recorder));
      });
      recorder.start();
      this.cap = setTimeout(this.stop, this.max);
      this.listen(onLevel);
      onOpen();
      const blob = await whole;
      if (this.gone || this.quiet || !blob.size) throw new ErreurMicro('rien');
      return blob;
    } catch (error) {
      throw error instanceof ErreurMicro ? error : new ErreurMicro('sans');
    } finally {
      this.release();
    }
  }

  /** The sentence is over: what was said counts. */
  stop = () => {
    if (this.recorder?.state === 'recording') this.recorder.stop();
  };

  /** Never mind: nothing is sent. */
  drop = () => {
    this.gone = true;
    this.stop();
  };

  private listen(onLevel: (level: number) => void) {
    const ctx = audioContext();
    // without it the take still works: it ends with a tap
    if (!ctx || !this.stream) return;
    const ear = new Silence();
    const meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    this.source = ctx.createMediaStreamSource(this.stream);
    this.source.connect(meter);
    const wave = new Uint8Array(meter.fftSize);
    this.timer = setInterval(() => {
      if (ctx.state !== 'running') return;
      meter.getByteTimeDomainData(wave);
      const level = Math.sqrt(wave.reduce((n, x) => n + ((x - 128) / 128) ** 2, 0) / wave.length);
      onLevel(Math.min(1, level * 5));
      const now = ear.hear(level, performance.now());
      if (now === 'rien') this.quiet = true;
      if (now !== 'on') this.stop();
    }, 60);
  }

  private release() {
    if (this.timer) clearInterval(this.timer);
    if (this.cap) clearTimeout(this.cap);
    this.source?.disconnect();
    // the phone's light goes out
    this.stream?.getTracks().forEach((track) => track.stop());
    this.stream = null;
  }
}
