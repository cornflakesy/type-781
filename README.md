# XURUJ.Studio

Independent branding, web, 3D and film studio in Guwahati, Assam. Founded by Aniket and Nikhil.

[**Download the interactive preview**](https://github.com/cornflakesy/type-781/raw/refs/heads/main/index.html)　·　[Download the whole project](https://github.com/cornflakesy/type-781/archive/refs/heads/main.zip)　·　[Source guide](#source-guide)

![XURUJ above the Brahmaputra at night, with the illuminated bridge and city in view](docs/night.webp)

## Preview in one minute

1. Download **index.html** from the link above. If the browser shows code, open [the file on GitHub](index.html) and use **Download raw file** in its toolbar.
2. Open the saved file in Chrome, Edge, Firefox or Safari. The whole page runs offline. The repository file viewer displays source code.
3. Use the icons in the bottom-right corner to switch scenes. Select **Auto** to return to Guwahati time. Use **Replay intro** in the desktop footer to replay the opening.
4. Scroll to **First Light**. Follow the tea tin from packaging to a shop mockup to a launch visual. You can also select any chapter by name.
5. Explore a studio study, switch services, then try **Book a call**. It opens a WhatsApp message draft. It does not send anything or schedule a meeting.

If the scene starts still, your device may prefer reduced motion. Press the play icon to animate the river.

### Light on the river

| Sunrise | Sunset |
| --- | --- |
| ![Sunrise over the bridge](docs/sunrise.webp) | ![Sunset over the Brahmaputra](docs/sunset.webp) |

Auto uses Guwahati solar times. Sunrise continues through the day. Sunset starts 55 minutes before sunset and Night begins at civil dusk. The ferry wake, aircraft lights and changing bridge colours are simulations. The panoramas are AI-assisted interpretations of Kumar Bhaskar Varma Setu. The lighting cycle is an artistic choice.

### First Light · an in-house concept

| Packaging | Storefront | Launch |
| --- | --- | --- |
| ![Green tea tin with a gold lid](docs/identity.webp) | ![First Light website concept](docs/shop.webp) | ![Launch art direction](docs/motion.webp) |

First Light is fictional. The shop and film treatment illustrate the studio’s design process. The other studies are our own experiments.

<details>
<summary><strong>Phone layouts, studio and footer</strong></summary>

<p align="center"><img src="docs/mobile.webp" width="34%" alt="Mobile landing page"> &nbsp; <img src="docs/mobile-shop.webp" width="34%" alt="Mobile shop chapter"></p>

![About the founders in Guwahati](docs/studio.webp)
![Full-width fading XURUJ wordmark](docs/footer.webp)

</details>

## Source guide

`index.html` is the **compiled preview**. Edit the files below to change the site. The build regenerates the preview and embeds the artwork, styles, React code, fonts and licenses.

| File | What to edit |
| --- | --- |
| [main.jsx](main.jsx) | React scene controls, solar clock, study dialogs, navigation and Three.js knot |
| [Tea.jsx](Tea.jsx) | First Light label artwork, cylindrical projection, lighting and scroll chapters |
| [Flow.jsx](Flow.jsx) | Service previews, section entrances and footer movement |
| [Booking.jsx](Booking.jsx) | Call preview and WhatsApp message. The number is deliberately blank |
| [Magnet.jsx](Magnet.jsx) | React Bits spring motion for the call button |
| [scene.js](scene.js) · [clouds.js](clouds.js) | Panoramas, cloud layers, birds, stars and time transitions |
| [vessel.js](vessel.js) · [aircraft.js](aircraft.js) | Three.js geometry, movement and navigation lights |
| [water.js](water.js) · [bridge.js](bridge.js) | Water displacement, waves, reflections, bridge occlusion and lighting |
| [wordmark.svg](wordmark.svg) | Custom XURUJ lettering with the sunrise inside the first U |
| [template.html](template.html) · [style.css](style.css) | Page copy, metadata, typography and responsive layout |
| [build.mjs](build.mjs) · [package.json](package.json) | esbuild bundler, development server and dependencies |

## Develop locally

Use Node.js 22 or later and npm. The repository still uses its original GitHub address.

~~~sh
git clone https://github.com/cornflakesy/type-781.git
cd type-781
npm ci
npm run dev
~~~

Open [localhost on port 7811](http://127.0.0.1:7811/) and refresh after editing. Stop the server with Ctrl+C.

~~~sh
npm run build
~~~

The build writes the same self-contained page to `index.html` and `dist/index.html`. Commit the updated root file with your changes so the download always reflects the source. The ignored `dist` folder can be used on a static host. There is no backend or live booking integration.

## Design and credits

The wordmark places the sun and a short reflection inside the first U. The visual direction moves from the river into a dark studio backdrop, letting each project introduce its own colour.

- [Geist](https://vercel.com/font), [React](https://react.dev/), [Three.js](https://threejs.org/), [SunCalc](https://github.com/mourner/suncalc) and [esbuild](https://esbuild.github.io/)
- [React Bits Magnet](https://github.com/DavidHDev/react-bits/tree/main/src/content/Animations/Magnet) by David Haz, adapted for the JSX build. See [its license](REACT-BITS-LICENSE.md).
- [Kargul Studio](https://kargul.studio/), [AgentCard](https://agentcard.com/) and [Apple](https://www.apple.com/iphone/) for interaction and layout references
- [Bridge reference](https://constructiontimes.co.in/Guwahati%E2%80%93North-Guwahati-extradosed-bridge), [night lighting](https://time8.in/pm-modi-inaugurate-kumar-bhaskar-varma-setu-in-guwahati/), [ship wakes](https://crisp.nus.edu.sg/~research/shipwakes/shipwakes.htm) and [water simulation](https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models)

