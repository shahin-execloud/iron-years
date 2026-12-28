/* Iron Years artwork for the section headings (version 4.4). All drawn here as fine lines, in the style of the anatomy figure:
   no photographs and no outside files, so the app stays small and works offline. One drawing per section, in the colour of the section.
   Every line stays inside the drawing's own frame (240 by 72), so nothing reaches past the edge of the screen.
   The drawings are decoration only: they carry no meaning a person needs, they are hidden from screen readers, and the high-contrast look leaves them out. */
'use strict';
const SECART={
 /* Today: a rising sun */
 today:'<circle cx="176" cy="80" r="26" fill="currentColor" fill-opacity=".2" stroke-opacity=".7" stroke-width="1.5"/><circle cx="176" cy="80" r="44" stroke-opacity=".42"/><circle cx="176" cy="80" r="62" stroke-opacity=".3"/><path d="M96 72a80 80 0 0 1 143-41" stroke-opacity=".2"/><path d="M76 72a100 100 0 0 1 163-70" stroke-opacity=".12"/>',
 /* Progress: a climbing ridge */
 progress:'<path d="M60 72l44-34 26 18 40-42 40 34 30-20v44z" fill="currentColor" fill-opacity=".1" stroke="none"/><path d="M60 72l44-34 26 18 40-42 40 34 30-20" stroke-opacity=".6" stroke-width="1.5"/><path d="M44 72l60-20 26 10 40-30 40 24 30-12" stroke-opacity=".3"/><path d="M28 72l76-8 26 4 40-18 40 14 30-6" stroke-opacity=".16"/>',
 /* Learn: a dumbbell on a drawing grid */
 library:'<path d="M40 14h200M40 36h200M40 58h200M70 0v72M110 0v72M150 0v72M190 0v72M230 0v72" stroke-opacity=".16"/><g stroke-opacity=".62" stroke-width="1.8"><path d="M136 40h60"/><rect x="122" y="22" width="14" height="36" rx="4" fill="currentColor" fill-opacity=".2"/><rect x="196" y="22" width="14" height="36" rx="4" fill="currentColor" fill-opacity=".2"/><rect x="112" y="29" width="10" height="22" rx="3"/><rect x="210" y="29" width="10" height="22" rx="3"/></g>',
 /* Me: rings around one point, like a fingerprint */
 plan:'<path d="M240 4a56 56 0 0 0-56 56v12" stroke-opacity=".5"/><path d="M240 -14a74 74 0 0 0-74 74v12" stroke-opacity=".3"/><path d="M240 22a38 38 0 0 0-38 38v12" stroke-opacity=".7" stroke-width="1.5"/><path d="M240 40a20 20 0 0 0-20 20v12" stroke-opacity=".5"/><path d="M148 60v12M130 60v12" stroke-opacity=".2"/>'
};
function secArt(k){const d=SECART[k];return d?`<svg viewBox="0 0 240 72" preserveAspectRatio="xMaxYMax meet" focusable="false" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`:''}
if(typeof module!=='undefined'&&module.exports)module.exports={SECART,secArt};
