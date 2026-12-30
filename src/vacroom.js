// Clean this room: Home Assistant's own action (vacuum.clean_area) for the robot vacuums that can clean by area. Pure, unit-tested.
const CLEAN_AREA = 16384; // VacuumEntityFeature.CLEAN_AREA
// the vacuums that can clean a room: those of its floor (a robot can't climb the stairs), and those whose floor isn't known.
// levelOf: an area → its floor in the house, or null
export function roomVacuums(states, ents, devices, room, levelOf) {
  if (!room?.area || room.outdoor || room.stairs) return [];
  return Object.keys(states).filter(id => {
    if (!id.startsWith('vacuum.')) return false;
    const st = states[id], e = ents?.[id]; if (e && (e.hidden || e.hidden_by)) return false;
    if (st.state === 'unavailable' || !((Number(st.attributes?.supported_features) || 0) & CLEAN_AREA)) return false;
    const l = levelOf(e?.area_id || devices?.[e?.device_id]?.area_id || null);
    return l == null || l === (room.level ?? 0);
  });
}
