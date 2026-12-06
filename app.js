const STORAGE_KEY = 'fileforge-files-v1';
const SELECTED_KEY = 'fileforge-selected-v1';

const seedFiles = [
  { id: 'welcome', name: 'welcome.txt', content: 'Welcome to File Forge.\n\nThis is your local writing space — create something worth keeping.', updatedAt: Date.now() - 1000 * 60 * 24 },
  { id: 'ideas', name: 'ideas.md', content: '# Small ideas\n\n- Keep the interface quiet.\n- Make every action reversible where possible.\n- Let the work stay local.', updatedAt: Date.now() - 1000 * 60 * 60 * 4 },
  { id: 'readme', name: 'readme.txt', content: 'File Forge supports create, read, append, overwrite, rename, and delete.\n\nNothing leaves this browser.', updatedAt: Date.now() - 1000 * 60 * 60 * 21 }
];

const state = {
  files: loadFiles(),
  selectedId: localStorage.getItem(SELECTED_KEY),
  filter: '',
  modalMode: null,
  modalFileId: null,
};

const els = {
  fileList: document.querySelector('#fileList'),
  emptyList: document.querySelector('#emptyList'),
  fileCount: document.querySelector('#fileCount'),
  searchInput: document.querySelector('#searchInput'),
  storageBar: document.querySelector('#storageBar'),
  storagePercent: document.querySelector('#storagePercent'),
  storageCopy: document.querySelector('#storageCopy'),
  breadcrumbName: document.querySelector('#breadcrumbName'),
  toolbarActions: document.querySelector('#toolbarActions'),
  emptyState: document.querySelector('#emptyState'),
  editorShell: document.querySelector('#editorShell'),
  editorTitle: document.querySelector('#editorTitle'),
  editorMeta: document.querySelector('#editorMeta'),
  saveStatus: document.querySelector('#saveStatus'),
  contentEditor: document.querySelector('#contentEditor'),
  lineGutter: document.querySelector('#lineGutter'),
  lineCount: document.querySelector('#lineCount'),
  characterCount: document.querySelector('#characterCount'),
  modalBackdrop: document.querySelector('#modalBackdrop'),
  modal: document.querySelector('#modal'),
  modalClose: document.querySelector('#modalClose'),
  modalForm: document.querySelector('#modalForm'),
  modalKicker: document.querySelector('#modalKicker'),
  modalTitle: document.querySelector('#modalTitle'),
  modalDescription: document.querySelector('#modalDescription'),
  nameLabel: document.querySelector('#nameLabel'),
  modalName: document.querySelector('#modalName'),
  modalContentGroup: document.querySelector('#modalContentGroup'),
  modalContent: document.querySelector('#modalContent'),
  formError: document.querySelector('#formError'),
  modalCancel: document.querySelector('#modalCancel'),
  modalSubmit: document.querySelector('#modalSubmit'),
  toastStack: document.querySelector('#toastStack'),
};

function loadFiles() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(stored) ? stored : seedFiles;
  } catch {
    return seedFiles;
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.files));
  if (state.selectedId) localStorage.setItem(SELECTED_KEY, state.selectedId);
  else localStorage.removeItem(SELECTED_KEY);
}

function selectedFile() {
  return state.files.find((file) => file.id === state.selectedId) || state.files[0] || null;
}

