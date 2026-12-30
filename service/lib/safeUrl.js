'use strict';

const URL = require('url');

// URLs can carry session material in the query or fragment. Logs only need the destination path.
const safeUrl = (value) => {
    const raw = String(value || '');

    try {
        const parsed = URL.parse(raw);
        const pathname = parsed.pathname || (parsed.host ? '/' : '');
        if (parsed.protocol && parsed.host) return `${parsed.protocol}//${parsed.host}${pathname}`;
        if (pathname) return pathname;
    } catch (e) { }

    return raw.split(/[?#]/, 1)[0];
};

const safeText = (value) => String(value)
    .replace(/https?:\/\/[^\s"'<>]+/gi, safeUrl)
    .replace(/(^|[\s(])(\/[^\s?#"'<>]*)(?:[?#][^\s"'<>]*)/g, '$1$2');

module.exports = { safeUrl, safeText };
