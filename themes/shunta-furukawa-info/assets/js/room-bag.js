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
      (!slot.rooms?.independent &&
        item.legacy &&
        slot.items.includes(item.legacy))),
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
            ? normalizeSave({
                ...blankSave(),
                updated: 0,
                items: old,
                visited: old,
              })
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
          ...(saves[active].rooms && { rooms: saves[active].rooms }),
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
    file(i) {
      const slot = saves[i];
      if (!slot || (slot.rooms?.played === 0 && !slot.souvenirs.length))
        return null;
      const played = slot.rooms?.played ?? raw?.slots[i]?.updated;
      return {
        played: Number.isFinite(played) ? played : null,
        room: slot.rooms?.room || 'lobby',
        count: this.count(i),
        version: JSON.stringify(raw?.slots[i]),
      };
    },
    play(room, existingOnly = false) {
      const index = active;
      const version = existingOnly && this.file(index)?.version;
      refresh();
      if (
        index !== active ||
        (existingOnly && (!version || version !== this.file(active)?.version))
      )
        return;
      const slot = (saves[active] ??= {
        ...blankSave(),
        color: initialColor(),
      });
      slot.rooms = { ...slot.rooms, room, played: Date.now() };
      if (persistent) {
        raw.slots[active] = {
          ...(raw.slots[active] ?? slot),
          rooms: slot.rooms,
        };
        write();
      }
    },
    reset(i, version) {
      refresh();
      if (
        !persistent ||
        !slots.includes(i) ||
        !version ||
        this.file(i)?.version !== version
      )
        return false;
      // Keep the original harbor game intact. Its old exhibits must no longer
      // grant the memories that the player just chose to clear.
      const rooms = { independent: true, played: 0 };
      const previous = raw.slots[i];
      raw.slots[i] = { ...previous, rooms, souvenirs: [] };
      write();
      if (!persistent) {
        raw.slots[i] = previous;
        return false;
      }
      saves[i] = normalizeSave(raw.slots[i]);
      return true;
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
      if (slot.rooms) slot.rooms.played = slot.updated;
      write(true);
      return true;
    },
  };
}
