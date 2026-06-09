'use strict';

// ===========================
// State
// ===========================
const state = {
    originalFile: null,
    originalDataUrl: null,
    processedDataUrl: null,
    selectedStyle: 'modern',
    selectedFilter: 'contrast(1.1) saturate(0.9) brightness(1.06)',
    sliderPosition: 50,
    apiEndpoint: localStorage.getItem('ps_endpoint') || '',
    apiKey: sessionStorage.getItem('ps_key') || '',
};

// ===========================
// Furniture presets
// ===========================
const PRESETS = {
    living: 'Moderní gauč v šedé barvě, konferenční stolek z dubového dřeva, koberec s jemným vzorem, stojací lampa, TV konzole, dekorativní polštáře',
    bedroom: 'Manželská postel s čalouněným čelem, dva noční stolky, šatní skříň, toaletní stolek, plnohodnotné zrcadlo, dekorativní svítidla',
    dining: 'Jídelní stůl pro 6 osob, designové jídelní židle, závěsné svítidlo nad stolem, příborník, dekorativní vázy, obraz na stěně',
    office: 'Psací stůl, ergonomická kancelářská židle, knihovna, nástěnné police, lampička na stůl, rostliny, organizér na stůl',
    empty: 'Prázdná místnost bez jakéhokoliv nábytku a vybavení, čisté prázdné stěny a podlaha',
};

// ===========================
// DOM refs
// ===========================
const $  = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

const uploadZone    = $('uploadZone');
const fileInput     = $('fileInput');
const browseBtn     = $('browseBtn');
const uploadPreview = $('uploadPreview');
const previewImg    = $('previewImg');
const fileName      = $('fileName');
const fileSize      = $('fileSize');
const continueBtn   = $('continueBtn');
const changePhotoBtn = $('changePhotoBtn');
const configPreview  = $('configPreviewImg');
const styleGrid      = $('styleGrid');
const customStyleGroup = $('customStyleGroup');
const styleDescription = $('styleDescription');
const furnitureDescription = $('furnitureDescription');
const generateBtn    = $('generateBtn');
const settingsBtn    = $('settingsBtn');
const settingsModal  = $('settingsModal');
const settingsClose  = $('settingsClose');
const apiEndpointInput = $('apiEndpoint');
const apiKeyInput    = $('apiKey');
const saveSettingsBtn = $('saveSettings');
const clearSettingsBtn = $('clearSettings');
const processingTitle  = $('processingTitle');
const processingStatus = $('processingStatus');
const progressFill     = $('progressFill');
const ringProgress     = $('ringProgress');
const comparisonContainer = $('comparisonContainer');
const comparisonBefore = $('comparisonBefore');
const comparisonAfter  = $('comparisonAfter');
const afterLayer       = $('afterLayer');
const comparisonDivider = $('comparisonDivider');
const labelLeft        = $('labelLeft');
const labelRight       = $('labelRight');
const downloadBeforeBtn = $('downloadBeforeBtn');
const downloadAfterBtn  = $('downloadAfterBtn');
const restartBtn        = $('restartBtn');

// ===========================
// Step navigation
// ===========================
function goToSection(n) {
    $$('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(`section${['Upload','Configure','Processing','Results'][n-1]}`).classList.add('active');

    $$('.step').forEach((s, i) => {
        s.classList.remove('active', 'done');
        if (i + 1 < n) s.classList.add('done');
        else if (i + 1 === n) s.classList.add('active');
    });

    $$('.step.done .step-circle').forEach(c => {
        c.innerHTML = `<svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>`;
    });
    $$('.step:not(.done) .step-circle').forEach((c, i) => {
        const stepNum = [...$$('.step')].findIndex(s => s.contains(c)) + 1;
        c.textContent = stepNum;
    });
}

// ===========================
// Upload
// ===========================
uploadZone.addEventListener('dragover', e => {
    e.preventDefault();
    uploadZone.classList.add('drag-over');
});

uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('drag-over'));

uploadZone.addEventListener('drop', e => {
    e.preventDefault();
    uploadZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
});

browseBtn.addEventListener('click', e => {
    e.stopPropagation();
    fileInput.click();
});

uploadZone.addEventListener('click', () => fileInput.click());

fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) handleFile(fileInput.files[0]);
});

