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

Add the card with `type: custom:home-floorplan-card`. The sample uses Kitchen / Dining and Living room / Lounge as combined zones, plus Utility, WC, and Hall / stairs. Captured states are shown according to each linked light entity; rooms without a provided on-image stay as in the base capture. Animated energy-flow lines are not drawn; the white leader lines to the sensor textboxes are static. See [`example-dashboard.yaml`](example-dashboard.yaml) for a complete copyable configuration; replace its sample entity IDs with those from your Home Assistant instance.


Room positions and sizes (`x`, `y`, `width`, `height`) are percentages of the card image. Coordinates start at the image's top-left. Set `aspect_ratio` to the image width divided by its height to align the overlay. Animated connector lines are not displayed.

### Room entity fields

- `light_entity`: entity ID of a light domain entity. Tapping the room toggles it. A room can also use `entity` as an alias. A room without a configured, available light is not clickable.
- `image_on`: URL of a full-plan capture with that room's light on, or a list of such URLs — a list is composited over the all-off base when the light is on (the supplied Kitchen / Dining room lists `kitchen-on.jpg` and `dining-on.jpg` because one light covers both areas, and each capture only lights its own area). With multiple linked lights on, the card composites their captures over the all-off base.
- `temperature_entity` and `humidity_entity`: displayed with Home Assistant's unit of measurement.
- `motion_entity`: displayed as a motion state badge.
- `contact_entity`: displayed as a contact/open state badge.
- `show_callout`: set to `false` on a room to hide that room's textbox and leader line (the supplied WC room does this).
- `callout_background: false`: show the textbox as text with a shadow and no background/border. `callout_align: left` or `right` sets its text alignment (Kitchen uses `right`; Living room / Lounge, Utility and Hall / stairs use `left`).
- `callout_x`, `callout_y`: centre of the room's sensor textbox, as percentages of the plan image.
- `callout_anchor_x`, `callout_anchor_y`: point on the plan where the textbox's leader line ends (shown as a white dot), as percentages. Defaults to the nearest point of the room rectangle, and the textbox defaults to just above the room.
- `leader_route: left-up` with `leader_left` and `leader_up`, `leader_route: right-up` with `leader_right` and `leader_up`, or `leader_route: right-down` with `leader_right` and `leader_down` (in plan units, 1000 units = image width): the leader line runs from the anchor dot sideways, turns 90 degrees, then runs up (or down for `right-down`), and the textbox sits on the same side of the end (unless `callout_x`/`callout_y` are set). A sideways length of 0 gives a purely vertical line parallel to the upward legs. The supplied Kitchen / Dining room uses `left-up` with 70 units left and 130 units up, Living room / Lounge uses the mirrored `right-up` with 70 units right and 130 units up, Utility uses a vertical `right-up` (0 right, 92 up) and Hall / stairs a vertical `right-down` (0 right, 182 down), with their textboxes on the right-hand side of where the lines finish; all four use `callout_background: false` so their textboxes have no background/border — Kitchen text is right-aligned and the others are left-aligned, each shifted 20 units away from the line and 15 units down with `callout_x`/`callout_y` (set `callout_background: false` on any room for the same style).

### Sensor callouts (leader lines)

When a room has any of `temperature_entity`, `humidity_entity`, `motion_entity` or `contact_entity`, the card shows a floating textbox for that room connected by a thin white solid leader line — the same style as the Sigenergy app's readings above its solar panels. The textbox shows the temperature/humidity value and the motion/contact states (motion `on` is highlighted, contact `open` is highlighted). Set `show_callouts: false` on the card to turn the textboxes and leader lines off and show the sensor values inside the room instead, or `show_callout: false` on an individual room to hide just that room's textbox and leader line. Room outlines and room name labels are not drawn, so the plan image stays clean; room names are still used as button labels for accessibility. On narrow cards (under 600px wide, e.g. phone dashboards) the leader lines are hidden and the textboxes use smaller wrapping text, clamped inside the plan and stacked so they do not overlap each other or run off the edges.

The supplied defaults place the Kitchen / Dining, Utility and Living room / Lounge textboxes in the dark margin at the top of the plan, WC over the empty kitchen floor, and Hall / stairs in the bottom margin; Utility and Hall / stairs have vertical leader lines (parallel to the upward legs) with their no-background, left-aligned textboxes on the right-hand side of where the lines finish. Move `callout_x`/`callout_y` (and the anchor) in YAML to suit your own image. See [`example-dashboard.yaml`](example-dashboard.yaml).

## Notes

The initial zones are positioned against the supplied 2048 × 1529 plan; adjust the percentage values if your dashboard crops the image or you want tighter outlines. The card calls Home Assistant's `light.turn_on` or `light.turn_off` services directly when a room is tapped. Since these are whole-plan JPGs rather than transparent layers, the compositor uses the strongest local pixel changes from the all-off image when multiple lights are on; results may vary with exposure or shadows.

The card is licensed under Apache-2.0; see `LICENSE`.
