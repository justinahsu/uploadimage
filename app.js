const fileInput = document.getElementById('fileInput');
const chooseBtn = document.getElementById('chooseBtn');
const dropzone = document.getElementById('dropzone');
const grid = document.getElementById('previewGrid');
const cardTemplate = document.getElementById('cardTemplate');

const state = {
  items: [] // { id, file, url }
};

let idCounter = 0;

chooseBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  fileInput.click();
});
fileInput.addEventListener('change', (e) => handleFiles(e.target.files));

// Drag & drop
['dragenter','dragover'].forEach(evt => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.add('dragover');
  });
});
['dragleave','drop'].forEach(evt => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropzone.classList.remove('dragover');
  });
});
dropzone.addEventListener('drop', (e) => {
  const files = Array.from(e.dataTransfer?.files || []).filter(isImageFile);
  if (files.length) handleFiles(files);
});

dropzone.addEventListener('click', () => fileInput.click());

function handleFiles(fileList){
  const files = Array.from(fileList).filter(isImageFile);
  if (!files.length) return;

  const newItems = files.map(f => ({
    id: `img_${idCounter++}`,
    file: f,
    url: URL.createObjectURL(f)
  }));

  state.items.push(...newItems);
  renderNewItems(newItems);
  // reset input so selecting the same file again still fires change
  fileInput.value = '';
}

function isImageFile(f){
  return f && f.type && f.type.startsWith('image/');
}

function renderNewItems(items){
  const frag = document.createDocumentFragment();
  for(const item of items){
    frag.appendChild(createCard(item));
  }
  grid.appendChild(frag);
}

function createCard(item){
  const node = cardTemplate.content.firstElementChild.cloneNode(true);
  const img = node.querySelector('.thumb');
  img.src = item.url;
  img.alt = item.file.name || '圖片';

  node.dataset.id = item.id;

  node.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('button[data-action]');
    if(!actionBtn) return;
    const action = actionBtn.dataset.action;
    if(action === 'remove'){
      removeItem(item.id);
    }else if(action === 'download'){
      downloadItem(item);
    }
  });

  return node;
}

function removeItem(id){
  const idx = state.items.findIndex(i => i.id === id);
  if (idx === -1) return;
  const [removed] = state.items.splice(idx,1);
  if (removed?.url) URL.revokeObjectURL(removed.url);
  const el = grid.querySelector(`.card[data-id="${CSS.escape(id)}"]`);
  if (el){
    el.style.opacity = '0';
    el.style.transform = 'scale(0.98)';
    setTimeout(() => el.remove(), 120);
  }
}

function downloadItem(item){
  const a = document.createElement('a');
  a.href = item.url;
  const name = item.file.name || 'image';
  // Ensure has extension
  const ext = (name.includes('.') ? '' : guessExt(item.file.type));
  a.download = ext ? `${name}.${ext}` : name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function guessExt(mime){
  const map = {
    'image/jpeg':'jpg',
    'image/png':'png',
    'image/gif':'gif',
    'image/webp':'webp',
    'image/avif':'avif',
    'image/bmp':'bmp',
    'image/svg+xml':'svg'
  };
  return map[mime] || '';
}

// Cleanup object URLs on unload
window.addEventListener('beforeunload', () => {
  state.items.forEach(i => i.url && URL.revokeObjectURL(i.url));
});