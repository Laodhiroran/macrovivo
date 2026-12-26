/**
 * Accessible custom option bottom-sheet for native Android WebView (<select>).
 * Guarantees native Android WebView never opens a themed AlertDialog with
 * stale launch drawables, and delivers a consistent MacroVivo light/dark
 * option sheet across existing APKs via OTA as well as new builds.
 */

const SVG_CHEVRON = '<svg class="mv-select-chevron" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const SVG_CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
const SVG_CHECK = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

function escapeText(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shouldUseCustomSelectSheets() {
  try {
    if (window.Capacitor?.isNativePlatform?.()) return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('customSelects') === '1') return true;
  } catch {
    // Ignore restricted location access
  }
  return false;
}

function resolveSelectTitle(selectEl) {
  if (selectEl.dataset.sheetTitle) return selectEl.dataset.sheetTitle;
  if (selectEl.id) {
    const label = document.querySelector(`label[for="${CSS.escape(selectEl.id)}"]`);
    if (label && label.textContent.trim()) return label.textContent.trim();
  }
  const aria = selectEl.getAttribute('aria-label');
  if (aria && aria.trim()) return aria.trim();
  if (selectEl.classList.contains('set-rpe-select')) return 'Esfuerzo percibido (RPE)';
  return 'Seleccionar opción';
}

function getSelectedLabel(selectEl) {
  const idx = selectEl.selectedIndex;
  if (idx >= 0 && selectEl.options[idx]) {
    return selectEl.options[idx].textContent.trim();
  }
  const match = [...selectEl.options].find(o => o.value === selectEl.value);
  if (match) return match.textContent.trim();
  return selectEl.options[0]?.textContent?.trim() || '-';
}