function handleFile(file) {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
        alert('Podporované formáty: JPG, PNG, WebP');
        return;
    }
    if (file.size > 20 * 1024 * 1024) {
        alert('Maximální velikost souboru je 20 MB');
        return;
    }

    state.originalFile = file;
    const reader = new FileReader();
    reader.onload = e => {
        state.originalDataUrl = e.target.result;
        previewImg.src = state.originalDataUrl;
        configPreview.src = state.originalDataUrl;
        fileName.textContent = file.name;
        fileSize.textContent = formatFileSize(file.size);
        uploadPreview.classList.remove('hidden');
    };
    reader.readAsDataURL(file);
}

function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

continueBtn.addEventListener('click', () => {
    if (!state.originalDataUrl) return;
    goToSection(2);
});

changePhotoBtn.addEventListener('click', () => {
    state.originalFile = null;
    state.originalDataUrl = null;
    uploadPreview.classList.add('hidden');
    fileInput.value = '';
    goToSection(1);
});

// ===========================
// Style selection
// ===========================
styleGrid.addEventListener('click', e => {
    const card = e.target.closest('.style-card');
    if (!card) return;
    $$('.style-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    state.selectedStyle = card.dataset.style;
    state.selectedFilter = card.dataset.filter || '';
    customStyleGroup.style.display = state.selectedStyle === 'custom' ? 'block' : 'none';
});

// ===========================
// Furniture presets
// ===========================
$$('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const text = PRESETS[btn.dataset.preset] || '';
        furnitureDescription.value = text;
        furnitureDescription.dispatchEvent(new Event('input'));
    });
});

// ===========================
// Generate
// ===========================
generateBtn.addEventListener('click', async () => {
    if (!state.originalDataUrl) return;
    goToSection(3);
    try {
        const result = await processImage();
        state.processedDataUrl = result;
        showResults();
    } catch (err) {
        console.error('Processing error:', err);
        alert('Chyba při zpracování: ' + err.message);
        goToSection(2);
    }
});

async function processImage() {
    const furniture = furnitureDescription.value.trim();
    const styleDesc = styleDescription.value.trim();
    const sliderMode = document.querySelector('[name="sliderMode"]:checked').value;

    // Build the instruction prompt
    const prompt = buildPrompt(styleDesc, furniture, sliderMode);

    // Try API if configured
    if (state.apiEndpoint) {
        return await callAPI(prompt);
    }

    // Demo mode: canvas filter transformation
    return await applyDemoProcessing();
}

function buildPrompt(styleDesc, furniture, sliderMode) {
    const style = styleDesc || getStyleLabel(state.selectedStyle);
    const furnitureText = furnitureDescription.value.trim();

    if (sliderMode === 'empty-staged') {
        return `Prázdná místnost, virtuální staging: ${furnitureText ? 'přidej ' + furnitureText : 'přidej moderní nábytek'}. Styl: ${style}. Fotografická kvalita, realistické osvětlení.`;
    }
    return `Uprav fotografii místnosti: styl ${style}${furnitureText ? ', vybavení: ' + furnitureText : ''}. Zachovej architekturu, vylepši osvětlení a barevné ladění.`;
}

function getStyleLabel(style) {
    const labels = { modern:'moderní', scandinavian:'skandinávský', luxury:'luxusní', industrial:'průmyslový', classic:'klasický', minimalist:'minimalistický', bohemian:'bohémský', custom:'vlastní' };
    return labels[style] || style;
}

async function callAPI(prompt) {
    updateProgress(10, 'Odesílám fotografii na server...');

    const base64 = state.originalDataUrl.split(',')[1];
    const body = JSON.stringify({
        image: base64,
        prompt,
        style: state.selectedStyle,
        furniture: furnitureDescription.value.trim(),
    });

    const headers = { 'Content-Type': 'application/json' };
    if (state.apiKey) headers['Authorization'] = `Bearer ${state.apiKey}`;

    const response = await fetch(state.apiEndpoint, {
        method: 'POST',
        headers,
        body,
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`API chyba ${response.status}: ${text}`);
    }

    updateProgress(90, 'Zpracovávám výsledek...');
    const data = await response.json();

    // Expected: { image: "data:image/...;base64,..." } or { url: "https://..." }
    if (data.image) return data.image;
    if (data.url) {
        const imgRes = await fetch(data.url);
        const blob = await imgRes.blob();
        return await blobToDataUrl(blob);
    }
    throw new Error('Neočekávaný formát odpovědi API');
}

