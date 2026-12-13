/*
 * Home Floorplan Card for Home Assistant.
 * Copyright 2026. Apache-2.0 License; inspired by Sigenergy Flow Card by Jean-Yves Avenard.
 */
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
        { name: 'Kitchen / Dining', x: 8, y: 9, width: 30, height: 80, light_entity: '', image_on: ['/local/kitchen-on.jpg', '/local/dining-on.jpg'], temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', leader_route: 'left-up', leader_left: 70, leader_up: 130, callout_background: false, callout_align: 'right', callout_x: 9.5, callout_y: 4.6, callout_anchor_x: 26, callout_anchor_y: 20 },
        { name: 'Utility', x: 42, y: 10, width: 15, height: 24.5, light_entity: '', temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', leader_route: 'right-up', leader_right: 0, leader_up: 92, callout_background: false, callout_align: 'left', callout_x: 55.5, callout_y: 6, callout_anchor_x: 50, callout_anchor_y: 17 },
        { name: 'WC', x: 39, y: 33, width: 9, height: 20, light_entity: '', temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', show_callout: false, callout_x: 28, callout_y: 38, callout_anchor_x: 44, callout_anchor_y: 41 },
        { name: 'Hall / stairs', x: 41.5, y: 51, width: 15, height: 24.5, light_entity: '', image_on: '/local/hall-on.jpg', temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', leader_route: 'right-down', leader_right: 0, leader_down: 182, callout_background: false, callout_align: 'left', callout_x: 59.5, callout_y: 93, callout_anchor_x: 50, callout_anchor_y: 70 },
        { name: 'Living room / Lounge', x: 57, y: 8, width: 33, height: 78, light_entity: '', image_on: '/local/livingroom-on.jpg', temperature_entity: '', humidity_entity: '', motion_entity: '', contact_entity: '', leader_route: 'right-up', leader_right: 70, leader_up: 130, callout_background: false, callout_align: 'left', callout_x: 89.5, callout_y: 9.6, callout_anchor_x: 73, callout_anchor_y: 25 },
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
    const x = Number(room.x), y = Number(room.y), width = Number(room.width), height = Number(room.height);
    let cx = room.callout_x !== undefined ? Number(room.callout_x) : Math.min(90, Math.max(10, x + width / 2));
    let cy = room.callout_y !== undefined ? Number(room.callout_y) : Math.min(94, Math.max(6, y - 6));
    let ax = room.callout_anchor_x !== undefined ? Number(room.callout_anchor_x) : Math.min(x + width, Math.max(x, cx));
    let ay = room.callout_anchor_y !== undefined ? Number(room.callout_anchor_y) : Math.min(y + height, Math.max(y, cy));
    if (Math.hypot(cx - ax, cy - ay) < 2) { ax = x + width / 2; ay = y + height / 2; }
    if (['left-up', 'right-up', 'right-down'].includes(room.leader_route)) {
      // Orthogonal route in plan units (1000 units = image width): from the anchor dot
      // go sideways (leader_left/leader_right units), turn 90 degrees, then go up
      // (leader_up) or down (leader_down, right-down only). A sideways length of 0
      // gives a purely vertical line. Unless callout_x/callout_y are set, the textbox
      // sits on the same side of the end as the sideways leg.
      const dir = room.leader_route.startsWith('right') ? 1 : -1;
      const vDir = room.leader_route === 'right-down' ? 1 : -1;
      const sidePct = Number(dir > 0 ? (room.leader_right ?? room.leader_left ?? 50) : (room.leader_left ?? 50)) / 10;
      const vertPct = (Number(room.leader_route === 'right-down' ? (room.leader_down ?? 50) : (room.leader_up ?? 50)) / 10) * (2048 / 1529);
      const elbow = { x: ax + dir * sidePct, y: ay };
      const end = { x: elbow.x, y: ay + vDir * vertPct };
      if (room.callout_x === undefined) cx = dir > 0 ? Math.min(92.5, end.x + 7.5) : Math.max(7.5, end.x - 7.5);
      if (room.callout_y === undefined) cy = end.y;
      return { cx, cy, ax, ay, elbow, end, route: room.leader_route };
    }
    return { cx, cy, ax, ay };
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
  _trimLeaderToCallout(room, index) {
    // Straight leaders are drawn to the textbox centre; with no background that line
    // would cross the text. Shorten it to where it first meets the rendered textbox.
    if (room.leader_route) return;
    const path = this.shadowRoot?.querySelector(`[data-leader="${index}"]`);
    const box = this.shadowRoot?.querySelector(`[data-callout="${index}"]`);
    const map = this.shadowRoot?.querySelector('.map');
    if (!path || !box || !map || box.hidden) return;
    const mapRect = map.getBoundingClientRect(), boxRect = box.getBoundingClientRect();
    if (!mapRect.width || !boxRect.width) return;
    const g = this._calloutGeometry(room);
    const ax = g.ax / 100 * mapRect.width, ay = g.ay / 100 * mapRect.height;
    const cx = g.cx / 100 * mapRect.width, cy = g.cy / 100 * mapRect.height;
    const rect = { l: boxRect.left - mapRect.left, t: boxRect.top - mapRect.top, r: boxRect.right - mapRect.left, b: boxRect.bottom - mapRect.top };
    const dx = cx - ax, dy = cy - ay;
    let t0 = 0, t1 = 1;
    if (Math.abs(dx) > 1e-9) { let a = (rect.l - ax) / dx, b = (rect.r - ax) / dx; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
    if (Math.abs(dy) > 1e-9) { let a = (rect.t - ay) / dy, b = (rect.b - ay) / dy; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); }
    if (t1 < t0) return;
    const ex = ax + dx * t0, ey = ay + dy * t0;
    path.setAttribute('d', `M ${ex / mapRect.width * 2048} ${ey / mapRect.height * 1529} L ${g.ax * 20.48} ${g.ay * 15.29}`);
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
    const leaderPaths = this.config.rooms.map((room, index) => {
      if (!this._hasCallout(room)) return '';
      const g = this._calloutGeometry(room);
      const d = g.route
        ? `M ${g.ax * 20.48} ${g.ay * 15.29} H ${g.elbow.x * 20.48} V ${g.end.y * 15.29}`
        : `M ${g.cx * 20.48} ${g.cy * 15.29} L ${g.ax * 20.48} ${g.ay * 15.29}`;
      return `<path class="leader" data-leader="${index}" d="${d}"/><circle class="leader-dot" cx="${g.ax * 20.48}" cy="${g.ay * 15.29}" r="7"/>`;
    }).join('');
    const leaders = leaderPaths ? `<svg class="leaders" viewBox="0 0 2048 1529" preserveAspectRatio="none" aria-hidden="true">${leaderPaths}</svg>` : '';
    const callouts = this.config.rooms.map((room, index) => {
      if (!this._hasCallout(room)) return '';
      const { cx, cy } = this._calloutGeometry(room);
      const align = room.callout_align || (room.leader_route?.startsWith('right') ? 'left' : room.callout_background === false ? 'right' : '');
      return `<div class="callout${room.callout_background === false ? ' no-background' : ''}${align ? ` align-${align}` : ''}" data-callout="${index}" style="left:${cx}%;top:${cy}%" hidden></div>`;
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
        .leaders{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:1}
        .leader{fill:none;stroke:rgba(255,255,255,.9);stroke-width:2;vector-effect:non-scaling-stroke;stroke-linecap:round;filter:drop-shadow(0 1px 1px rgba(0,0,0,.65))}
        .leader-dot{fill:#fff;stroke:rgba(0,0,0,.45);stroke-width:1.5}
        .callout{position:absolute;z-index:3;transform:translate(-50%,-50%);text-align:center;color:#fff;background:rgba(16,22,26,.62);border:1px solid rgba(255,255,255,.28);border-radius:10px;padding:5px 9px;line-height:1.25;max-width:27%;pointer-events:none;text-shadow:0 1px 3px #000}
        .callout[hidden]{display:none}
        .callout.no-background{background:transparent;border-color:transparent}
        .callout.align-right{text-align:right}
        .callout.align-left{text-align:left}
        ha-card.compact .leaders{display:none}
        ha-card.compact .callout{width:28%;max-width:28%;padding:4px 6px}
        ha-card.compact .callout strong{white-space:normal;font-size:10px}
        ha-card.compact .callout small{white-space:normal;font-size:9px}
        .callout strong{display:block;font-size:clamp(12px,1.7vw,17px);font-weight:650;white-space:nowrap}
        .callout small{display:block;font-size:clamp(9px,1.15vw,12px);white-space:nowrap}
        .callout .active{color:#ff9e94;font-weight:650}.callout .open{color:#ffb74d;font-weight:650}
        .empty{padding:12px 16px;color:var(--secondary-text-color);font-size:12px}
        @media(prefers-reduced-motion:reduce){.pulse{animation:none;stroke-dasharray:none;opacity:.6}}
      </style>
      <ha-card><div class="heading">${esc(this.config.title)}</div><div class="map"><img class="plan" src="${esc(this.config.image)}" alt="Ground floor plan">${lines}${leaders}${rooms}${callouts}</div><div class="empty" id="empty" hidden>Tap a room to control its light. Add your Home Assistant entity IDs in each room's YAML.</div></ha-card>`;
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
      const bits = [];
      if (room.temperature_entity) bits.push(temp && !['unknown','unavailable'].includes(temp.state) ? `${temp.state} ${temp.attributes?.unit_of_measurement || '°'}` : '— °');
      if (room.humidity_entity) bits.push(humid && !['unknown','unavailable'].includes(humid.state) ? `${humid.state}${humid.attributes?.unit_of_measurement || '%'}` : '—%');
      const hasCallout = this._hasCallout(room);
      const hideRoomSensors = hasCallout || room.show_callout === false;
      button.querySelector('[data-role="data"]').textContent = hideRoomSensors ? '' : bits.join(' · ');
      const sensors = [];
      const sensorParts = [];
      for (const [key, label, kind] of [['motion_entity','Motion','motion'],['contact_entity','Contact','contact']]) {
        const id = room[key]; if (!id) continue;
        const state = this._hass?.states?.[id]?.state;
        const active = state === 'on' || state === 'open';
        sensors.push(`<span class="badge ${active ? kind === 'contact' ? 'open' : 'active' : ''}">${label}: ${state && !['unknown','unavailable'].includes(state) ? esc(state) : '—'}</span>`);
        const known = state && !['unknown','unavailable'].includes(state);
        const display = !known ? '—' : kind === 'contact' ? (state === 'on' || state === 'open' ? 'open' : 'closed') : state;
        sensorParts.push(`${label}: <span class="${known && active ? (kind === 'contact' ? 'open' : 'active') : ''}">${esc(display)}</span>`);
      }
      button.querySelector('[data-role="sensors"]').innerHTML = hideRoomSensors ? '' : sensors.join('');
      const callout = this.shadowRoot.querySelector(`[data-callout="${index}"]`);
      if (callout) {
        callout.hidden = !hasCallout;
        if (hasCallout) callout.innerHTML = `${bits.length ? `<strong>${esc(bits.join(' · '))}</strong>` : ''}${sensorParts.length ? `<small>${sensorParts.join(' · ')}</small>` : ''}`;
      }
      if (hasCallout) this._trimLeaderToCallout(room, index);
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
    this.shadowRoot.innerHTML = `<style>:host{display:block;padding:12px}label{display:block;font-weight:600;margin:8px 0 4px}input{box-sizing:border-box;width:100%;padding:8px;border:1px solid var(--divider-color);border-radius:6px;background:var(--card-background-color);color:var(--primary-text-color)}p{font-size:12px;color:var(--secondary-text-color)}</style><label>Floor-plan image URL</label><input id="image" value="${String(config.image||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;')}"><p>For an image uploaded to Home Assistant, use a path such as /local/ground-floor.png. Configure individual room sensors and callout positions in YAML.</p>`;
    this.shadowRoot.querySelector('#image').addEventListener('change', e => this.dispatchEvent(new CustomEvent('config-changed',{bubbles:true,composed:true,detail:{config:{...this.config,image:e.target.value}}})));
  }
}
if (!customElements.get('home-floorplan-card-editor')) customElements.define('home-floorplan-card-editor', GroundFloorCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({ type: 'home-floorplan-card', name: 'Home Floorplan Card', description: 'Interactive floor plan with room lights, climate, motion and contact sensors.' });
