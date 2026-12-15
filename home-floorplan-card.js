/*
 * Home Floorplan Card for Home Assistant.
 * Copyright 2026. Apache-2.0 License; inspired by Sigenergy Flow Card by Jean-Yves Avenard.
 * Icons: Material Design Icons (CC BY 4.0) — thermometer, water-percent,
 * motion-sensor, door-closed, door-open.
 */
const mdiIcon = path => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${path}"/></svg>`;
const ICONS = {
  thermometer: mdiIcon('M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13M12 4A1 1 0 0 1 13 5V8H11V5A1 1 0 0 1 12 4Z'),
  humidity: mdiIcon('M12,3.25C12,3.25 6,10 6,14C6,17.32 8.69,20 12,20A6,6 0 0,0 18,14C18,10 12,3.25 12,3.25M14.47,9.97L15.53,11.03L9.53,17.03L8.47,15.97M9.75,10A1.25,1.25 0 0,1 11,11.25A1.25,1.25 0 0,1 9.75,12.5A1.25,1.25 0 0,1 8.5,11.25A1.25,1.25 0 0,1 9.75,10M14.25,14.5A1.25,1.25 0 0,1 15.5,15.75A1.25,1.25 0 0,1 14.25,17A1.25,1.25 0 0,1 13,15.75A1.25,1.25 0 0,1 14.25,14.5Z'),
  motion: mdiIcon('M10,0.2C9,0.2 8.2,1 8.2,2C8.2,3 9,3.8 10,3.8C11,3.8 11.8,3 11.8,2C11.8,1 11,0.2 10,0.2M15.67,1A7.33,7.33 0 0,0 23,8.33V7A6,6 0 0,1 17,1H15.67M18.33,1C18.33,3.58 20.42,5.67 23,5.67V4.33C21.16,4.33 19.67,2.84 19.67,1H18.33M21,1A2,2 0 0,0 23,3V1H21M7.92,4.03C7.75,4.03 7.58,4.06 7.42,4.11L2,5.8V11H3.8V7.33L5.91,6.67L2,22H3.8L6.67,13.89L9,17V22H10.8V15.59L8.31,11.05L9.04,8.18L10.12,10H15V8.2H11.38L9.38,4.87C9.08,4.37 8.54,4.03 7.92,4.03Z'),
  doorClosed: mdiIcon('M16,11H18V13H16V11M12,3H19C20.11,3 21,3.89 21,5V19H22V21H2V19H10V5C10,3.89 10.89,3 12,3M12,5V19H19V5H12Z'),
  doorOpen: mdiIcon('M12,3C10.89,3 10,3.89 10,5H3V19H2V21H22V19H21V5C21,3.89 20.11,3 19,3H12M12,5H19V19H12V5M5,11H7V13H5V11Z'),
};
class GroundFloorCard extends HTMLElement {
  setConfig(config) {
    if (config.rooms !== undefined && !Array.isArray(config.rooms)) throw new Error('Home Floorplan Card: rooms must be a list.');
    this.config = {
      title: 'Ground floor',
      image: '/local/basealloff.jpg',
      image_fit: 'contain',
      aspect_ratio: 2048 / 1529,
      show_callouts: true,
      rooms: [
        { name: 'Kitchen / Dining', x: 8, y: 9, width: 30, height: 80, light_entity: '', image_on: ['/local/kitchen-on.jpg', '/local/dining-on.jpg'], temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', callout_x: 33, callout_y: 41 },
        { name: 'Utility', x: 42, y: 10, width: 15, height: 24.5, light_entity: '', temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', callout_x: 49, callout_y: 28 },
        { name: 'WC', x: 39, y: 33, width: 9, height: 20, light_entity: '', temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', show_callout: false },
        { name: 'Hall / stairs', x: 41.5, y: 51, width: 15, height: 24.5, light_entity: '', image_on: '/local/hall-on.jpg', temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', callout_x: 50, callout_y: 70 },
        { name: 'Living room / Lounge', x: 57, y: 8, width: 33, height: 78, light_entity: '', image_on: '/local/livingroom-on.jpg', temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', callout_x: 72, callout_y: 48 },
      ],
      lines: [],
      ...config,
    };
    this.config.rooms.forEach((room, i) => {
      if (!room || typeof room.name !== 'string') throw new Error(`rooms[${i}].name is required`);
      for (const key of ['x', 'y', 'width', 'height']) {
        if (!Number.isFinite(Number(room[key])) || Number(room[key]) < 0 || Number(room[key]) > 100)
          throw new Error(`rooms[${i}].${key} must be a percentage from 0 to 100`);
      }
      if (Number(room.x) + Number(room.width) > 100 || Number(room.y) + Number(room.height) > 100)
        throw new Error(`rooms[${i}] extends beyond the floor-plan image`);
      for (const key of ['callout_x', 'callout_y', 'callout_anchor_x', 'callout_anchor_y']) {
        if (room[key] !== undefined && (!Number.isFinite(Number(room[key])) || Number(room[key]) < 0 || Number(room[key]) > 100))
          throw new Error(`rooms[${i}].${key} must be a percentage from 0 to 100`);
      }
      if (room.callout_background !== undefined && typeof room.callout_background !== 'boolean')
        throw new Error(`rooms[${i}].callout_background must be true or false`);
      if (room.callout_align !== undefined && !['left', 'right'].includes(room.callout_align))
        throw new Error(`rooms[${i}].callout_align must be 'left' or 'right'`);
      if (room.leader_route !== undefined && !['left-up', 'right-up', 'right-down'].includes(room.leader_route))
        throw new Error(`rooms[${i}].leader_route must be 'left-up', 'right-up' or 'right-down'`);
      for (const key of ['leader_left', 'leader_right', 'leader_up', 'leader_down']) {
        if (room[key] !== undefined && (!Number.isFinite(Number(room[key])) || Number(room[key]) < 0 || Number(room[key]) > 1000))
          throw new Error(`rooms[${i}].${key} must be from 0 to 1000 units`);
      }
    });
    if (!['contain', 'cover', 'fill'].includes(this.config.image_fit)) throw new Error('image_fit must be contain, cover or fill');
    this.render();
    if (this._hass) this.updateValues();
  }
  set hass(hass) { this._hass = hass; if (this.shadowRoot) this.updateValues(); }
  static getStubConfig() { return { type: 'custom:home-floorplan-card', image: '/local/basealloff.jpg' }; }
  getCardSize() { return 5; }
  get _planImage() { return this.shadowRoot?.querySelector('.plan'); }
  _hasCallout(room) {
    return this.config.show_callouts !== false && room.show_callout !== false && Boolean(room.temperature_entity || room.humidity_entity || room.motion_entity || room.contact_entity);
  }
  _calloutGeometry(room) {
    // Pill centre inside the room; defaults to the room centre. Legacy
    // leader_route / callout_anchor_* fields are accepted but no longer used.
    const x = Number(room.x), y = Number(room.y), width = Number(room.width), height = Number(room.height);
    const cx = room.callout_x !== undefined ? Number(room.callout_x) : Math.min(92, Math.max(8, x + width / 2));
    const cy = room.callout_y !== undefined ? Number(room.callout_y) : Math.min(94, Math.max(6, y + height / 2));
    return { cx, cy };
  }
  connectedCallback() {
    this._resizeObserver ||= new ResizeObserver(() => this._fitCallouts());
    this._resizeObserver.observe(this);
  }
  disconnectedCallback() { this._resizeObserver?.disconnect(); }
  _fitCallouts() {
    if (!this.shadowRoot) return;
    const card = this.shadowRoot.querySelector('ha-card');
    const map = this.shadowRoot.querySelector('.map');
    if (!card || !map) return;
    const compact = this.clientWidth > 0 && this.clientWidth < 600;
    this._compact = compact;
    card.classList.toggle('compact', compact);
    const callouts = [...this.shadowRoot.querySelectorAll('.callout')];
    if (!compact) {
      callouts.forEach(el => { if (el.dataset.left) { el.style.left = el.dataset.left; el.style.top = el.dataset.top; } });
      return;
    }
    void map.offsetWidth;
    const mapW = map.clientWidth, mapH = map.clientHeight;
    if (!mapW || !mapH) return;
    const placed = [];
    for (const el of callouts) {
      if (el.hidden) continue;
      el.dataset.left ||= el.style.left;
      el.dataset.top ||= el.style.top;
      const w = el.offsetWidth, h = el.offsetHeight;
      if (!w || !h) continue;
      let cx = Math.min(Math.max(parseFloat(el.dataset.left) / 100 * mapW, w / 2 + 2), Math.max(w / 2 + 2, mapW - w / 2 - 2));
      let cy = Math.min(Math.max(parseFloat(el.dataset.top) / 100 * mapH, h / 2 + 2), Math.max(h / 2 + 2, mapH - h / 2 - 2));
      el.style.left = `${cx}px`; el.style.top = `${cy}px`;
      let rect = { l: cx - w / 2, t: cy - h / 2, r: cx + w / 2, b: cy + h / 2 };
      for (const p of placed) {
        if (rect.l < p.r && rect.r > p.l && rect.t < p.b && rect.b > p.t) {
          cy = Math.min(p.b + 4 + h / 2, Math.max(h / 2 + 2, mapH - h / 2 - 2));
          el.style.top = `${cy}px`;
          rect = { l: cx - w / 2, t: cy - h / 2, r: cx + w / 2, b: cy + h / 2 };
        }
      }
      placed.push(rect);
    }
  }
  _roomImages(room) {
    if (!room.image_on) return [];
    return (Array.isArray(room.image_on) ? room.image_on : [room.image_on]).filter(Boolean);
  }
  _updatePlanImage() {
    const image = this._planImage;
    if (!image) return;
    const activeRooms = this.config.rooms
      .filter(room => room.image_on && (room.light_entity || room.entity) && this._hass?.states?.[room.light_entity || room.entity]?.state === 'on');
    const active = activeRooms.flatMap(room => this._roomImages(room));
    const key = active.join('|');
    if (key === this._activePlanKey) return;
    this._activePlanKey = key;
    const base = this.config.image;
    if (!active.length) { image.src = base; return; }
    if (active.length === 1) { image.src = active[0]; return; }
    this._compositePlan(active, base).then(src => { if (this._activePlanKey === key) image.src = src; }).catch(() => { image.src = active[0]; });
  }
  async _compositePlan(overlays, base) {
    const cacheKey = `${base}|${overlays.join('|')}`;
    if (this._planImages.has(cacheKey)) return this._planImages.get(cacheKey);
    if (typeof document === 'undefined') return overlays[overlays.length - 1];
    const loaded = await Promise.all([base, ...overlays].map((src, index) => new Promise((resolve, reject) => {
      const attempt = useCors => {
        const image = new Image();
        if (useCors) image.crossOrigin = 'anonymous';
        image.onload = () => resolve(image);
        image.onerror = () => {
          if (useCors) { attempt(false); return; }
          // A missing overlay capture (e.g. dining-on.jpg not copied to /config/www/) should
          // not blank the plan: skip that layer, composite the ones that did load, and say so.
          if (index > 0) console.warn(`Home Floorplan Card: could not load room image "${src}" — check the file exists in /config/www/.`);
          if (index === 0) reject(new Error('base plan image failed to load')); else resolve(null);
        };
        image.src = src;
      };
      attempt(true);
    })));
    const [baseImage, ...onImages] = loaded.filter((img, index) => index === 0 || img);
    const canvas = document.createElement('canvas');
    canvas.width = baseImage.naturalWidth; canvas.height = baseImage.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(baseImage, 0, 0);
    const basePixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const output = basePixels.data;
    const layers = onImages.map(img => {
      const layer = document.createElement('canvas'); layer.width = canvas.width; layer.height = canvas.height;
      const layerCtx = layer.getContext('2d', { willReadFrequently: true });
      layerCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return layerCtx.getImageData(0, 0, canvas.width, canvas.height).data;
    });
    for (let p = 0; p < output.length; p += 4) {
      let maxDelta = 0, dominant = null;
      for (const pixels of layers) {
        const dr = pixels[p] - basePixels.data[p], dg = pixels[p + 1] - basePixels.data[p + 1], db = pixels[p + 2] - basePixels.data[p + 2];
        const magnitude = Math.abs(dr) + Math.abs(dg) + Math.abs(db);
        if (magnitude > maxDelta) { maxDelta = magnitude; dominant = [dr, dg, db]; }
      }
      // The captures share the same viewpoint; use the largest local difference so independent light pools
      // compose without multiplying the global exposure change between full-frame captures.
      if (dominant) {
        output[p] = Math.max(0, Math.min(255, basePixels.data[p] + dominant[0]));
        output[p + 1] = Math.max(0, Math.min(255, basePixels.data[p + 1] + dominant[1]));
        output[p + 2] = Math.max(0, Math.min(255, basePixels.data[p + 2] + dominant[2]));
      }
    }
    ctx.putImageData(basePixels, 0, 0);
    const result = canvas.toDataURL('image/jpeg', .92);
    this._planImages.set(cacheKey, result);
    return result;
  }
  render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
    const rooms = this.config.rooms.map((room, index) => {
      const light = room.light_entity || room.entity || '';
      return `
      <button type="button" class="room" data-room="${index}" style="left:${Number(room.x)}%;top:${Number(room.y)}%;width:${Number(room.width)}%;height:${Number(room.height)}%" aria-label="${esc(room.name)}" title="${esc(room.name)}"${light ? ` data-light="${esc(light)}"` : ''}>
        <span class="room-data" data-role="data"></span>
        <span class="room-sensors" data-role="sensors"></span>
      </button>`;
    }).join('');
    const lines = this.config.lines.length ? `<svg class="overlay" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">${this.config.lines.map(line => `
       <path class="wire" d="${esc(line.path || 'M 0 0 L 1000 700')}" />
       <path class="pulse" d="${esc(line.path || 'M 0 0 L 1000 700')}" />`).join('')}
      </svg>` : '';
    const callouts = this.config.rooms.map((room, index) => {
      if (!this._hasCallout(room)) return '';
      const { cx, cy } = this._calloutGeometry(room);
      return `<div class="callout" data-callout="${index}" style="left:${cx}%;top:${cy}%" hidden></div>`;
    }).join('');
    this.shadowRoot.innerHTML = `
      <style>
        :host{display:block;color:var(--primary-text-color);font-family:var(--primary-font-family,Arial,sans-serif)}
        ha-card{overflow:hidden;border-radius:var(--ha-card-border-radius,12px)}
        .heading{padding:14px 16px 8px;font-size:18px;font-weight:600}
        .map{position:relative;width:100%;aspect-ratio:${Number(this.config.aspect_ratio)||1.55};overflow:hidden;background:var(--secondary-background-color,#20262c)}
        .plan{position:absolute;inset:0;width:100%;height:100%;object-fit:${this.config.image_fit};user-select:none;pointer-events:none}
        .overlay{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
        .wire{fill:none;stroke:var(--primary-color,#03a9f4);stroke-width:5;stroke-linecap:round;stroke-linejoin:round;opacity:.45;vector-effect:non-scaling-stroke}
        .pulse{fill:none;stroke:var(--accent-color,#80deea);stroke-width:3;stroke-linecap:round;stroke-dasharray:1 30;stroke-dashoffset:0;animation:flow 2s linear infinite;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 5px var(--accent-color,#80deea))}
        @keyframes flow{to{stroke-dashoffset:-31}}
        .room{position:absolute;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px;box-sizing:border-box;color:var(--primary-text-color);background:transparent;border:2px solid transparent;text-shadow:0 1px 4px #000,0 0 3px #000;cursor:pointer;font:inherit;pointer-events:auto}
        .room:disabled{opacity:1;cursor:default}
        .room:hover,.room:focus-visible,.room.lit{background:transparent;border-color:transparent;outline:none}
        .room-data,.room-sensors{font-size:clamp(10px,1.5vw,13px);line-height:1.25}.room-sensors{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
        .badge{padding:1px 5px;border-radius:99px;background:#263238c9;color:#fff;white-space:nowrap}.badge.active{background:#b3261e}.badge.open{background:#d98a00}
        .callout{position:absolute;z-index:3;transform:translate(-50%,-50%);display:flex;align-items:center;gap:8px;color:#f2f6f8;background:rgba(20,25,30,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.18);border-radius:999px;padding:5px 11px;line-height:1;pointer-events:none;box-shadow:0 2px 10px rgba(0,0,0,.35)}
        .callout[hidden]{display:none}
        .callout svg{width:16px;height:16px;flex:none}
        .pill-value{display:inline-flex;align-items:center;gap:3px;font-size:13px;font-weight:600;white-space:nowrap}
        .pill-value svg{color:#a9d3e0}
        .pill-icon{display:inline-flex;color:#8b98a0}
        .pill-icon.active{color:#ff9e94}
        .pill-icon.open{color:#ffb74d}
        ha-card.compact .callout{gap:6px;padding:4px 8px}
        ha-card.compact .pill-value{font-size:11px}
        ha-card.compact .callout svg{width:13px;height:13px}
        .empty{padding:12px 16px;color:var(--secondary-text-color);font-size:12px}
        @media(prefers-reduced-motion:reduce){.pulse{animation:none;stroke-dasharray:none;opacity:.6}}
      </style>
      <ha-card><div class="heading">${esc(this.config.title)}</div><div class="map"><img class="plan" src="${esc(this.config.image)}" alt="Ground floor plan">${lines}${rooms}${callouts}</div><div class="empty" id="empty" hidden>Tap a room to control its light. Add your Home Assistant entity IDs in each room's YAML.</div></ha-card>`;
    this.shadowRoot.querySelectorAll('.room').forEach(button => button.addEventListener('click', () => this.roomTap(Number(button.dataset.room))));
    this._planImages ||= new Map();
    this._preloadRoomImages();
    this.shadowRoot.querySelector('.plan').addEventListener('error', () => { this.shadowRoot.querySelector('#empty').hidden = false; this.shadowRoot.querySelector('#empty').textContent = 'Floor plan image could not be loaded. Check the image URL or /local/ path.'; });
    if (!this.config.rooms.some(room => room.light_entity || room.temperature_entity || room.humidity_entity || room.motion_entity || room.contact_entity)) this.shadowRoot.querySelector('#empty').hidden = false;
    this._fitCallouts();
  }
  _preloadRoomImages() {
    for (const src of [this.config.image, ...this.config.rooms.flatMap(room => this._roomImages(room))]) {
      if (!src || this._preloadedImages?.has(src)) continue;
      this._preloadedImages ||= new Set(); this._preloadedImages.add(src);
      const image = new Image(); image.src = src;
    }
  }
  roomTap(index) {
    const room = this.config.rooms[index];
    const entity = room.light_entity || room.entity;
    if (!entity || !this._hass?.states?.[entity] || ['unknown', 'unavailable'].includes(this._hass.states[entity].state)) return;
    const state = this._hass?.states?.[entity];
    const service = state?.state === 'on' ? 'turn_off' : 'turn_on';
    this._hass?.callService('light', service, { entity_id: entity });
  }
  updateValues() {
    const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
    this._updatePlanImage();
    this.config.rooms.forEach((room, index) => {
      const button = this.shadowRoot.querySelector(`[data-room="${index}"]`);
      if (!button) return;
      const light = room.light_entity || room.entity;
      const entityState = light ? this._hass?.states?.[light] : null;
      button.disabled = !light || !entityState || ['unknown', 'unavailable'].includes(entityState.state);
      button.classList.toggle('lit', this._hass?.states?.[light]?.state === 'on');
      const temp = this._hass?.states?.[room.temperature_entity];
      const humid = this._hass?.states?.[room.humidity_entity];
      const tempNum = parseFloat(temp?.state), humidNum = parseFloat(humid?.state);
      const tempText = room.temperature_entity
        ? (temp && !['unknown','unavailable'].includes(temp.state) && Number.isFinite(tempNum) ? `${tempNum.toFixed(1)} ${temp.attributes?.unit_of_measurement || '°'}` : '— °')
        : '';
      const humText = room.humidity_entity
        ? (humid && !['unknown','unavailable'].includes(humid.state) && Number.isFinite(humidNum) ? `${Math.round(humidNum)}${humid.attributes?.unit_of_measurement || '%'}` : '—%')
        : '';
      const bits = [tempText, humText].filter(Boolean);
      const hasCallout = this._hasCallout(room);
      const hideRoomSensors = hasCallout || room.show_callout === false;
      button.querySelector('[data-role="data"]').textContent = hideRoomSensors ? '' : bits.join(' · ');
      const sensors = [];
      const pillParts = [];
      for (const [key, label, kind] of [['motion_entity','Motion','motion'],['contact_entity','Contact','contact']]) {
        const id = room[key]; if (!id) continue;
        const state = this._hass?.states?.[id]?.state;
        const active = state === 'on' || state === 'open';
        sensors.push(`<span class="badge ${active ? kind === 'contact' ? 'open' : 'active' : ''}">${label}: ${state && !['unknown','unavailable'].includes(state) ? esc(state) : '—'}</span>`);
        const known = state && !['unknown','unavailable'].includes(state);
        if (kind === 'motion') {
          pillParts.push(`<span class="pill-icon${known && active ? ' active' : ''}" title="Motion: ${known ? esc(state) : 'unknown'}">${ICONS.motion}</span>`);
        } else {
          const isOpen = known && active;
          pillParts.push(`<span class="pill-icon${isOpen ? ' open' : ''}" title="Contact: ${!known ? 'unknown' : isOpen ? 'open' : 'closed'}">${isOpen ? ICONS.doorOpen : ICONS.doorClosed}</span>`);
        }
      }
      button.querySelector('[data-role="sensors"]').innerHTML = hideRoomSensors ? '' : sensors.join('');
      const callout = this.shadowRoot.querySelector(`[data-callout="${index}"]`);
      if (callout) {
        callout.hidden = !hasCallout;
        if (hasCallout) {
          const valueParts = [];
          if (tempText) valueParts.push(`<span class="pill-value" title="Temperature">${ICONS.thermometer}${esc(tempText)}</span>`);
          if (humText) valueParts.push(`<span class="pill-value" title="Humidity">${ICONS.humidity}${esc(humText)}</span>`);
          callout.innerHTML = valueParts.concat(pillParts).join('');
        }
      }
      button.title = [room.name, light ? `Light ${this._hass?.states?.[light]?.state || 'unknown'}` : 'No light entity linked', ...bits].filter(Boolean).join(' · ');
    });
    if (this._compact) this._fitCallouts();
  }
}
if (!customElements.get('home-floorplan-card')) customElements.define('home-floorplan-card', GroundFloorCard);

class GroundFloorCardEditor extends HTMLElement {
  setConfig(config) {
    this.config = config;
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.shadowRoot.innerHTML = `<style>:host{display:block;padding:12px}label{display:block;font-weight:600;margin:8px 0 4px}input{box-sizing:border-box;width:100%;padding:8px;border:1px solid var(--divider-color);border-radius:6px;background:var(--card-background-color);color:var(--primary-text-color)}p{font-size:12px;color:var(--secondary-text-color)}</style><label>Floor-plan image URL</label><input id="image" value="${String(config.image||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"><p>For an image uploaded to Home Assistant, use a path such as /local/ground-floor.png. Configure individual room sensors and pill positions in YAML.</p>`;
    this.shadowRoot.querySelector('#image').addEventListener('change', e => this.dispatchEvent(new CustomEvent('config-changed',{bubbles:true,composed:true,detail:{config:{...this.config,image:e.target.value}}})));
  }
}
if (!customElements.get('home-floorplan-card-editor')) customElements.define('home-floorplan-card-editor', GroundFloorCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({ type: 'home-floorplan-card', name: 'Home Floorplan Card', description: 'Interactive floor plan with room lights, climate, motion and contact sensors.' });