export function initNativeSelectSheets({ syncOverlayScrollLock, hideToast } = {}) {
  const enabled = shouldUseCustomSelectSheets();
  let activeSelect = null;
  let activeTrigger = null;
  let sheetModal = null;

  function ensureSheetModal() {
    if (sheetModal) return sheetModal;
    let existing = document.getElementById('select-sheet-modal');
    if (!existing) {
      existing = document.createElement('div');
      existing.id = 'select-sheet-modal';
      existing.className = 'modal-backdrop modal-backdrop-sheet';
      existing.setAttribute('role', 'dialog');
      existing.setAttribute('aria-modal', 'true');
      existing.setAttribute('aria-labelledby', 'select-sheet-title');
      existing.hidden = true;
      existing.innerHTML = `
        <div class="modal-card select-sheet-card">
          <div class="sheet-drag-handle" aria-hidden="true"></div>
          <div class="modal-head select-sheet-head">
            <h2 id="select-sheet-title">Seleccionar opción</h2>
            <button type="button" class="icon-btn" id="select-sheet-close-btn" aria-label="Cerrar opciones">
              ${SVG_CLOSE}
            </button>
          </div>
          <div class="select-sheet-list" id="select-sheet-list" role="listbox"></div>
        </div>
      `;
      document.body.appendChild(existing);
    }

    existing.addEventListener('click', e => {
      if (e.target === existing || e.target.closest('#select-sheet-close-btn')) {
        closeSelectSheet(true);
        return;
      }
      const row = e.target.closest('[data-opt-index]');
      if (!row || !activeSelect) return;
      const optIdx = Number(row.dataset.optIndex);
      const opt = activeSelect.options[optIdx];
      if (!opt || opt.disabled) return;
      activeSelect.selectedIndex = optIdx;
      activeSelect.value = opt.value;
      syncTrigger(activeSelect);
      activeSelect.dispatchEvent(new Event('input', { bubbles: true }));
      activeSelect.dispatchEvent(new Event('change', { bubbles: true }));
      closeSelectSheet(true);
    });

    sheetModal = existing;
    return existing;
  }

  function closeSelectSheet(restoreFocus = false) {
    if (!sheetModal || sheetModal.hidden) return false;
    sheetModal.hidden = true;
    const prevTrigger = activeTrigger;
    activeSelect = null;
    activeTrigger = null;
    syncOverlayScrollLock?.();
    if (restoreFocus && prevTrigger && document.body.contains(prevTrigger)) {
      prevTrigger.focus();
    }
    return true;
  }

  function openSelectSheet(selectEl, triggerBtn) {
    if (!selectEl || selectEl.disabled) return;
    hideToast?.();
    const modal = ensureSheetModal();
    activeSelect = selectEl;
    activeTrigger = triggerBtn;

    const titleEl = modal.querySelector('#select-sheet-title');
    const listEl = modal.querySelector('#select-sheet-list');
    if (titleEl) titleEl.textContent = resolveSelectTitle(selectEl);

    const options = [...selectEl.options];
    const currentIdx = selectEl.selectedIndex;
    const isRpe = selectEl.classList.contains('set-rpe-select');

    if (listEl) {
      listEl.innerHTML = options.map((opt, idx) => {
        const isSelected = idx === currentIdx;
        const label = opt.textContent.trim();
        const rpeHint = isRpe ? getRpeHint(opt.value) : '';
        return `
          <button
            type="button"
            class="select-sheet-option${isSelected ? ' is-selected' : ''}"
            role="option"
            aria-selected="${isSelected ? 'true' : 'false'}"
            data-opt-index="${idx}"
            ${opt.disabled ? 'disabled' : ''}
          >
            <span class="select-sheet-option-main">
              <span class="select-sheet-option-label">${escapeText(label === '-' && isRpe ? 'Sin RPE' : label)}</span>
              ${rpeHint ? `<span class="select-sheet-option-hint">${escapeText(rpeHint)}</span>` : ''}
            </span>
            <span class="select-sheet-radio" aria-hidden="true">${isSelected ? SVG_CHECK : ''}</span>
          </button>
        `;
      }).join('');
    }

    modal.hidden = false;
    syncOverlayScrollLock?.();

    requestAnimationFrame(() => {
      const selectedRow = listEl?.querySelector('.select-sheet-option.is-selected');
      if (selectedRow) {
        selectedRow.scrollIntoView({ block: 'nearest' });
        selectedRow.focus();
      } else {
        modal.querySelector('.select-sheet-option:not([disabled])')?.focus();
      }
    });
  }

  function getRpeHint(val) {
    const map = {
      '': 'Dejar vacío',
      '6': '4+ reps en reserva · Muy controlado',
      '7': '3 reps en reserva · Carga sólida',
      '7.5': '2-3 reps en reserva',
      '8': '2 reps en reserva · Óptimo hipertrofia',
      '8.5': '1-2 reps en reserva · Exigente',
      '9': '1 rep en reserva · Muy cerca del fallo',
      '9.5': 'Casi al fallo técnico',
      '10': 'Fallo muscular · Máximo esfuerzo'
    };
    return map[String(val)] || '';
  }

  function syncTrigger(selectEl) {
    const trigger = selectEl?._mvSelectTrigger;
    if (!trigger) return;
    const textEl = trigger.querySelector('.mv-select-value');
    if (textEl) textEl.textContent = getSelectedLabel(selectEl);
    trigger.disabled = Boolean(selectEl.disabled);
  }

  function enhanceSelect(selectEl) {
    if (!enabled || !selectEl || selectEl.tagName !== 'SELECT') return;
    if (selectEl.dataset.mvSelectEnhanced === '1' || selectEl.dataset.noSheet === 'true') {
      syncTrigger(selectEl);
      return;
    }
    const parent = selectEl.parentNode;
    if (!parent) return;

    selectEl.dataset.mvSelectEnhanced = '1';

    const wrap = document.createElement('span');
    wrap.className = 'mv-select-wrap';
    if (selectEl.classList.contains('set-rpe-select')) wrap.classList.add('mv-select-wrap--rpe');
    else if (selectEl.classList.contains('meal-select')) wrap.classList.add('mv-select-wrap--meal');
    else if (selectEl.classList.contains('hero-field-input')) wrap.classList.add('mv-select-wrap--hero');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    const copiedClasses = [...selectEl.classList].filter(c => c !== 'mv-select-native');
    trigger.className = ['mv-select-trigger', ...copiedClasses].join(' ');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-label', resolveSelectTitle(selectEl));

    const isCompactRpe = selectEl.classList.contains('set-rpe-select');
    trigger.innerHTML = `<span class="mv-select-value">${escapeText(getSelectedLabel(selectEl))}</span>${isCompactRpe ? '' : SVG_CHEVRON}`;

    parent.insertBefore(wrap, selectEl);
    wrap.appendChild(selectEl);
    wrap.appendChild(trigger);

    selectEl.classList.add('mv-select-native');
    selectEl.tabIndex = -1;
    selectEl.setAttribute('aria-hidden', 'true');
    selectEl._mvSelectTrigger = trigger;

    // Intercept programmatic value updates so button label always stays in sync
    const protoDesc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
    if (protoDesc?.get && protoDesc?.set) {
      Object.defineProperty(selectEl, 'value', {
        configurable: true,
        get() {
          return protoDesc.get.call(this);
        },
        set(next) {
          protoDesc.set.call(this, next);
          syncTrigger(this);
        }
      });
    }

    selectEl.addEventListener('change', () => syncTrigger(selectEl));
    trigger.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      openSelectSheet(selectEl, trigger);
    });
  }

  function scanRoot(root = document.body) {
    if (!enabled || !root) return;
    if (root.tagName === 'SELECT') {
      enhanceSelect(root);
      return;
    }
    root.querySelectorAll?.('select').forEach(enhanceSelect);
  }

  if (enabled) {
    document.documentElement.classList.add('has-custom-selects');
    scanRoot(document.body);

    let pendingNodes = new Set();
    let rafId = 0;
    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.type === 'childList') {
          if (m.target?.tagName === 'SELECT') {
            pendingNodes.add(m.target);
          } else {
            for (const node of m.addedNodes) {
              if (node.nodeType === 1) pendingNodes.add(node);
            }
          }
        }
      }
      if (!rafId && pendingNodes.size > 0) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          const batch = [...pendingNodes];
          pendingNodes.clear();
          for (const node of batch) {
            if (node.tagName === 'SELECT') syncTrigger(node);
            scanRoot(node);
          }
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  return {
    enabled,
    scanRoot,
    closeIfOpen: () => closeSelectSheet(true)
  };
}
