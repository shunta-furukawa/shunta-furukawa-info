import { blankSave, normalizeSave } from './explorer-save.js';
import { souvenirs } from './room-items.js';
import { initialColor } from './avatar-theme.js';

const key = 'shunta-save-slots-v1';
const slots = [0, 1, 2];
const catalog = new Map(souvenirs.map((item) => [item.id, item]));
function owns(slot, item) {
  return Boolean(
    slot &&
    item &&
    (slot.souvenirs.includes(item.id) ||
      (item.legacy && slot.items.includes(item.legacy))),
  );
}

// Share the harbor's save slots, but never award harbor currency or purchases.
export function createBag(storage) {
  let active = 0,
    saves = [null, null, null],
    persistent = true;
  let raw;
  function refresh() {
    if (!persistent) return;
    try {
      const saved = JSON.parse(storage().getItem(key));
      if (!saved) {
        const old = JSON.parse(
          storage().getItem('shunta-harbor-items-v1') || '[]',
        );
        saves = [
          Array.isArray(old) && old.length
            ? normalizeSave({ ...blankSave(), items: old, visited: old })
            : null,
          null,
          null,
        ];
        raw = { slots: [...saves] };
        active = 0;
        return;
      }
      if (!slots.includes(saved.active) || !Array.isArray(saved.slots))
        throw Error('Invalid slots');
      const normalized = slots.map((i) =>
        saved.slots[i] == null ? null : normalizeSave(saved.slots[i]),
      );
      raw = saved;
      active = saved.active;
      saves = normalized;
    } catch {
      // Inaccessible or corrupt data must not be overwritten.
      persistent = false;
    }
  }
  function write(updateSlot = false) {
    if (!persistent) return;
    try {
      // Preserve other slots byte for byte, including unrecognized fields.
      if (updateSlot) {
        const before = raw.slots[active] ?? saves[active];
        raw.slots[active] = {
          ...before,
          souvenirs: saves[active].souvenirs,
          updated: saves[active].updated,
        };
      }
      storage().setItem(key, JSON.stringify({ ...raw, active }));
    } catch {
      persistent = false;
    }
  }
  refresh();
  return {
    refresh,
    get persistent() {
      return persistent;
    },
    get active() {
      return active;
    },
    get color() {
      return saves[active]?.color ?? initialColor();
    },
    count(i = active) {
      return souvenirs.filter((item) => owns(saves[i], item)).length;
    },
    has(id) {
      return owns(saves[active], catalog.get(id));
    },
    select(i) {
      if (!slots.includes(i)) return;
      refresh();
      active = i;
      write();
    },
    collect(id, color) {
      refresh();
      if (!catalog.has(id) || owns(saves[active], catalog.get(id)))
        return false;
      const slot = (saves[active] ??= { ...blankSave(), color });
      slot.souvenirs.push(id);
      slot.updated = Date.now();
      write(true);
      return true;
    },
  };
}
