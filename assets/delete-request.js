// The one request of the Delete account page, apart from the page so it can be tested by itself.
const URL = 'https://australia-southeast1-cardnest-54707.cloudfunctions.net/deleteAccount';

/**
 * Asks the server to delete the account the token names.
 * @returns {Promise<'deleted' | 'finishing' | 'sign-in-again' | 'failed'>}
 */
export async function requestDeletion(idToken, send = fetch) {
  try {
    const response = await send(URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (response.status === 200) return 'deleted';
    if (response.status === 202) return 'finishing';
    // The server wants a sign-in from the last 5 minutes.
    return response.status === 401 ? 'sign-in-again' : 'failed';
  } catch {
    return 'failed';
  }
}
