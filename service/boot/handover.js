import { target } from './config.js';
import { TIMING } from './timing.js';
import { held } from './state.js';
import { say } from './screen.js';
import { flush } from './outbox.js';

const isLoopback = (url) => {
    const host = String(url || '').replace(/^https?:\/\//i, '').split(/[/:?#]/, 1)[0].toLowerCase();
    return host === 'localhost' || host === '::1' || /^127(?:\.\d{1,3}){3}$/.test(host);
};

const to = () => (held.serving ? `${held.serving}/tv` : target);

// The query carries Cobalt's device sign-in.
const go = () => window.location.replace(`${to()}${window.location.search}${window.location.hash}`);

export const handOver = () => {
    if (held.serving && !isLoopback(held.serving) && window.location.search) {
        held.handed = true;
        say('account', 'sign-in paused: this connection uses an insecure LAN fallback; reconnect to the local service', 'bad');
        flush();
        return;
    }

    held.handed = true;

    say('tube', 'youtube answers through the service', 'ok');
    say('tube', `handing over to ${to()}`, 'ok');
    flush();

    setTimeout(go, TIMING.linger);
};
