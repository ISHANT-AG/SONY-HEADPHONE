/**
 * Sony WH-1000XM6 Scrollytelling Engine
 * Authored by World-Class Creative Developer
 * Features: Progressive preloading, frame interpolation (lerp), dynamic color sampling, and sync'd overlays.
 */

// Configuration Constants
const TOTAL_FRAMES = 240;
const FRAME_WIDTH = 1920;
const FRAME_HEIGHT = 1080;
const LERP_COEFFICIENT = 0.08; // Inertia coefficient (lower is smoother/slower)

// Story Beat Centers (Scroll progress centers)
const BEATS = [
  { id: 'overview', center: 0.00, navLink: 'Overview' },
  { id: 'technology', center: 0.25, navLink: 'Technology' },
  { id: 'noise-cancelling', center: 0.50, navLink: 'Noise Cancelling' },
  { id: 'sound', center: 0.75, navLink: 'Technology' }, // Both acoustics & sound under Technology
  { id: 'buy', center: 1.00, navLink: 'Specs' }       // Buy CTA triggers at end
];

// App State Variables
const imagesCache = {};
let loadedSparseCount = 0;
let loadedTotalCount = 0;
let isFirstPhaseComplete = false;

// Scroll Interpolation States
let currentScrollProgress = 0;
let targetScrollProgress = 0;
let currentFrameIndex = 1;
let lastRenderedFrameIndex = -1;

// Elements caching
let canvas, ctx;
let preloader, progressBar, progressPercentage, statusText;
let navbar, navLinks;
let ambientGlow;

// Helper to construct zero-padded image URLs
function getFrameUrl(index) {
  const paddedIndex = String(index).padStart(3, '0');
  // Folder name contains spaces; Vite serves static files directly from root.
  // Space is encoded as %20.
  return `/eXPLODED%20VIEW%20OF%20HEADPHONE%20SONY/ezgif-frame-${paddedIndex}.jpg`;
}

// Initialise the page
window.addEventListener('DOMContentLoaded', () => {
  initElements();
  setupCanvas();
  startLoadingSequence();
  setupScrollListeners();
  startRenderLoop();
});

function initElements() {
  canvas = document.getElementById('scroll-canvas');
  ctx = canvas.getContext('2d');
  
  preloader = document.getElementById('preloader');
  progressBar = document.getElementById('preloader-progress-bar');
  progressPercentage = document.getElementById('preloader-percentage');
  statusText = document.getElementById('preloader-status');
  
  navbar = document.getElementById('navbar');
  navLinks = document.querySelectorAll('.nav-link');
  ambientGlow = document.getElementById('ambient-glow');
}

// Adjust canvas resolution for high-DPI screens
function setupCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);
  
  window.addEventListener('resize', () => {
    const dprResize = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dprResize;
    canvas.height = window.innerHeight * dprResize;
    ctx.scale(dprResize, dprResize);
    drawFrame(Math.round(currentFrameIndex));
  });
}

// Progressive Loading Sequence
function startLoadingSequence() {
  // Generate list of sparse frames for Phase 1
  // Load first 15 frames consecutively for a smooth intro, and then every 4th frame across the rest
  const sparseFrames = new Set();
  
  for (let i = 1; i <= 15; i++) {
    sparseFrames.add(i);
  }
  for (let i = 16; i <= TOTAL_FRAMES; i += 4) {
    sparseFrames.add(i);
  }
  // Make sure the last frame is also loaded in Phase 1
  sparseFrames.add(TOTAL_FRAMES);

  const sparseArray = Array.from(sparseFrames);
  const totalSparseCount = sparseArray.length;

  statusText.textContent = "Re-engineering acoustic seals...";

  // Load Phase 1 (Essential/Sparse) frames
  let sparseLoaded = 0;
  sparseArray.forEach((frameIdx) => {
    loadImage(frameIdx, (success, img) => {
      sparseLoaded++;
      loadedSparseCount = sparseLoaded;
      
      // Update preloader UI
      const percent = Math.min(100, Math.round((sparseLoaded / totalSparseCount) * 100));
      progressBar.style.width = `${percent}%`;
      progressPercentage.textContent = `${percent}%`;

      if (sparseLoaded === 1) {
        // Dynamically sample the background color of the first frame
        // to blend the web page perfectly
        applySampledBackground(img);
      }

      // Dynamic preloader text updates
      if (percent > 30 && percent < 60) {
        statusText.textContent = "Deploying V3 noise processors...";
      } else if (percent >= 60 && percent < 90) {
        statusText.textContent = "Aligning multi-microphone arrays...";
      } else if (percent >= 90) {
        statusText.textContent = "Reassembling headphones...";
      }

      if (sparseLoaded === totalSparseCount && !isFirstPhaseComplete) {
        completeFirstPhase();
      }
    });
  });
}

// Triggered when sparse frames are fully loaded
function completeFirstPhase() {
  isFirstPhaseComplete = true;
  
  // Fade out preloader
  preloader.classList.add('fade-out');
  
  // Render the initial hero frame
  drawFrame(1);
  
  // Trigger secondary load for all remaining frames in the background
  loadRemainingFrames();
}

