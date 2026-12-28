// Join page: hands the invite to the app. The code is after the #, which browsers never send, and it goes
// nowhere but the app's own link.
const code = document.location.hash.slice(1);
const complete = /^CNFAM1:[A-Za-z0-9_-]{107}$/.test(code);
if (complete) document.getElementById('open').href = `cardnest://join#${code}`;
document.getElementById(complete ? 'invite' : 'missing').hidden = false;
