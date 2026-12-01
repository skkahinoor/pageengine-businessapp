// The only times the app opens the PageEngine website: paying for a plan or credits
import * as Linking from 'expo-linking';

import { api, SITE_URL } from './api';

/** Opens the page already logged in. If that is not possible, the website asks for the password. */
export async function openPayment(path: '/billing' | '/credits') {
  let url = `${SITE_URL}${path}`;
  try {
    // A one-time code that works for a minute; the app's own token is never put in a link
    const { code } = await api<{ code: string }>('/auth/web-handoff', { method: 'POST' });
    url = `${SITE_URL}/app-login#code=${code}&to=${path}`;
  } catch {
    // open the page without it
  }
  await Linking.openURL(url);
}