function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = e => resolve(e.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

async function applyDemoProcessing() {
    const steps = [
        [15, 'Analyzuji obsah fotografie...'],
        [35, 'Aplikuji fotografický styl...'],
        [55, 'Generuji vybavení místnosti...'],
        [75, 'Dolaďuji osvětlení a barvy...'],
        [90, 'Finalizuji výsledek...'],
    ];

    for (const [pct, msg] of steps) {
        await delay(600 + Math.random() * 400);
        updateProgress(pct, msg);
    }

    const filter = state.selectedFilter || 'contrast(1.05) saturate(1.0) brightness(1.0)';
    const result = await applyCanvasFilter(state.originalDataUrl, filter);
    updateProgress(100, 'Hotovo!');
    await delay(400);
    return result;
}

function delay(ms) {
    return new Promise(r => setTimeout(r, ms));
}

function updateProgress(pct, msg) {
    progressFill.style.width = pct + '%';
    processingStatus.textContent = msg;
    // SVG ring: circumference = 2 * PI * 42 ≈ 264
    const offset = 264 - (264 * pct / 100);
    ringProgress.style.strokeDashoffset = offset;
}

function applyCanvasFilter(dataUrl, filter) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width  = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');

            if (filter && ctx.filter !== undefined) {
                ctx.filter = filter;
            }
            ctx.drawImage(img, 0, 0);

            // Extra: subtle vignette overlay for demo
            if (filter) {
                ctx.filter = 'none';
                const grad = ctx.createRadialGradient(
                    canvas.width/2, canvas.height/2, canvas.width*0.3,
                    canvas.width/2, canvas.height/2, canvas.width*0.75
                );
                grad.addColorStop(0, 'rgba(0,0,0,0)');
                grad.addColorStop(1, 'rgba(0,0,0,0.18)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = reject;
        img.src = dataUrl;
    });
}

// ===========================
// Results & Comparison Slider
// ===========================
function showResults() {
    const sliderMode = document.querySelector('[name="sliderMode"]:checked').value;

    if (sliderMode === 'empty-staged') {
        labelLeft.textContent  = 'PRÁZDNÁ';
        labelRight.textContent = 'ZAŘÍZENÁ';
    } else {
        labelLeft.textContent  = 'PŘED';
        labelRight.textContent = 'PO';
    }

    comparisonBefore.src = state.originalDataUrl;
    comparisonAfter.src  = state.processedDataUrl;

    // Reset slider to center
    state.sliderPosition = 50;
    applySliderPosition(50);

    goToSection(4);

    // Wait for images to load then init slider
    Promise.all([
        waitForImage(comparisonBefore),
        waitForImage(comparisonAfter),
    ]).then(initComparisonHeight);
}

function waitForImage(img) {
    if (img.complete) return Promise.resolve();
    return new Promise(r => { img.onload = r; img.onerror = r; });
}

function initComparisonHeight() {
    const img = comparisonBefore;
    const ratio = img.naturalHeight / img.naturalWidth;
    const containerWidth = comparisonContainer.offsetWidth;
    comparisonContainer.style.height = Math.round(containerWidth * ratio) + 'px';
}

window.addEventListener('resize', () => {
    if (state.processedDataUrl) initComparisonHeight();
});

// Comparison slider drag
let isDragging = false;

comparisonDivider.addEventListener('mousedown', startDrag);
comparisonContainer.addEventListener('mousedown', startDrag);
comparisonDivider.addEventListener('touchstart', startDrag, { passive: false });
comparisonContainer.addEventListener('touchstart', startDrag, { passive: false });

document.addEventListener('mousemove', onDrag);
document.addEventListener('touchmove', onDrag, { passive: false });
document.addEventListener('mouseup', stopDrag);
document.addEventListener('touchend', stopDrag);

function getClientX(e) {
    return e.touches ? e.touches[0].clientX : e.clientX;
}

function startDrag(e) {
    isDragging = true;
    onDrag(e);
    e.preventDefault();
}