// Background loading of remaining frames
function loadRemainingFrames() {
  const unloadedIndices = [];
  for (let i = 1; i <= TOTAL_FRAMES; i++) {
    if (!imagesCache[i]) {
      unloadedIndices.push(i);
    }
  }

  // Load sequentially or in small batches in background to not block network thread
  let currentIndex = 0;
  
  function loadNext() {
    if (currentIndex >= unloadedIndices.length) {
      console.log('Background preload complete: All 240 frames loaded.');
      return;
    }
    
    const frameIdx = unloadedIndices[currentIndex];
    loadImage(frameIdx, () => {
      loadedTotalCount = Object.keys(imagesCache).length;
      currentIndex++;
      // Queue next frame load
      requestAnimationFrame(loadNext);
    });
  }
  
  // Start the background loader
  loadNext();
}

// Loading worker helper
function loadImage(index, callback) {
  if (imagesCache[index]) {
    callback(true, imagesCache[index]);
    return;
  }
  
  const img = new Image();
  img.src = getFrameUrl(index);
  
  img.onload = () => {
    imagesCache[index] = img;
    callback(true, img);
  };
  
  img.onerror = () => {
    console.error(`Failed to load image frame: ${index} at url: ${img.src}`);
    callback(false, null);
  };
}

// Dynamically extracts the background color from coordinates (10, 10) of the first frame
function applySampledBackground(image) {
  try {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 20;
    tempCanvas.height = 20;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.drawImage(image, 0, 0, 20, 20);
    
    // Read pixel close to top-left corner
    const pixelData = tempCtx.getImageData(5, 5, 1, 1).data;
    const r = pixelData[0];
    const g = pixelData[1];
    const b = pixelData[2];
    
    // Hex string formatting
    const hex = "#" + [r, g, b].map(x => {
      const hexStr = x.toString(16);
      return hexStr.length === 1 ? "0" + hexStr : hexStr;
    }).join("");
    
    console.log(`Dynamically sampled background color: ${hex}`);
    
    // Overwrite the CSS custom property on document element
    document.documentElement.style.setProperty('--bg-primary', hex);
    document.body.style.backgroundColor = hex;
    
    // Update subtle secondary/overlay bg references
    const hexSecondary = "#" + [
      Math.max(0, r + 4),
      Math.max(0, g + 4),
      Math.max(0, b + 6)
    ].map(x => {
      const hexStr = x.toString(16);
      return hexStr.length === 1 ? "0" + hexStr : hexStr;
    }).join("");
    document.documentElement.style.setProperty('--bg-secondary', hexSecondary);
    
  } catch (error) {
    console.warn("Unable to sample background color. Using fallback charcoal #050505.", error);
  }
}

