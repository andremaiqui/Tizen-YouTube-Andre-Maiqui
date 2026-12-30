import { configChangeEmitter, onResponse, VERSION } from '../../framework/index.js';
import { GROUPS } from './settingsModel.js';
import { categoryFor } from './settingRows.js';
import { ADDED, putMoved, takeMoved } from './adoptedRows.js';
import { category, categoryOf, indexOfCategory, runs } from './settingsResponse.js';
import { claimDrawnRows } from './claimDrawn.js';
import { redrawSettingRows } from './settingComponents.js';

// Our categories go in before YouTube's rows are taken out, so there is somewhere for them to land.

const BEFORE = 'SETTING_CAT_TVHTML5_LINK_PHONE';

const ABOUT = 'SETTING_CAT_TVHTML5_ABOUT';

const insertAt = (items, index, added) => items.splice.apply(items, [index, 0].concat(added));

const PATCH_ITEM_ID = 'TUBE_PATCH_VERSION';

const patchRow = () => ({
    settingActionRenderer: {
        title: runs('Patch'),
        summary: runs(`version ${VERSION} Andre Maiqui`),
        trackingParams: 'null',
        itemId: PATCH_ITEM_ID
    }
});

const addPatchRow = (items) => {
    const about = items.map(categoryOf).find((found) => found && found.categoryId === ABOUT);
    if (!about) {
        items.push(category(ABOUT, 'About', [patchRow()]));
        return;
    }

    const rows = Array.isArray(about.items) ? about.items : (about.items = []);
    if (!rows.some((row) => {
        const renderer = row && row.settingActionRenderer;
        return renderer && renderer.itemId === PATCH_ITEM_ID;
    })) rows.push(patchRow());
};

// The settings response arrives more than once per session, and patching twice would double every row.
const alreadyPatched = (items) => items.some((item) => {
    const found = categoryOf(item);
    return found && GROUPS.some((group) => group.id === found.categoryId);
});

function PatchSettings(response) {
    if (!Array.isArray(response.items)) return;

    const items = response.items;
    if (!items.some(categoryOf)) return;
    if (alreadyPatched(items)) return;

    claimDrawnRows();

    insertAt(items, indexOfCategory(items, BEFORE), GROUPS.map(categoryFor));
    addPatchRow(items);

    const taken = takeMoved(items);

    const added = ADDED
        .filter((entry) => taken[entry.id] && taken[entry.id].length)
        .map((entry) => category(entry.id, entry.title, []));

    insertAt(items, indexOfCategory(items, ABOUT), added);

    putMoved(items, taken);
}

onResponse('settings', ['items'], PatchSettings);

const start = () => {
    configChangeEmitter.addEventListener('configChange', () => redrawSettingRows());
};

export { PatchSettings, start };
