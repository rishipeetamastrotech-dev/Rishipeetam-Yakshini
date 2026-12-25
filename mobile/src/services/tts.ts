import { NativeModules } from 'react-native';

/** The phone's own text-to-speech voice. It is not a traditional or verified recitation. */
export function speak(text: string, lang: 'te' | 'hi', rate: number, times: number): Promise<boolean> {
  const tts = NativeModules.DeviceTts;
  return tts ? tts.speak(text, lang, rate, times) : Promise.resolve(false);
}
export function stopSpeaking() {
  NativeModules.DeviceTts?.stop();
}