// Scroll Tracking Listeners
function setupScrollListeners() {
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const maxScrollY = document.documentElement.scrollHeight - window.innerHeight;
    
    // Calculate scroll progress ratio (0 to 1)
    if (maxScrollY > 0) {
      targetScrollProgress = scrollY / maxScrollY;
    } else {
      targetScrollProgress = 0;
    }
    
    // Print scroll diagnostic logging
    console.log(`[Scroll Diagnostic] ScrollY: ${scrollY}px, MaxScrollY: ${maxScrollY}px, Progress: ${(targetScrollProgress * 100).toFixed(1)}%`);
    
    // Handle Navbar Glassmorphism effect trigger
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// Continuous Render Loop for Inertial Animation (Lerping)
function startRenderLoop() {
  function update() {
    if (isFirstPhaseComplete) {
      // Smoothly interpolate the scroll progress (Inertia effect)
      currentScrollProgress += (targetScrollProgress - currentScrollProgress) * LERP_COEFFICIENT;
      
      // Avoid tiny sub-pixel updates once very close
      if (Math.abs(targetScrollProgress - currentScrollProgress) < 0.0001) {
        currentScrollProgress = targetScrollProgress;
      }
      
      // Map progress to frame index (1 to 240)
      // progress 0.0 -> 0.85 disassembles: frames 1 -> 240
      // progress 0.85 -> 1.00 reassembles: frames 240 -> 1
      let targetFrame = 1;
      if (currentScrollProgress <= 0.85) {
        const ratio = currentScrollProgress / 0.85;
        targetFrame = Math.round(1 + ratio * 239);
      } else {
        const ratio = (currentScrollProgress - 0.85) / 0.15;
        targetFrame = Math.round(240 - ratio * 239);
      }
      targetFrame = Math.max(1, Math.min(TOTAL_FRAMES, targetFrame));
      currentFrameIndex = targetFrame;
      
      // Redraw canvas if frame changes
      if (Math.round(currentFrameIndex) !== lastRenderedFrameIndex) {
        drawFrame(Math.round(currentFrameIndex));
        lastRenderedFrameIndex = Math.round(currentFrameIndex);
      }
      
      // Update narrative text overlays and navbar links based on smoothed progress
      updateStoryBeats(currentScrollProgress);
    }
    
    requestAnimationFrame(update);
  }
  
  requestAnimationFrame(update);
}

// Finds the nearest loaded frame to prevent visual flicker or blank canvas
function getNearestLoadedImage(index) {
  if (imagesCache[index]) {
    return imagesCache[index];
  }
  
  // Search left and right directions
  let step = 1;
  while (step < TOTAL_FRAMES) {
    // Try left
    const leftIdx = index - step;
    if (leftIdx >= 1 && imagesCache[leftIdx]) {
      return imagesCache[leftIdx];
    }
    
    // Try right
    const rightIdx = index + step;
    if (rightIdx <= TOTAL_FRAMES && imagesCache[rightIdx]) {
      return imagesCache[rightIdx];
    }
    
    step++;
  }
  
  return null;
}

// Canvas Drawing Engine with "Contain" aspect-ratio calculation
function drawFrame(index) {
  const img = getNearestLoadedImage(index);
  if (!img) return;
  
  const canvasDisplayWidth = window.innerWidth;
  const canvasDisplayHeight = window.innerHeight;
  
  // Clear canvas
  ctx.clearRect(0, 0, canvasDisplayWidth, canvasDisplayHeight);
  
  // Aspect ratio calculations (16:9)
  const imgRatio = FRAME_WIDTH / FRAME_HEIGHT;
  const canvasRatio = canvasDisplayWidth / canvasDisplayHeight;
  
  let drawWidth, drawHeight;
  
  if (canvasRatio > imgRatio) {
    // Viewport is wider than image (landscape/desktop)
    drawHeight = canvasDisplayHeight;
    drawWidth = canvasDisplayHeight * imgRatio;
  } else {
    // Viewport is narrower than image (portrait/mobile)
    drawWidth = canvasDisplayWidth;
    drawHeight = canvasDisplayWidth / imgRatio;
  }
  
  // Apply a subtle scale adjust (e.g. 90% of bounding box) to leave clean negative margins
  const scaleAdjustment = 0.88;
  drawWidth *= scaleAdjustment;
  drawHeight *= scaleAdjustment;
  
  // Center coordinates
  const x = (canvasDisplayWidth - drawWidth) / 2;
  const y = (canvasDisplayHeight - drawHeight) / 2;
  
  // Draw scaled image centered
  ctx.drawImage(img, x, y, drawWidth, drawHeight);
}

// Sync narrative texts and active navbar link styling with the interpolated progress
function updateStoryBeats(progress) {
  let activeBeatId = null;
  let minDiff = Infinity;
  let activeNavName = 'Overview';
  
  BEATS.forEach((beat) => {
    const beatElement = document.getElementById(beat.id);
    if (!beatElement) return;
    
    // Normalized distance: t = 0 at center, -1 at previous beat, 1 at next beat
    const diff = progress - beat.center;
    const t = diff / 0.25;
    
    // Calculate opacity
    let opacity = 0;
    const absT = Math.abs(t);
    if (absT <= 0.2) {
      opacity = 1;
    } else if (absT < 0.7) {
      opacity = (0.7 - absT) / 0.5;
    }
    
    // Parallax slide-up offset
    const yOffset = -t * 50; 
    
    // Apply styling properties dynamically to achieve perfect smoothness
    beatElement.style.opacity = opacity;
    beatElement.style.transform = `translateY(${yOffset}px)`;
    
    // Track closest beat to viewport center
    if (absT < minDiff) {
      minDiff = absT;
      activeBeatId = beat.id;
      activeNavName = beat.navLink;
    }
    
    if (absT < 0.5) {
      beatElement.classList.add('active');
    } else {
      beatElement.classList.remove('active');
    }
  });

  // Highlight active navbar link
  navLinks.forEach((link) => {
    if (link.textContent.trim().toLowerCase() === activeNavName.toLowerCase()) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Dynamic ambient glow styling matching active beats
  if (activeBeatId === 'beat-1') {
    ambientGlow.style.background = 'radial-gradient(circle, rgba(0, 80, 255, 0.08) 0%, rgba(0, 214, 255, 0.03) 40%, rgba(5, 5, 5, 0) 70%)';
  } else if (activeBeatId === 'beat-3') {
    ambientGlow.style.background = 'radial-gradient(circle, rgba(0, 214, 255, 0.1) 0%, rgba(0, 80, 255, 0.02) 50%, rgba(5, 5, 5, 0) 75%)';
  } else if (activeBeatId === 'beat-5') {
    ambientGlow.style.background = 'radial-gradient(circle, rgba(0, 80, 255, 0.12) 0%, rgba(0, 214, 255, 0.05) 45%, rgba(5, 5, 5, 0) 70%)';
  } else {
    ambientGlow.style.background = 'radial-gradient(circle, rgba(0, 80, 255, 0.07) 0%, rgba(0, 214, 255, 0.02) 45%, rgba(5, 5, 5, 0) 70%)';
  }
}
