import * as Keychain from 'react-native-keychain';

const service = 'com.rishipeetam.yakshini.notes-pin';

export async function getPin(): Promise<string | null> {
  const c = await Keychain.getGenericPassword({ service });
  return c ? c.password : null;
}
export async function setPin(pin: string) {
  await Keychain.setGenericPassword('notes', pin, { service });
}
export async function clearPin() {
  await Keychain.resetGenericPassword({ service });
}
