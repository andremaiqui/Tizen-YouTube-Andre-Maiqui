import { configRead } from '../../framework/index.js';
import { chosenLabel, chosenSummary } from './settingsModel.js';
import { optionsCommand, storeCommand } from './settingsOptions.js';
import { category, runs } from './settingsResponse.js';

const picture = (url) => ({ thumbnails: [{ url }] });

const idFor = (item) => `TUBE_${item.key || item.id}`;

const summaryFor = (item) => item.note ? `${item.summary} — ${item.note}` : item.summary;

const switchRow = (item) => ({
    settingBooleanRenderer: {
        title: runs(item.title),
        summary: runs(summaryFor(item)),
        enabled: configRead(item.key) === item.on,
        enableServiceEndpoint: storeCommand(item.key, item.on),
        disableServiceEndpoint: storeCommand(item.key, !item.on),
        trackingParams: 'null',
        itemId: idFor(item),
        thumbnail: picture(item.image)
    }
});

const openerRow = (item, path, label) => {
    const row = {
        title: runs(item.title),
        summary: runs(summaryFor(item)),
        serviceEndpoint: optionsCommand(path),
        trackingParams: 'null',
        itemId: idFor(item),
        thumbnail: picture(item.image),
        get actionLabel() { return runs(label()); }
    };

    return { settingActionRenderer: row };
};

const rowFor = (item, path) =>
    item.kind === 'switch' ? switchRow(item)
        : item.kind === 'choice'
            ? openerRow(item, path, () => `${item.prefix}: ${chosenLabel(item)}`)
            : openerRow(item, path, () => chosenSummary(item));

const categoryFor = (group, groupIndex) => category(
    group.id,
    group.title,
    group.items.map((item, index) => rowFor(item, [groupIndex, index]))
);

export { categoryFor };
