import '@material/web/button/filled-button.js';
import '@material/web/button/text-button.js';
import '@material/web/dialog/dialog.js';
import '@material/web/iconbutton/icon-button.js';
import '@material/web/labs/segmentedbutton/outlined-segmented-button.js';
import '@material/web/labs/segmentedbuttonset/outlined-segmented-button-set.js';
import '@material/web/progress/circular-progress.js';
import './styles.css';

const baseUrl = import.meta.env.BASE_URL || './';
const publicUrl = (path) => new URL(`${baseUrl}${path}`, window.location.href).toString();
const googleAnalyticsId = 'G-4SJNNRFW4C';
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const galleryItems = [
  { image: 'assets/images/egs/egs1.webp', full: 'assets/images/egs_highres/egs1.webp', title: 'Dalian', width: 805, height: 978 },
  { image: 'assets/images/egs/egs2.webp', full: 'assets/images/egs_highres/egs2.webp', title: 'Dalian', width: 480, height: 584 },
  { image: 'assets/images/egs/egs3.webp', full: 'assets/images/egs_highres/egs3.webp', title: 'Dalian', width: 480, height: 584 },
  { image: 'assets/images/egs/egs4.webp', full: 'assets/images/egs_highres/egs4.webp', title: 'Dalian', width: 480, height: 584 },
  { image: 'assets/images/egs/egs5.webp', full: 'assets/images/egs_highres/egs5.webp', title: 'Hong Kong SAR', width: 480, height: 584 },
  { image: 'assets/images/egs/egs6.webp', full: 'assets/images/egs_highres/egs6.webp', title: 'Hong Kong SAR', width: 480, height: 584 },
  { image: 'assets/images/egs/egs7.webp', full: 'assets/images/egs_highres/egs7.webp', title: 'Hong Kong SAR', width: 480, height: 584 },
  { image: 'assets/images/egs/egs8.webp', full: 'assets/images/egs_highres/egs8.webp', title: 'Hong Kong SAR', width: 480, height: 584 },
];

const createIcon = (name) => {
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(svgNamespace, 'svg');
  icon.classList.add('site-icon');
  icon.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(svgNamespace, 'use');
  use.setAttribute('href', `#icon-${name}`);
  icon.append(use);
  return icon;
};