function onDrag(e) {
    if (!isDragging) return;
    const rect = comparisonContainer.getBoundingClientRect();
    const x = getClientX(e) - rect.left;
    const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
    state.sliderPosition = pct;
    applySliderPosition(pct);
    e.preventDefault();
}

function stopDrag() {
    isDragging = false;
}

function applySliderPosition(pct) {
    comparisonDivider.style.left = pct + '%';
    afterLayer.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
}

// Keyboard control for slider
document.addEventListener('keydown', e => {
    if (!state.processedDataUrl) return;
    if (e.key === 'ArrowLeft') {
        state.sliderPosition = Math.max(0, state.sliderPosition - 2);
        applySliderPosition(state.sliderPosition);
    } else if (e.key === 'ArrowRight') {
        state.sliderPosition = Math.min(100, state.sliderPosition + 2);
        applySliderPosition(state.sliderPosition);
    }
});

// ===========================
// Download
// ===========================
downloadBeforeBtn.addEventListener('click', () => downloadImage(state.originalDataUrl, 'original'));
downloadAfterBtn.addEventListener('click',  () => downloadImage(state.processedDataUrl, 'staged'));

async function downloadImage(dataUrl, suffix) {
    const format  = document.querySelector('[name="dlFormat"]:checked').value;
    const quality = parseFloat(document.querySelector('[name="dlQuality"]:checked').value);

    let blob;
    if (format === 'webp' || quality < 1.0) {
        blob = await convertImage(dataUrl, format, quality);
    } else {
        blob = await dataUrlToBlob(dataUrl);
    }

    const ext  = format === 'webp' ? 'webp' : 'png';
    const name = `photo-stager-${suffix}-${Date.now()}.${ext}`;
    triggerDownload(blob, name);
}

function convertImage(dataUrl, format, quality) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width  = img.naturalWidth;
            canvas.height = img.naturalHeight;
            canvas.getContext('2d').drawImage(img, 0, 0);
            const mimeType = format === 'webp' ? 'image/webp' : 'image/png';
            canvas.toBlob(resolve, mimeType, quality);
        };
        img.onerror = reject;
        img.src = dataUrl;
    });
}

function dataUrlToBlob(dataUrl) {
    const [header, data] = dataUrl.split(',');
    const mime = header.match(/:(.*?);/)[1];
    const binary = atob(data);
    const arr = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
    return Promise.resolve(new Blob([arr], { type: mime }));
}

function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
}

// ===========================
// Restart
// ===========================
restartBtn.addEventListener('click', () => {
    state.originalFile = null;
    state.originalDataUrl = null;
    state.processedDataUrl = null;
    uploadPreview.classList.add('hidden');
    fileInput.value = '';
    progressFill.style.width = '0%';
    ringProgress.style.strokeDashoffset = 264;
    goToSection(1);
});

// ===========================
// Settings Modal
// ===========================
settingsBtn.addEventListener('click', () => {
    apiEndpointInput.value = state.apiEndpoint;
    apiKeyInput.value = state.apiKey;
    settingsModal.classList.add('open');
});

settingsClose.addEventListener('click', () => settingsModal.classList.remove('open'));

settingsModal.addEventListener('click', e => {
    if (e.target === settingsModal) settingsModal.classList.remove('open');
});

saveSettingsBtn.addEventListener('click', () => {
    state.apiEndpoint = apiEndpointInput.value.trim();
    state.apiKey = apiKeyInput.value.trim();
    localStorage.setItem('ps_endpoint', state.apiEndpoint);
    sessionStorage.setItem('ps_key', state.apiKey);
    settingsModal.classList.remove('open');
});

clearSettingsBtn.addEventListener('click', () => {
    state.apiEndpoint = '';
    state.apiKey = '';
    localStorage.removeItem('ps_endpoint');
    sessionStorage.removeItem('ps_key');
    apiEndpointInput.value = '';
    apiKeyInput.value = '';
    settingsModal.classList.remove('open');
});

// ===========================
// Init
// ===========================
(function init() {
    // Inject SVG gradient defs for the ring
    const svgDefs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgDefs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
    svgDefs.innerHTML = `<defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#6366f1"/>
            <stop offset="100%" stop-color="#8b5cf6"/>
        </linearGradient>
    </defs>`;
    document.body.prepend(svgDefs);

    goToSection(1);
})();
