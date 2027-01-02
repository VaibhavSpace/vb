# Naini Lake background

Switch to the light theme and open **Explore**. Choose **Nainital Lake** or **Pond** at the top of the screen. The site remembers your choice in this browser. The lake opens by default. In the pond, tap to call the fish and turtle, or use the left and right arrow keys to select an animal and Enter to move it.

In the lake, drag to look around. Use the arrow keys to turn or change elevation, pinch or use the zoom buttons, and tap the water to make ripples. **Aerial view** looks down with north at the top and labels nearby landmarks. **Lake view** returns to the opening shot. Escape closes the explorer.

## Map data

Run `npm run build` on Node 18 or newer. Vercel runs this step before serving the site. The script writes validated data to `assets/nainital-map.js` and prints the number of height samples, shoreline points and buildings. Data is fetched at build time. Visitors do not need an API key or location permission.

- [Naini Lake](https://www.openstreetmap.org/way/82889387) is anchored at 29.3856° N, 79.4592° E. The renderer uses local metres, with X east, Y up and Z south. The water is at Y = 0.
- The build reads the shoreline, nearby roads and building outlines from [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via Overpass. It also tries the OpenStreetMap way endpoint if the map is missing. The derived map data is available in the generated asset under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/).
- The [Mapzen terrain service](https://www.mapzen.com/blog/terrain-tile-service/) provides the Skadi N29E079 tile. The script samples 7.2 km across at 30 m intervals. See the [terrain source credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md).
- On a failed download, the build keeps the last valid local layer if present. Without one, the renderer falls back to a 45-point outline estimated from a [published lake map](https://www.researchgate.net/figure/Bathymetric-map-of-Lake-Nainital-showing-core-location-modified-from-Nainital_fig2_225182527) and generated hills, streets and buildings. The explorer identifies the active shoreline and terrain sources.

## Visual interpretation

The scene is an illustration. When survey layers are available, the terrain blends into the promenade near the water. Buildings use oriented rectangles fitted to mapped outlines when coverage is sufficient. Unmapped architecture, vegetation, boats, people, piers and the temple are artistic approximations. The sun is fixed for golden-hour lighting.

The WebGL 2 renderer caches the hills, buildings, shadows and reflected landscape while the camera is still. It updates boats and water separately. Reduced motion pauses continuous animation. Browsers without WebGL 2 display a desktop or portrait still of the illustrated scene.

Run `node --test scripts/nainital.test.mjs` to check the map projection, elevation decoding, validation and scene geometry offline.
