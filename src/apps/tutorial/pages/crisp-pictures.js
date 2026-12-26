/* global document, window, DOMParser, XMLSerializer, snapCrispStrokes, avoidPixelTies -- runs in the browser (the tutorial); build.mjs puts the gallery's crisp-lines.js before it */
// Even lines in the tutorial's pictures at any display scale, as in the gallery (M88). An <img>
// cannot adapt its lines, so at a scale such as 150% its 1px lines come out one or two pixels
// thick. Each picture is read once, its lines are snapped to the scale and the result is shown in
// the same <img>, which keeps its alt text, size and own fonts. When a picture cannot be read, the
// file itself stays.

/** Device pixels per unit of the drawing: a picture wider than the page is shown smaller. */
function drawingScale(picture) {
  const shown = Number.parseFloat(window.getComputedStyle(picture).width);
  return (window.devicePixelRatio * shown) / Number(picture.getAttribute('width'));
}

/** Shows one picture with its lines snapped to the display scale. */
async function showCrisp(picture) {
  const scale = drawingScale(picture);
  // At a whole scale the file is even already.
  if (Number.isInteger(scale) && picture.dataset.file === undefined) return;
  if (picture.dataset.scale === String(scale)) return;
  picture.dataset.scale = String(scale);
  picture.dataset.file ??= picture.src;
  try {
    const response = await fetch(picture.dataset.file);
    if (!response.ok) return;
    const parsed = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const svg = parsed.documentElement;
    if (svg.localName !== 'svg' || picture.dataset.scale !== String(scale)) return;
    snapCrispStrokes(svg, scale);
    avoidPixelTies(svg);
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
    const address = URL.createObjectURL(blob);
    picture.addEventListener('load', () => URL.revokeObjectURL(address), { once: true });
    picture.src = address;
  } catch {
    // The file stays as it is.
  }
}

const crispPictures = [...document.querySelectorAll('figure.symbol img')];
for (const picture of crispPictures) {
  // A picture further down loads when it comes near (loading="lazy"); its lines follow then.
  if (picture.complete && picture.naturalWidth > 0) void showCrisp(picture);
  else picture.addEventListener('load', () => void showCrisp(picture), { once: true });
}

function refreshPictures() {
  for (const picture of crispPictures) {
    if (picture.complete && picture.naturalWidth > 0) void showCrisp(picture);
  }
}

// The scale changes with the width of the page, the browser zoom, and when the window moves to
// another screen.
window.addEventListener('resize', refreshPictures);
function watchPictureScale() {
  window.matchMedia(`(resolution: ${String(window.devicePixelRatio)}dppx)`).addEventListener(
    'change',
    () => {
      refreshPictures();
      watchPictureScale();
    },
    { once: true },
  );
}
watchPictureScale();
