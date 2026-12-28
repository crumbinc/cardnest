// Card page: hands a sent card's link to the app. The code is after the #, which browsers never send, and it
// goes nowhere but the app's own link.
const code = document.location.hash.slice(1);
const complete = /^CNCARD1:[A-Za-z0-9_-]{64}$/.test(code);
if (complete) document.getElementById('open').href = `cardnest://card#${code}`;
document.getElementById(complete ? 'card' : 'missing').hidden = false;
