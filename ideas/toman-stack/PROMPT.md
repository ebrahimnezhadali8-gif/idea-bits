# Build Toman Stack

Build a reusable React component named TomanStack and a live demo for it in the IdeaBits gallery. Toman Stack is a Persian, right-to-left amount input that uses animated 3D Iranian banknotes to visualize a simulated transfer. The reference behavior is simple. A small stack sits beside the amount, a higher amount sends loose notes drifting across the card, and submitting sweeps the visible money out of the card.

## Stack and deliverables

- Use React 19, React DOM, TypeScript, Vite 7 with the React plugin, Three.js 0.187, @types/three, and CSS Modules. Use Three.js directly for the scene. The component should work without extra UI or animation libraries.
- Place the reusable component, money helpers, Three.js scene, particle renderer, CSS Module, banknote images, and usage README in ideas/toman-stack/. Export TomanStack and its props from index.ts.
- Use local Vazirmatn Variable for Persian typography and Inter Variable for the gallery's Latin labels. Provide Tahoma and a system sans serif fallback so the copied component works without the gallery fonts.
- Keep the Vite gallery deployable as a static site below a path such as /idea-bits/. Set a relative Vite base and use #/toman-stack as the direct link. Initialize the demo with 20,000,000 toman. Offer a light and dark theme and display a Persian notice outside the component explaining that send is a simulation.
- Provide setup and copy instructions, including npm install three@0.187.0 and npm install -D @types/three@0.187.0. Let gallery visitors download the component and images as a ZIP using fflate. Include a usage example such as <TomanStack defaultValue={20_000_000} />.
- Put AE Studio attribution in the gallery footer, linked to https://aliebrahimnezhad.ir/. Keep the component copy independent from the gallery and its branding.

## Layout and interaction

- Use a compact responsive card around 440 px wide on desktop, with rounded corners, a subtle border and shadow, an opaque light or dark surface, and a blue primary button. At 320 px viewport width, all controls and a 12-digit amount must fit. Use grid, CSS variables, container-relative sizing, and appropriate focus indicators.
- In the top row, place the amount field on the right and its 3D preview on the left. Give the input a persistent label of «مبلغ به تومان» and an empty placeholder of «۰». Keep numbers visually left-to-right within the RTL card. Scale the typography for long values and keep the text readable while money moves behind it.
- Put exactly three equal-width quick-add buttons under the field. Label them +۱۰۰٬۰۰۰, +۲۰۰٬۰۰۰, and +۵۰۰٬۰۰۰. Each click adds that integer amount to the current value in toman. They also work with an empty input. Give each a descriptive Persian accessible name, a touch-friendly target, and type="button".
- Use a full-width submit button with a small send icon and «ارسال [amount] تومان». Use «ارسال مبلغ» when empty, «در حال ارسال…» while the animation runs, and briefly show «ارسال شد ✓» when it completes.
- Use a text input with inputMode="numeric". Accept Latin, Persian, and Arabic-Indic digits and ignore separators. Format the display with Intl.NumberFormat('fa-IR'). Preserve the caret as grouping separators appear and handle Backspace and Delete at separator boundaries.
- Store integer toman. The valid range is 0 through 999,999,999,999. Disable submit below 1,000. Prevent quick-add from exceeding the maximum. While sending, make the field read-only, disable quick-add, and prevent repeated submits.
- Expose optional defaultValue, onChange(amount), and onSend(amount) props. Treat defaultValue as an initial value and normalize it to the supported range. Call onChange for input and quick-add updates. Call onSend once per valid submit with the original integer amount. When the animation ends, clear the field and call onChange(0). Let the user immediately type or use a quick-add button for the next amount. Keep all transfer logic simulated.

## Money and Three.js

- Use the supplied local banknote photos under notes/. Name files by their value in toman and use Vite-compatible relative asset URLs. Support 1,000, 2,000, 5,000, 10,000, 50,000, 100,000, 200,000, 500,000, and 1,000,000 toman. For photos with multiple notes or slanted edges, map the four corners of a single banknote to the plane's UVs. Preserve the photographed design and crop.
- Split the amount into 10,000,000-toman bundles plus a remainder. Show at most six bundles. Decompose the remainder greedily from the largest to the smallest denomination. For amounts below 1,000, show no banknote. Retain any remainder below 1,000 in the displayed amount and callbacks.
- Use curved, subdivided planes with sRGB banknote textures. Offset and rotate loose notes slightly to show thickness and make larger bundles with layered edges, a wrap, and softer shadows. Use a lit orthographic scene and a transparent antialiased renderer.
- Let the canvas cover the entire card behind the controls and disable pointer events on it. Keep the resting pile framed in the small preview area beside the input. Clip the canvas at the card's rounded boundary and update the camera and renderer with ResizeObserver.
- Animate the arrival of newly added sheets. On meaningful increases, send decorative loose notes across the card. Use mixed denominations appropriate to the current amount, more notes for larger increases, and cap the decorative particles at 120. Let them fall, spin, drift and fade as they leave the frame. The decorative particles are symbolic and do not alter the amount.
- On submit, pick up whichever notes are visible at the time, including those still mid-flight. Stagger the loose notes and bundles as they lift, rotate and sweep off the upper-right edge. Keep the motion around 1.6 seconds in total.
- Load Three.js when the component mounts. Share textures, reuse geometry and instance particle meshes. Cap pixel density at 2, render on demand when idle, and release animation frames, resize observers, meshes, materials, textures and the renderer on teardown. Respect prefers-reduced-motion with instant scene transitions and a brief send state. Show a static cropped banknote preview if WebGL is unavailable.

## Verify the result

- Run npm run build with TypeScript checking and test the Vite preview.
- Check RTL entry, paste and editing with all three digit sets, long amounts, the maximum value, keyboard navigation and a 320 px viewport.
- Start from an empty field and click all three quick-add buttons. The total must be ۸۰۰٬۰۰۰ تومان. Submit during the banknote animation, confirm only one callback fires, then add ۲۰۰٬۰۰۰ to the cleared field.
- Test light and dark themes, reduced motion and a browser without WebGL. Confirm that ZIP download includes the assets and that the copied component can run in a plain Vite React TypeScript app.
