'use strict';

const URL = require('url');

const hostName = (value) => {
    try { return String(URL.parse(`http://${String(value || '')}`).hostname || '').toLowerCase(); }
    catch (e) { return ''; }
};

const isLoopbackHost = (value) => {
    const host = hostName(value);
    return host === 'localhost' || host === '::1' || /^127(?:\.\d{1,3}){3}$/.test(host);
};

const insecureLanRequest = (req) => !(req.socket && req.socket.encrypted)
    && !isLoopbackHost(req.headers && req.headers.host);

const pathnameOf = (url) => {
    try { return URL.parse(url).pathname || '/'; } catch (e) { return '/'; }
};

const isGoogleAuthRoute = (route, req) => {
    const host = String(route.host || '').toLowerCase().replace(/:\d+$/, '');
    const pathname = pathnameOf(route.url);

    const accountHost = host === 'accounts.google.com'
        || host === 'accounts.youtube.com'
        || host.endsWith('.accounts.google.com');
    const authPath = /(?:^|\/)(?:signin|sign-in|login|oauth(?:2)?|servicelogin|accountchooser|addsession|challenge|identifier|password)(?:\/|$)/i;
    const googleAuthPath = (/(?:^|\.)google\.com$/.test(host)
        || /(?:^|\.)youtube\.com$/.test(host)) && authPath.test(pathname);

    // Cobalt carries device authentication in the handover query. Allow only the known display flag.
    const raw = String(req.url || '');
    const query = raw.indexOf('?') === -1 ? '' : raw.slice(raw.indexOf('?') + 1).split('#')[0];
    const handoverAuth = host === 'www.youtube.com' && req.path === '/tv' && query
        && query.split('&').some((part) => (part.split('=')[0] || '') !== 'env_hideWatermark');
    const accountCookie = /(?:^|;\s*)(?:__LocalSecure-(?:1|3)PSID(?:TS|CC)?|SID|HSID|SSID|APISID|SAPISID|LSID|OSID)=/i
        .test(String(req.headers && req.headers.cookie || ''));
    const authorization = /^Bearer\s/i.test(String(req.headers && req.headers.authorization || ''));

    return accountHost || googleAuthPath || !!handoverAuth || (route.forGoogle && (accountCookie || authorization));
};

module.exports = { isLoopbackHost, insecureLanRequest, isGoogleAuthRoute };
