# Home Floorplan Card for Home Assistant

An image-backed, interactive Home Assistant Lovelace custom card for a home's ground floor. Tap a room to toggle its light; show temperature, humidity, motion and contact sensor states; and switch the plan image to match the linked lights.

This is a separate Home Assistant Lovelace card inspired by the linked Sigenergy Flow Card, with a distinct element name and JavaScript filename. It has no Sigenergy element registration, energy, battery, grid, charger, weather or energy-statistics code, so it can coexist with the original card. Install `home-floorplan-card.js` and the supplied base and room-on JPG files.

## Install

Copy `home-floorplan-card.js` to `/config/www/home-floorplan-card.js`, then add a dashboard resource:

- URL: `/local/home-floorplan-card.js`
- Type: JavaScript module

For a HACS install, add `https://github.com/selvaruban/home-floorplan-card` as a Custom repository with category **Dashboard**. Once published, download **Home Floorplan Card** from HACS. For a manual install, copy `home-floorplan-card.js` to `/config/www/` and add `/local/home-floorplan-card.js` as a JavaScript module resource.

Copy the all-off and room-on captures into Home Assistant's `/config/www/` folder with their package filenames: `basealloff.jpg`, `kitchen-on.jpg`, `dining-on.jpg`, `livingroom-on.jpg`, and `hall-on.jpg`. Kitchen / Dining and Living room / Lounge each share one light control; the Kitchen / Dining light turns on both areas, so its `image_on` lists both `kitchen-on.jpg` and `dining-on.jpg` and the card composites them. Utility and WC have no configured lights or separate on-image; set entities only if you want to display sensors there.

To view the standalone preview from a local checkout, run `python3 -m http.server 8765` from this folder and open `http://localhost:8765/preview.html`. Its demo buttons are local simulations only.

## Configure

Add the card with `type: custom:home-floorplan-card`. The sample uses Kitchen / Dining and Living room / Lounge as combined zones, plus Utility, WC, and Hall / stairs. Captured states are shown according to each linked light entity; rooms without a provided on-image stay as in the base capture. Animated energy-flow lines are not drawn; sensor values are shown in glass pills inside each room. See [`example-dashboard.yaml`](example-dashboard.yaml) for a complete copyable configuration; replace its sample entity IDs with those from your Home Assistant instance.


Room positions and sizes (`x`, `y`, `width`, `height`) are percentages of the card image. Coordinates start at the image's top-left. Set `aspect_ratio` to the image width divided by its height to align the overlay. Animated connector lines are not displayed.

### Room entity fields

- `light_entity`: entity ID of a light domain entity. Tapping the room toggles it. A room can also use `entity` as an alias. A room without a configured, available light is not clickable.
- `image_on`: URL of a full-plan capture with that room's light on, or a list of such URLs — a list is composited over the all-off base when the light is on (the supplied Kitchen / Dining room lists `kitchen-on.jpg` and `dining-on.jpg` because one light covers both areas, and each capture only lights its own area). With multiple linked lights on, the card composites their captures over the all-off base.
- `temperature_entity` and `humidity_entity`: shown in the room's pill with their Home Assistant units, formatted to one decimal place (temperature) and whole numbers (humidity) — no template sensor needed.
- `motion_entity`: shown as a motion-sensor icon only (muted grey when idle, red when motion is detected).
- `contact_entity`: shown as a door-closed/door-open icon only (muted grey when closed, amber when open).
- `show_callout`: set to `false` on a room to hide that room's pill (the supplied WC room does this).
- `callout_x`, `callout_y`: centre of the room's pill inside the room, as percentages of the plan image — e.g. on an empty floor area. Defaults to the room centre.

Older leader-line fields (`leader_route`, `leader_left`, `leader_right`, `leader_up`, `leader_down`, `callout_anchor_x/y`, `callout_background`, `callout_align`) are still accepted in YAML for backwards compatibility but are ignored; there are no leader lines anymore.

### Sensor pills

When a room has any of `temperature_entity`, `humidity_entity`, `motion_entity` or `contact_entity`, the card shows a compact glassmorphic pill inside the room (semi-transparent dark background with blur) on an empty floor area: thermometer icon + temperature, humidity icon + humidity, motion-sensor icon, and door icon — icons only for motion/contact, muted grey when idle and lit red (motion) or amber (contact open) when active; hover an icon for its state. No template sensor or card-mod is needed for the rounding — the card formats temperature to one decimal place and humidity to whole numbers itself. Set `show_callouts: false` on the card to turn the pills off and show the sensor values inside the room instead, or `show_callout: false` on an individual room to hide just that room's pill. Room outlines and room name labels are not drawn, so the plan image stays clean; room names are still used as button labels for accessibility. On narrow cards (under 600px wide, e.g. phone dashboards) the pills use smaller text/icons, are clamped inside the plan, and are stacked so they do not overlap each other or run off the edges.

The supplied defaults place the Kitchen / Dining pill on the kitchen tiles, Utility on its floor, Living room / Lounge on the rug below the coffee table, and Hall / stairs on the hallway floor. Move `callout_x`/`callout_y` in YAML to suit your own image. See [`example-dashboard.yaml`](example-dashboard.yaml).

## Notes

The initial zones are positioned against the supplied 2048 × 1529 plan; adjust the percentage values if your dashboard crops the image or you want tighter outlines. The card calls Home Assistant's `light.turn_on` or `light.turn_off` services directly when a room is tapped. Since these are whole-plan JPGs rather than transparent layers, the compositor uses the strongest local pixel changes from the all-off image when multiple lights are on; results may vary with exposure or shadows.

The card is licensed under Apache-2.0; see `LICENSE`.