function setupProfileLinks() {
  const menuButton = document.querySelector('#more-menu-button');
  const menu = document.querySelector('#more-menu');

  function setMenuOpen(open) {
    menu.classList.toggle('open', open);
    menu.setAttribute('aria-hidden', String(!open));
    menuButton.setAttribute('aria-expanded', String(open));
    if (open) window.addEventListener('scroll', closeMenu, { passive: true });
    else window.removeEventListener('scroll', closeMenu);
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  document.querySelectorAll('[data-link]').forEach((element) => {
    element.addEventListener('click', () => {
      if (menu.contains(element)) closeMenu();
      window.open(element.dataset.link, '_blank', 'noopener');
    });
  });

  menuButton.addEventListener('click', () => {
    setMenuOpen(!menu.classList.contains('open'));
  });

  const dismissOutsideMenu = (event) => {
    if (!menu.classList.contains('open')) return;
    const path = event.composedPath();
    if (path.includes(menu) || path.includes(menuButton)) return;
    // Cancelling touchend suppresses the follow-up click, so the first outside tap only dismisses.
    if (event.type === 'touchend') event.preventDefault();
    closeMenu();
  };
  document.addEventListener('touchend', dismissOutsideMenu, { capture: true, passive: false });
  document.addEventListener('click', dismissOutsideMenu, { capture: true });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  window.matchMedia('(max-width: 1100px)').addEventListener('change', closeMenu);
}

function setupTopAppBarElevation() {
  const topAppBar = document.querySelector('.top-app-bar');
  if (!topAppBar) return;

  const art = topAppBar.querySelector('.app-bar-art');
  const image = art.querySelector('img');
  const revealMobileBanner = async () => {
    if (!image.currentSrc.endsWith('/app-bar-background-mobile.webp')) return;
    try {
      await image.decode();
    } catch {
      return; // Rotating the device can replace the source during decoding.
    }
    art.classList.add('banner-ready');
  };
  image.addEventListener('load', revealMobileBanner);
  if (image.complete) revealMobileBanner();

  let collapseRange;

  const updateScrolledUnder = () => {
    const scroll = window.scrollY;
    topAppBar.style.setProperty('--app-bar-progress', Math.min(1, Math.max(0, scroll / collapseRange)));
    topAppBar.classList.toggle('scrolled-under', scroll > collapseRange);
  };

  const updateRange = () => {
    // The sticky top offset is the negative collapse distance. Cache it between resizes.
    collapseRange = -parseFloat(getComputedStyle(topAppBar).top);
    updateScrolledUnder();
  };

  updateRange();
  window.addEventListener('scroll', updateScrolledUnder, { passive: true });
  window.addEventListener('resize', updateRange);
}

function setupZoomLock() {
  const blockGesture = (event) => {
    event.preventDefault();
  };

  document.addEventListener('gesturestart', blockGesture, { passive: false });
  document.addEventListener('gesturechange', blockGesture, { passive: false });
  document.addEventListener('gestureend', blockGesture, { passive: false });

  window.addEventListener('wheel', (event) => {
    if (event.ctrlKey || event.metaKey) event.preventDefault();
  }, { passive: false });

  window.addEventListener('keydown', (event) => {
    if (!(event.ctrlKey || event.metaKey)) return;
    if (['+', '-', '=', '_', '0'].includes(event.key)) event.preventDefault();
  });
}

function setupAnalytics() {
  let scheduled = false;
  let timeoutId;
  const interactionEvents = ['pointerdown', 'keydown'];

  const loadAnalytics = () => {
    if (window.__gaLoaded) return;
    window.__gaLoaded = true;
    interactionEvents.forEach((eventName) => window.removeEventListener(eventName, loadAnalytics));
    window.clearTimeout(timeoutId);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', googleAnalyticsId);

    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`;
    document.head.appendChild(script);
  };

  const schedule = () => {
    if (scheduled) return;
    scheduled = true;
    interactionEvents.forEach((eventName) => window.addEventListener(eventName, loadAnalytics, { once: true, passive: true }));
    timeoutId = window.setTimeout(loadAnalytics, 5000);
  };

  if (document.readyState === 'complete') {
    schedule();
  } else {
    window.addEventListener('load', schedule, { once: true });
  }
}

function showToast(message) {
  const toast = document.querySelector('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(showToast.timeout);
  showToast.timeout = setTimeout(() => toast.classList.remove('visible'), 4000);
}

function setupEmailCopy() {
  const tile = document.querySelector('[data-copy-email]');
  tile?.addEventListener('click', async () => {
    const email = tile.dataset.copyEmail;
    try {
      await navigator.clipboard.writeText(email);
      showToast('Email address copied to clipboard.');
    } catch {
      showToast(email);
    }
  });
}

async function loadJson(path) {
  const response = await fetch(publicUrl(path), { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`Failed to load ${path}: ${response.status}`);
  }
  return response.json();
}

function publicationTheme(item) {
  return item.theme || 'Other';
}

function createTextSpan(className, text) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}

function createMetadataChip(iconName, label) {
  const chip = document.createElement('span');
  chip.className = 'metadata-chip';
  chip.append(createIcon(iconName), document.createTextNode(label));
  return chip;
}

function buildPublicationCard(item) {
  const tile = document.createElement('a');
  tile.className = 'content-tile publication-tile';
  tile.href = item.link || '#';
  tile.target = '_blank';
  tile.rel = 'noopener';

  tile.append(createTextSpan('tile-title', item.title || 'Untitled publication'));
  if (item.author) {
    const authors = document.createElement('span');
    authors.className = 'tile-support';
    item.author.split(', ').forEach((name, index) => {
      if (index > 0) authors.append(document.createTextNode(', '));
      if (name === 'Zengrui Jin') {
        const self = document.createElement('strong');
        self.className = 'publication-author-self';
        self.textContent = name;
        authors.append(self);
      } else {
        authors.append(document.createTextNode(name));
      }
    });
    tile.append(authors);
  }

  if (item.venue || item.year || item.co_first_author) {
    const metadata = document.createElement('span');
    metadata.className = 'metadata-row';
    if (item.venue) metadata.append(createMetadataChip('auto-stories', item.venue));
    if (item.year) metadata.append(createMetadataChip('calendar-today', item.year));
    if (item.co_first_author) metadata.append(createMetadataChip('asterisk', 'Co-first author'));
    tile.append(metadata);
  }

  return tile;
}

function renderPublications(items, selectedTheme) {
  const list = document.querySelector('#publication-list');
  const filtered = items
    .filter((item) => publicationTheme(item) === selectedTheme)
    .sort((a, b) => Number(b.year) - Number(a.year));

  list.replaceChildren(...filtered.map(buildPublicationCard));
}

function renderPublicationFilters(items) {
  const filters = document.querySelector('#publication-filters');
  const themes = [...new Set(items.map(publicationTheme))];
  const defaultTheme = themes[0];
  const themeControl = document.createElement('md-outlined-segmented-button-set');
  themeControl.className = 'theme-segmented-button-set';

  const buttons = themes.map((theme) => {
    const button = document.createElement('md-outlined-segmented-button');
    button.setAttribute('label', theme);
    button.toggleAttribute('selected', theme === defaultTheme);
    return button;
  });

  themeControl.addEventListener('segmented-button-set-selection', (event) => {
    const list = document.querySelector('#publication-list');
    // A second selection can arrive mid-animation. Start from the height currently on screen.
    const startHeight = list.getBoundingClientRect().height;
    list.getAnimations().forEach((animation) => animation.cancel());

    renderPublications(items, themes[event.detail.index]);
    if (reducedMotion.matches) return;

    const endHeight = list.getBoundingClientRect().height;
    list.animate([
      { height: `${startHeight}px`, opacity: 0, overflow: 'hidden' },
      { height: `${endHeight}px`, opacity: 1, overflow: 'hidden' },
    ], { duration: 180, easing: 'cubic-bezier(.2,0,0,1)' });
  });

  themeControl.replaceChildren(...buttons);
  filters.replaceChildren(themeControl);
  renderPublications(items, defaultTheme);
}

function buildServiceCard(item) {
  const tile = document.createElement(item.link ? 'a' : 'div');
  tile.className = 'content-tile service-tile';
  if (item.link) {
    tile.href = item.link;
    tile.target = '_blank';
    tile.rel = 'noopener';
  }

  tile.append(createTextSpan('tile-title', item.organization));
  tile.append(createTextSpan('tile-support', item.role));
  if (item.location) tile.append(createTextSpan('service-location', item.location));
  tile.append(createTextSpan('service-year', item.year));

  return tile;
}

function renderServices(items) {
  const list = document.querySelector('#service-list');
  list.replaceChildren(...['Peer Review', 'Conference Organization'].map((category) => {
    const group = document.createElement('section');
    group.className = 'service-group';
    const heading = document.createElement('h3');
    heading.className = 'service-group-title';
    heading.textContent = category;
    group.append(heading, ...items
      .filter((item) => item.category === category)
      .sort((a, b) => Number(b.year) - Number(a.year))
      .map(buildServiceCard));
    return group;
  }));
}

function renderLoadError(containerSelector, message) {
  const container = document.querySelector(containerSelector);
  const error = document.createElement('div');
  error.className = 'content-tile';
  error.textContent = message;
  container.replaceChildren(error);
}

async function setupContent() {
  try {
    renderPublicationFilters(await loadJson('assets/texts/selected_pub_list.json'));
  } catch (error) {
    renderLoadError('#publication-list', error.message);
  }

  try {
    renderServices(await loadJson('assets/texts/academic_service_list.json'));
  } catch (error) {
    renderLoadError('#service-list', error.message);
  }
}

async function setupGallery(contentReady) {
  const wrapper = document.querySelector('#gallery-wrapper');
  const viewer = document.querySelector('#gallery-viewer');
  const viewerTitle = document.querySelector('#viewer-title');
  const viewerCanvas = document.querySelector('#viewer-canvas');
  const viewerImage = document.querySelector('#viewer-image');
  const viewerLoading = document.querySelector('#viewer-loading');
  const closeButton = document.querySelector('#viewer-close-button');

  let viewerZoom = 1;
  let viewerPanX = 0;
  let viewerPanY = 0;
  let previousPinchDistance = 0;
  let activeTile = null;
  // Closing the viewer or opening another photo invalidates any full-size image still decoding.
  let imageRequest = 0;
  let tileFrame;
  const viewerPointers = new Map();

  const constrainViewerPan = () => {
    const availableWidth = viewerCanvas.clientWidth;
    const availableHeight = viewerCanvas.clientHeight;
    const maxPanX = Math.max(0, ((viewerImage.offsetWidth * viewerZoom) - availableWidth) / 2);
    const maxPanY = Math.max(0, ((viewerImage.offsetHeight * viewerZoom) - availableHeight) / 2);
    viewerPanX = Math.min(maxPanX, Math.max(-maxPanX, viewerPanX));
    viewerPanY = Math.min(maxPanY, Math.max(-maxPanY, viewerPanY));
  };

  const updateViewerZoom = () => {
    constrainViewerPan();
    viewerImage.style.transform = `translate3d(${viewerPanX}px, ${viewerPanY}px, 0) scale(${viewerZoom})`;
    viewer.classList.toggle('is-zoomed', viewerZoom > 1);
  };

  const setViewerZoom = (zoom, origin) => {
    const nextZoom = Math.round(Math.min(4, Math.max(1, zoom)) * 100) / 100;
    if (origin && nextZoom !== viewerZoom) {
      const canvasRect = viewerCanvas.getBoundingClientRect();
      const originX = origin.x - canvasRect.left - (canvasRect.width / 2);
      const originY = origin.y - canvasRect.top - (canvasRect.height / 2);
      const zoomRatio = nextZoom / viewerZoom;
      viewerPanX = originX - ((originX - viewerPanX) * zoomRatio);
      viewerPanY = originY - ((originY - viewerPanY) * zoomRatio);
    }
    viewerZoom = nextZoom;
    if (viewerZoom === 1) {
      viewerPanX = 0;
      viewerPanY = 0;
    }
    updateViewerZoom();
  };

  const resetViewerZoom = () => {
    viewerZoom = 1;
    viewerPanX = 0;
    viewerPanY = 0;
    previousPinchDistance = 0;
    viewerPointers.clear();
    viewer.classList.remove('is-panning');
    updateViewerZoom();
  };

  const finishLoading = () => {
    viewerCanvas.setAttribute('aria-busy', 'false');
    viewerLoading.hidden = true;
  };

  window.addEventListener('resize', updateViewerZoom);

  viewerCanvas?.addEventListener('wheel', (event) => {
    event.preventDefault();
    const sensitivity = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? 0.002 : 0.04;
    setViewerZoom(viewerZoom - (event.deltaY * sensitivity), { x: event.clientX, y: event.clientY });
  }, { passive: false });

  viewerCanvas?.addEventListener('dblclick', (event) => {
    setViewerZoom(viewerZoom > 1 ? 1 : 2, { x: event.clientX, y: event.clientY });
  });

  viewerCanvas?.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'mouse' && viewerZoom <= 1) return;
    viewerPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    viewerCanvas.setPointerCapture(event.pointerId);
    if (viewerPointers.size === 1 && viewerZoom > 1) viewer.classList.add('is-panning');
    if (viewerPointers.size === 2) {
      const [firstPointer, secondPointer] = [...viewerPointers.values()];
      previousPinchDistance = Math.hypot(
        secondPointer.x - firstPointer.x,
        secondPointer.y - firstPointer.y,
      );
    }
  });

  viewerCanvas?.addEventListener('pointermove', (event) => {
    const previousPointer = viewerPointers.get(event.pointerId);
    if (!previousPointer) return;
    viewerPointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (viewerPointers.size >= 2) {
      viewer.classList.add('is-panning');
      const [firstPointer, secondPointer] = [...viewerPointers.values()];
      const pinchDistance = Math.hypot(
        secondPointer.x - firstPointer.x,
        secondPointer.y - firstPointer.y,
      );
      if (previousPinchDistance > 0) {
        setViewerZoom(viewerZoom * (pinchDistance / previousPinchDistance), {
          x: (firstPointer.x + secondPointer.x) / 2,
          y: (firstPointer.y + secondPointer.y) / 2,
        });
      }
      previousPinchDistance = pinchDistance;
      return;
    }

    if (viewerZoom <= 1) return;
    viewerPanX += event.clientX - previousPointer.x;
    viewerPanY += event.clientY - previousPointer.y;
    updateViewerZoom();
  });

  const stopViewerPan = (event) => {
    if (!viewerPointers.has(event.pointerId)) return;
    viewerPointers.delete(event.pointerId);
    if (viewerPointers.size < 2) previousPinchDistance = 0;
    viewer.classList.toggle('is-panning', viewerPointers.size === 1 && viewerZoom > 1);
  };

  viewerCanvas?.addEventListener('pointerup', stopViewerPan);
  viewerCanvas?.addEventListener('pointercancel', stopViewerPan);

  const getTileFrame = (dialog) => {
    const tile = activeTile.getBoundingClientRect();
    const thumbnail = activeTile.querySelector('img').getBoundingClientRect();
    const canvas = viewerCanvas.getBoundingClientRect();
    const box = dialog.getBoundingClientRect();
    const scale = Math.max(thumbnail.width / canvas.width, thumbnail.height / canvas.height);
    const centerX = canvas.left - box.left + canvas.width / 2;
    const centerY = canvas.top - box.top + canvas.height / 2;
    const x = tile.left + tile.width / 2 - box.left - centerX * scale;
    const y = tile.top + tile.height / 2 - box.top - centerY * scale;

    // Match the thumbnail's centered cover crop inside the full dialog.
    const halfWidth = tile.width / (2 * scale);
    const halfHeight = tile.height / (2 * scale);
    const top = centerY - halfHeight;
    const right = box.width - centerX - halfWidth;
    const bottom = box.height - centerY - halfHeight;
    const left = centerX - halfWidth;
    const radius = Number.parseFloat(getComputedStyle(activeTile).borderRadius) / scale;
    return {
      transformOrigin: 'top left',
      transform: `translate3d(${x}px, ${y}px, 0) scale(${scale})`,
      clipPath: `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`,
    };
  };

  const getViewerAnimation = (opening) => {
    if (reducedMotion.matches) return {};
    const dialog = viewer.shadowRoot.querySelector('dialog');
    const style = getComputedStyle(dialog);
    // If Close interrupts opening, animate back from the dialog's current transform and crop.
    const openingProgress = opening ? null : dialog.getAnimations()[0]?.effect.getComputedTiming().progress;
    const interrupted = openingProgress != null;
    if (!interrupted) tileFrame = getTileFrame(dialog);
    const dialogFrame = {
      transformOrigin: 'top left',
      transform: interrupted ? style.transform : 'translate3d(0, 0, 0) scale(1)',
      clipPath: interrupted ? style.clipPath : `inset(0px round ${style.borderRadius})`,
    };
    const timing = {
      duration: opening ? 360 : 260 * (openingProgress ?? 1),
      easing: opening ? 'cubic-bezier(.2,0,.2,1)' : 'cubic-bezier(.35,0,.25,1)',
    };
    if (!opening && (viewerZoom !== 1 || viewerImage.getAnimations().length)) {
      viewerImage.animate([
        { transform: getComputedStyle(viewerImage).transform },
        { transform: 'none' },
      ], { ...timing, fill: 'forwards' });
    }
    const frames = opening ? [tileFrame, dialogFrame] : [dialogFrame, tileFrame];
    const scrim = viewer.shadowRoot.querySelector('.scrim');
    return {
      dialog: [[frames, timing]],
      scrim: [[
        opening ? [{ opacity: 0 }, { opacity: 0.32 }] : [{ opacity: getComputedStyle(scrim).opacity }, { opacity: 0 }],
        opening ? { ...timing, easing: 'linear' } : timing,
      ]],
    };
  };

  viewer.getOpenAnimation = () => getViewerAnimation(true);
  viewer.getCloseAnimation = () => getViewerAnimation(false);

  const loadFullImage = async (src, request, opened) => {
    const fullImage = new Image();
    fullImage.src = src;
    try {
      await Promise.all([fullImage.decode(), opened]);
    } catch {
      if (request === imageRequest) finishLoading();
      return;
    }
    if (request !== imageRequest) return;
    viewerImage.src = src;
    finishLoading();
  };

  closeButton?.addEventListener('click', () => viewer.close());
  viewer?.addEventListener('opened', () => {
    viewerLoading.hidden = viewerCanvas.getAttribute('aria-busy') !== 'true';
  });
  viewer?.addEventListener('close', (event) => {
    if (viewer.classList.contains('is-closing')) {
      event.preventDefault();
      return;
    }
    viewer.classList.add('is-closing');
    imageRequest += 1;
    finishLoading();
  });
  viewer?.addEventListener('closed', () => {
    viewer.classList.remove('is-closing');
    viewerImage.getAnimations().forEach((animation) => animation.cancel());
    resetViewerZoom();
    finishLoading();
    viewerImage.removeAttribute('src');
    activeTile?.classList.remove('is-viewing');
    activeTile = null;
  });

  const tiles = galleryItems.map((item, index) => {
    const button = document.createElement('button');
    button.className = 'gallery-tile';
    if (index === 0) button.classList.add('gallery-tile-featured');
    button.type = 'button';
    button.setAttribute('aria-label', `Open full image for ${item.title}`);
    button.addEventListener('click', () => {
      activeTile = button;
      activeTile.classList.add('is-viewing');
      resetViewerZoom();
      viewerCanvas.setAttribute('aria-busy', 'true');
      viewerTitle.textContent = item.title;
      viewerImage.alt = `Polaroid photo from ${item.title}`;
      viewerImage.width = item.width;
      viewerImage.height = item.height;
      viewer.style.setProperty('--viewer-image-aspect', item.width / item.height);
      viewerImage.src = image.dataset.src;
      const request = ++imageRequest;
      const opened = viewer.show();
      loadFullImage(publicUrl(item.full), request, opened);
    });

    const image = document.createElement('img');
    image.dataset.src = publicUrl(item.image);
    image.alt = `Polaroid photo from ${item.title}`;
    image.decoding = 'async';
    image.width = item.width;
    image.height = item.height;

    const label = document.createElement('span');
    label.className = 'gallery-tile-label';
    label.textContent = item.title;

    button.append(image, label);
    return button;
  });

  wrapper.replaceChildren(...tiles);

  // Publications and services load above the gallery and can move it several screens down.
  await contentReady;
  const thumbnailObserver = new IntersectionObserver((entries, observer) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.src = target.dataset.src;
      observer.unobserve(target);
    }
  }, { rootMargin: '600px 0px' });
  wrapper.querySelectorAll('img').forEach((image) => thumbnailObserver.observe(image));
}

setupZoomLock();
setupAnalytics();
setupTopAppBarElevation();
setupProfileLinks();
setupEmailCopy();
const contentReady = setupContent();
setupGallery(contentReady);

const footer = document.querySelector('.site-footer');
if (footer) {
  footer.textContent = `Last edited on ${__LAST_EDITED__}.`;
}
