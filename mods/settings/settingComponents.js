import { configRead, findByPrototype, sourceOf } from '../../framework/index.js';

const getterOf = (prototype, name) => {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, name);
    return descriptor && typeof descriptor.get === 'function' ? descriptor.get : null;
};

const findBooleanRow = () => findByPrototype((prototype) =>
    getterOf(prototype, 'enabled')
    && getterOf(prototype, 'enabledLabel')
    && getterOf(prototype, 'disabledLabel'));

const settingOf = (endpoint) => {
    const datas = endpoint
        && endpoint.setClientSettingEndpoint
        && endpoint.setClientSettingEndpoint.settingDatas;

    const data = datas && datas[0];
    if (!data || !data.clientSettingEnum || typeof data.boolValue !== 'boolean') return null;

    const key = data.clientSettingEnum.item;
    return configRead(key) === undefined ? null : { key, on: data.boolValue };
};

const state = { booleans: false, redrawName: null };

function claimBooleanRows() {
    if (state.booleans) return true;

    const component = findBooleanRow();
    if (!component) return false;

    const original = getterOf(component.prototype, 'enabled');
    if (!original) return false;

    Object.defineProperty(component.prototype, 'enabled', {
        configurable: true,
        get: function () {
            const data = this.props && this.props.data;
            const ours = data && settingOf(data.enableServiceEndpoint);

            return ours ? configRead(ours.key) === ours.on : original.call(this);
        }
    });

    state.booleans = true;
    return true;
}

const ROWS = [
    'ytlr-setting-boolean-renderer',
    'ytlr-setting-single-option-menu-renderer',
    'ytlr-setting-action-renderer',
    'ytlr-setting-app-version'
].join(',');

// The constructor matches the same shape as the redraw, and calling one without `new` throws.
const redrawsFrom = (prototype) => Object.getOwnPropertyNames(prototype).find((key) => {
    if (key === 'constructor') return false;

    const descriptor = Object.getOwnPropertyDescriptor(prototype, key);
    const method = descriptor && descriptor.value;
    if (typeof method !== 'function' || method.length !== 0) return false;

    const source = sourceOf(method);
    return source.indexOf('this.state') !== -1 && source.indexOf('Object.assign') === -1;
});

const findRedraw = (instance) => {
    const walk = (prototype) => {
        if (!prototype || prototype === Object.prototype) return null;

        return redrawsFrom(prototype) || walk(Object.getPrototypeOf(prototype));
    };

    return walk(Object.getPrototypeOf(instance));
};

function redrawSettingRows() {
    // Locating the name reads the source of every method on the prototype chain, so it is remembered.
    const redraw = (row) => {
        const instance = row.__instance;
        if (!instance) return;

        if (!state.redrawName) state.redrawName = findRedraw(instance);

        const method = state.redrawName && instance[state.redrawName];
        if (typeof method === 'function') method.call(instance);
    };

    Array.from(document.querySelectorAll(ROWS)).forEach(redraw);
}

export { claimBooleanRows, redrawSettingRows, ROWS };
