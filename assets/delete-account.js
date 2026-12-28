// Delete account page: a Google sign-in, a confirmation and one request. Nothing is kept: the sign-in
// lives in memory and ends with the page (ADR 0052).
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {
  GoogleAuthProvider,
  browserPopupRedirectResolver,
  deleteUser,
  getAdditionalUserInfo,
  inMemoryPersistence,
  initializeAuth,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import { requestDeletion } from './delete-request.js';

const $ = (id) => document.getElementById(id);
const signIn = $('sign-in');
const remove = $('delete');
const other = $('other');
const confirm = $('confirm');
const message = $('message');

const TEXT = {
  blocked: 'Your browser blocked the sign-in window. Allow pop-ups for this page, then try again.',
  failed: 'Couldn’t sign in. Check your connection and try again.',
  deleting: 'Deleting your account. Keep this page open.',
  deleted: 'Your account is deleted. Your cards are still on your phones.',
  finishing:
    'We’re deleting your account. It will be finished within a day, and there’s nothing more to do.',
  signInAgain: 'For safety, sign in again before you delete your account.',
  deleteFailed: 'Couldn’t delete your account. Try again in a moment.',
};
const DISMISSED = new Set(['auth/popup-closed-by-user', 'auth/cancelled-popup-request']);

const auth = initializeAuth(
  initializeApp({
    apiKey: document.querySelector('meta[name="firebase-key"]').content,
    authDomain: 'cardnest-54707.firebaseapp.com',
    projectId: 'cardnest-54707',
  }),
  { persistence: inMemoryPersistence, popupRedirectResolver: browserPopupRedirectResolver },
);

function say(text, error = false) {
  message.textContent = text;
  message.classList.toggle('error', error);
}

function show(user) {
  $('signed-out').hidden = user !== null;
  $('signed-in').hidden = user === null;
  if (user === null) return;
  $('signed-in-as').textContent = `Signed in as ${user.email}`;
  $('signed-in-as').focus();
}

/** Runs one action at a time; the buttons stay focusable so a screen reader keeps its place. */
let busy = false;
async function once(action) {
  if (busy) return;
  busy = true;
  for (const button of [signIn, remove, other]) button.setAttribute('aria-disabled', 'true');
  try {
    await action();
  } finally {
    busy = false;
    for (const button of [signIn, remove, other]) button.removeAttribute('aria-disabled');
  }
}

async function startSignIn() {
  say('');
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await signInWithPopup(auth, provider);
    if (getAdditionalUserInfo(result)?.isNewUser) {
      // Signing in made an empty account, so there was none to delete. Leave nothing behind.
      const { email } = result.user;
      await deleteUser(result.user);
      say(`There’s no Cardnest account for ${email}. Try another Google account.`, true);
      return;
    }
    show(result.user);
  } catch (error) {
    if (DISMISSED.has(error.code)) return;
    say(error.code === 'auth/popup-blocked' ? TEXT.blocked : TEXT.failed, true);
  }
}

async function deleteAccount() {
  say(TEXT.deleting);
  const idToken = await auth.currentUser?.getIdToken().catch(() => null);
  const result = idToken ? await requestDeletion(idToken) : 'sign-in-again';
  if (result === 'failed') {
    say(TEXT.deleteFailed, true);
    return;
  }
  await signOut(auth);
  if (result === 'sign-in-again') {
    show(null);
    say(TEXT.signInAgain, true);
    return;
  }
  $('signed-in').hidden = true;
  say(TEXT[result]);
}

signIn.addEventListener('click', () => once(startSignIn));
other.addEventListener('click', () =>
  once(async () => {
    say('');
    await signOut(auth);
    show(null);
    signIn.focus();
  }),
);
remove.addEventListener('click', () => {
  if (!busy) confirm.showModal();
});
confirm.addEventListener('close', () => {
  const chosen = confirm.returnValue;
  confirm.returnValue = '';
  if (chosen === 'delete') void once(deleteAccount);
});
$('account').hidden = false;