function formatRelative(dateValue) {
  const minutes = Math.max(0, Math.floor((Date.now() - dateValue) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function fileIcon() {
  return '<svg viewBox="0 0 24 24" fill="none"><path d="M6.5 3.75h7.15L17.5 7.6v12.65h-11V3.75Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M13.5 3.9v4h3.7M9 11.6h5.6M9 15h3.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function renderFileList() {
  const visibleFiles = state.files
    .filter((file) => file.name.toLowerCase().includes(state.filter.toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt);
  els.fileCount.textContent = state.files.length;
  els.fileList.innerHTML = visibleFiles.map((file) => `
    <button class="file-row ${file.id === state.selectedId ? 'selected active' : ''}" data-file-id="${escapeAttribute(file.id)}">
      <span class="file-row-icon">${fileIcon()}</span>
      <span class="file-row-copy"><span class="file-row-name">${escapeHtml(file.name)}</span><span class="file-row-date">${formatRelative(file.updatedAt)}</span></span>
    </button>
  `).join('');
  els.emptyList.hidden = visibleFiles.length > 0;
  els.fileList.hidden = visibleFiles.length === 0;
  els.fileList.querySelectorAll('[data-file-id]').forEach((button) => {
    button.addEventListener('click', () => selectFile(button.dataset.fileId));
  });
  updateStorageMeter();
}

function renderEditor() {
  const file = selectedFile();
  const hasFile = Boolean(file);
  if (file && state.selectedId !== file.id) {
    state.selectedId = file.id;
    persist();
  }
  els.emptyState.hidden = hasFile;
  els.editorShell.hidden = !hasFile;
  els.toolbarActions.hidden = !hasFile;
  els.breadcrumbName.textContent = file ? file.name : 'Select a file';
  if (!file) return;
  els.editorTitle.textContent = file.name;
  els.editorMeta.textContent = `${extensionLabel(file.name)} · local file`;
  els.contentEditor.value = file.content;
  updateEditorStats();
}

function extensionLabel(name) {
  const extension = name.includes('.') ? name.split('.').pop().toUpperCase() : 'TEXT';
  return extension === 'MD' ? 'MARKDOWN' : extension === 'TXT' ? 'PLAIN TEXT' : `${extension} FILE`;
}

function selectFile(id) {
  if (!state.files.some((file) => file.id === id)) return;
  state.selectedId = id;
  persist();
  renderFileList();
  renderEditor();
}

function updateEditorStats() {
  const content = els.contentEditor.value;
  const lines = content.length ? content.split('\n').length : 1;
  els.lineCount.textContent = `${lines} ${lines === 1 ? 'line' : 'lines'}`;
  els.characterCount.textContent = `${content.length} ${content.length === 1 ? 'character' : 'characters'}`;
  els.lineGutter.textContent = Array.from({ length: lines }, (_, index) => index + 1).join('\n');
}

function updateStorageMeter() {
  const totalCharacters = state.files.reduce((sum, file) => sum + file.content.length + file.name.length, 0);
  const percent = Math.max(12, Math.min(92, Math.round(totalCharacters / 40)));
  els.storageBar.style.width = `${percent}%`;
  els.storagePercent.textContent = `${percent}%`;
  els.storageCopy.textContent = `${state.files.length} ${state.files.length === 1 ? 'file is' : 'files are'} saved locally and never uploaded.`;
}

function saveCurrent() {
  const file = selectedFile();
  if (!file) return;
  file.content = els.contentEditor.value;
  file.updatedAt = Date.now();
  persist();
  renderFileList();
  renderEditor();
  els.saveStatus.textContent = 'All changes saved';
  showToast(`${file.name} was updated.`, 'success');
}

function openModal(mode, file = null) {
  state.modalMode = mode;
  state.modalFileId = file?.id || null;
  els.modalBackdrop.hidden = false;
  els.modalForm.reset();
  els.formError.hidden = true;
  els.formError.textContent = '';
  els.modalContentGroup.hidden = false;
  if (mode === 'create') {
    els.modalKicker.textContent = 'NEW FILE';
    els.modalTitle.textContent = 'Create a new file';
    els.modalDescription.textContent = 'Give your file a name and a little something to work with.';
    els.nameLabel.textContent = 'File name';
    els.modalName.placeholder = 'e.g. ideas.txt';
    els.modalSubmit.textContent = 'Create file';
  } else if (mode === 'rename') {
    els.modalKicker.textContent = 'RENAME FILE';
    els.modalTitle.textContent = 'Give it a new name';
    els.modalDescription.textContent = 'A clear name makes the right file easier to find later.';
    els.nameLabel.textContent = 'New file name';
    els.modalName.placeholder = 'e.g. project-notes.txt';
    els.modalName.value = file.name;
    els.modalContentGroup.hidden = true;
    els.modalSubmit.textContent = 'Rename file';
  } else if (mode === 'append') {
    els.modalKicker.textContent = 'APPEND CONTENT';
    els.modalTitle.textContent = `Add to ${file.name}`;
    els.modalDescription.textContent = 'This text will be added on a new line at the end of the file.';
    els.nameLabel.textContent = 'File name';
    els.modalName.value = file.name;
    els.modalName.readOnly = true;
    els.modalContentGroup.querySelector('label').innerHTML = 'Content to append';
    els.modalContent.placeholder = 'Add a new thought...';
    els.modalSubmit.textContent = 'Append content';
  }
  els.modalName.focus();
}

function closeModal() {
  els.modalBackdrop.hidden = true;
  els.modalName.readOnly = false;
  state.modalMode = null;
  state.modalFileId = null;
}

function submitModal(event) {
  event.preventDefault();
  const mode = state.modalMode;
  const name = els.modalName.value.trim();
  const content = els.modalContent.value;
  if (mode !== 'append' && !name) return showFormError('Give your file a name to continue.');
  if (mode === 'append' && !content.trim()) return showFormError('Add some content before appending it.');
  if (mode === 'create' && state.files.some((file) => file.name.toLowerCase() === name.toLowerCase())) return showFormError('A file with that name already exists. Try a different name.');
  if (mode === 'rename') {
    const file = selectedFile();
    if (!file) return closeModal();
    if (state.files.some((item) => item.id !== file.id && item.name.toLowerCase() === name.toLowerCase())) return showFormError('A file with that name already exists. Try a different name.');
    file.name = name;
    file.updatedAt = Date.now();
    persist();
    renderFileList();
    renderEditor();
    closeModal();
    showToast(`File renamed to ${name}.`, 'success');
    return;
  }
  if (mode === 'append') {
    const file = state.files.find((item) => item.id === state.modalFileId);
    if (!file) return closeModal();
    file.content = file.content ? `${file.content}\n${content}` : content;
    file.updatedAt = Date.now();
    persist();
    selectFile(file.id);
    closeModal();
    showToast(`Content appended to ${file.name}.`, 'success');
    return;
  }
  const file = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name, content, updatedAt: Date.now() };
  state.files.push(file);
  state.selectedId = file.id;
  persist();
  renderFileList();
  renderEditor();
  closeModal();
  showToast(`${name} was created.`, 'success');
}

function showFormError(message) {
  els.formError.textContent = message;
  els.formError.hidden = false;
  els.modalName.focus();
}

function deleteCurrent() {
  const file = selectedFile();
  if (!file) return;
  const confirmed = window.confirm(`Delete ${file.name}? This cannot be undone.`);
  if (!confirmed) return;
  const oldName = file.name;
  state.files = state.files.filter((item) => item.id !== file.id);
  state.selectedId = state.files[0]?.id || null;
  persist();
  renderFileList();
  renderEditor();
  showToast(`${oldName} was deleted.`, 'success');
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-icon">${type === 'success' ? '✓' : '!'}</span><span>${escapeHtml(message)}</span>`;
  els.toastStack.appendChild(toast);
  window.setTimeout(() => toast.remove(), 3400);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function setupEvents() {
  const aboutMeButton = document.querySelector('#aboutMeButton');
  const aboutDropdown = document.querySelector('#aboutDropdown');
  aboutMeButton.addEventListener('click', (event) => {
    event.stopPropagation();
    const isOpen = !aboutDropdown.hidden;
    aboutDropdown.hidden = isOpen;
    aboutMeButton.setAttribute('aria-expanded', String(!isOpen));
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.profile-menu')) {
      aboutDropdown.hidden = true;
      aboutMeButton.setAttribute('aria-expanded', 'false');
    }
  });
  document.querySelector('#newFileButton').addEventListener('click', () => openModal('create'));
  document.querySelector('#emptyNewFileButton').addEventListener('click', () => openModal('create'));
  els.fileList.addEventListener('click', (event) => {
    const row = event.target.closest('[data-file-id]');
    if (row) selectFile(row.dataset.fileId);
  });
  document.querySelector('#renameButton').addEventListener('click', () => {
    const file = selectedFile();
    if (file) openModal('rename', file);
  });
  document.querySelector('#appendButton').addEventListener('click', () => {
    const file = selectedFile();
    if (file) openModal('append', file);
  });
  document.querySelector('#deleteButton').addEventListener('click', deleteCurrent);
  document.querySelector('#saveButton').addEventListener('click', saveCurrent);
  document.querySelector('#helpButton').addEventListener('click', () => showToast('Your files live in local browser storage. Nothing is sent to a server.', 'success'));
  els.searchInput.addEventListener('input', (event) => {
    state.filter = event.target.value;
    renderFileList();
  });
  els.contentEditor.addEventListener('input', () => {
    updateEditorStats();
    els.saveStatus.textContent = 'Unsaved changes';
  });
  els.contentEditor.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const start = event.target.selectionStart;
      const end = event.target.selectionEnd;
      event.target.value = `${event.target.value.slice(0, start)}  ${event.target.value.slice(end)}`;
      event.target.selectionStart = event.target.selectionEnd = start + 2;
      updateEditorStats();
    }
  });
  els.modalForm.addEventListener('submit', submitModal);
  els.modalCancel.addEventListener('click', closeModal);
  els.modalClose.addEventListener('click', closeModal);
  els.modalBackdrop.addEventListener('click', (event) => { if (event.target === els.modalBackdrop) closeModal(); });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !els.modalBackdrop.hidden) closeModal();
    if (event.key.toLowerCase() === 'n' && !isTyping(event.target) && els.modalBackdrop.hidden) openModal('create');
    if (event.key === '/' && !isTyping(event.target) && els.modalBackdrop.hidden) { event.preventDefault(); els.searchInput.focus(); }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') { event.preventDefault(); saveCurrent(); }
  });
}

function isTyping(target) {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

function init() {
  if (!state.files.some((file) => file.id === state.selectedId)) state.selectedId = state.files[0]?.id || null;
  persist();
  setupEvents();
  renderFileList();
  renderEditor();
}

init();
