/*
 * Versión: v2.3
 * Reseña de Cambios: Se corrige la lógica del arrastre simétrico (Ctrl+Click) en modo
 * "Contorno Redondeado". Ahora, el mismo valor unificado se aplica a las cuatro esquinas,
 * garantizando que se muevan de manera idéntica y simultánea.
 */
// tools/preview_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};

    class PreviewManager {
        constructor(stateManager) {
            this.stateManager = stateManager;
            this.dom = {
                previewBox: document.getElementById('preview-box'),
                previewContainer: document.getElementById('preview-section'),
                handles: {
                    advanced: document.querySelectorAll('[data-handle-advanced]'),
                    simple: document.querySelectorAll('[data-handle-simple]'),
                }
            };
            this.activeHandle = null;
            this.isGlobalDrag = false;
            this._initEventListeners();
        }

        update(state) {
            this.renderPreview(state);
            this.updateHandlePositions(state);
        }

        renderPreview(state) {
            const styleData = window.FancyBorderTools.generateContourStyle(state);
            const previewStyle = styleData.previewStyle;
            
            Object.assign(this.dom.previewBox.style, {
                backgroundColor: previewStyle['background-color'],
                borderRadius: previewStyle['border-radius'],
                clipPath: previewStyle['clip-path'],
                cornerShape: previewStyle['corner-shape']
            });
            
            if (previewStyle['-webkit-corner-shape']) {
                this.dom.previewBox.style.setProperty('-webkit-corner-shape', previewStyle['-webkit-corner-shape']);
            }
            
            document.getElementById('css-output').textContent = styleData.cssString;
            
            const copyBtn = document.getElementById('copy-button');
            const i18n = window.FancyBorderTools.I18nManager;
            if (copyBtn && copyBtn.textContent === i18n.get('COPIED')) {
                 copyBtn.textContent = i18n.get('COPIED'); 
            }
        }

        updateHandlePositions(state) {
            const isRounded = state.shapeType === 'rounded' || state.shapeType === 'radius-contour';

            this.dom.handles.advanced.forEach(h => h.style.display = 'none');
            this.dom.handles.simple.forEach(h => h.style.display = 'none');
            
            if (!isRounded) return;

            const resetStyles = (h) => {
                h.style.left = h.style.right = h.style.top = h.style.bottom = 'auto';
            };
            
            if (state.shapeType === 'rounded') {
                 if (state.mode === 'advanced') {
                    this.dom.handles.advanced.forEach(h => {
                        h.style.display = 'block';
                        resetStyles(h);
                    });
                    const { radii } = state;
                    document.querySelector('[data-handle-advanced="tlh"]').style.left = `${radii.tlh}%`;
                    document.querySelector('[data-handle-advanced="tlh"]').style.top = '0%';
                    document.querySelector('[data-handle-advanced="tlv"]').style.top = `${radii.tlv}%`;
                    document.querySelector('[data-handle-advanced="tlv"]').style.left = '0%';
                    document.querySelector('[data-handle-advanced="trh"]').style.left = `${100 - radii.trh}%`;
                    document.querySelector('[data-handle-advanced="trh"]').style.top = '0%';
                    document.querySelector('[data-handle-advanced="trv"]').style.top = `${radii.trv}%`;
                    document.querySelector('[data-handle-advanced="trv"]').style.left = '100%';
                    document.querySelector('[data-handle-advanced="brh"]').style.left = `${100 - radii.brh}%`;
                    document.querySelector('[data-handle-advanced="brh"]').style.top = '100%'; 
                    document.querySelector('[data-handle-advanced="brv"]').style.top = `${100 - radii.brv}%`;
                    document.querySelector('[data-handle-advanced="brv"]').style.left = '100%';
                    document.querySelector('[data-handle-advanced="blh"]').style.left = `${radii.blh}%`;
                    document.querySelector('[data-handle-advanced="blh"]').style.top = '100%'; 
                    document.querySelector('[data-handle-advanced="blv"]').style.top = `${100 - radii.blv}%`;
                    document.querySelector('[data-handle-advanced="blv"]').style.left = '0%';
                 } else {
                    this.dom.handles.simple.forEach(h => {
                        h.style.display = 'block';
                        resetStyles(h);
                    });
                    const { simpleRadii } = state;
                    document.querySelector('[data-handle-simple="top"]').style.left = `${simpleRadii.top}%`;
                    document.querySelector('[data-handle-simple="top"]').style.top = '0%';
                    document.querySelector('[data-handle-simple="bottom"]').style.left = `${simpleRadii.bottom}%`;
                    document.querySelector('[data-handle-simple="bottom"]').style.top = '100%'; 
                    document.querySelector('[data-handle-simple="left"]').style.top = `${simpleRadii.left}%`;
                    document.querySelector('[data-handle-simple="left"]').style.left = '0%';
                    document.querySelector('[data-handle-simple="right"]').style.top = `${simpleRadii.right}%`;
                    document.querySelector('[data-handle-simple="right"]').style.left = '100%';
                 }
            } else if (state.shapeType === 'radius-contour') {
                const horizontalHandles = ['tlh', 'trh', 'brh', 'blh'];
                this.dom.handles.advanced.forEach(h => {
                    if (horizontalHandles.includes(h.dataset.handleAdvanced)) {
                        h.style.display = 'block';
                        resetStyles(h);
                    }
                });
                document.querySelector('[data-handle-advanced="tlh"]').style.left = `${state.contourRadii.tl}%`;
                document.querySelector('[data-handle-advanced="tlh"]').style.top = '0%';
                document.querySelector('[data-handle-advanced="trh"]').style.left = `${100 - state.contourRadii.tr}%`;
                document.querySelector('[data-handle-advanced="trh"]').style.top = '0%';
                document.querySelector('[data-handle-advanced="brh"]').style.left = `${100 - state.contourRadii.br}%`;
                document.querySelector('[data-handle-advanced="brh"]').style.top = '100%'; 
                document.querySelector('[data-handle-advanced="blh"]').style.left = `${state.contourRadii.bl}%`;
                document.querySelector('[data-handle-advanced="blh"]').style.top = '100%'; 
            }
        }
        
        _initEventListeners() {
            this.dom.handles.advanced.forEach(handle => {
                handle.addEventListener('mousedown', this._startDrag);
                handle.addEventListener('touchstart', this._startDrag);
            });
            this.dom.handles.simple.forEach(handle => {
                handle.addEventListener('mousedown', this._startDrag);
                handle.addEventListener('touchstart', this._startDrag);
            });
            this.dom.previewBox.addEventListener('mousedown', this._startDrag);
            this.dom.previewBox.addEventListener('touchstart', this._startDrag);
            document.getElementById('copy-button').addEventListener('click', this._handleCopy);
        }

        _handleCopy = () => {
            const cssOutput = document.getElementById('css-output');
            const i18n = window.FancyBorderTools.I18nManager;
            
            navigator.clipboard.writeText(cssOutput.textContent).then(() => {
                const copyBtn = document.getElementById('copy-button');
                const originalText = i18n.get('COPY');
                copyBtn.textContent = i18n.get('COPIED');
                setTimeout(() => { 
                    copyBtn.textContent = originalText; 
                }, 2000);
            }).catch(err => {
                console.error('Error al copiar:', err);
                cssOutput.select();
                document.execCommand('copy');
            });
        }
        
        _startDrag = (e) => {
            const state = this.stateManager.getState();
            
            if (e.ctrlKey && e.target === this.dom.previewBox) {
                this.isGlobalDrag = true;
            } else if (e.target.classList.contains('handle') || state.shapeType === 'superellipse') {
                this.activeHandle = e.target.classList.contains('handle') ? e.target : null;
            } else {
                return;
            }
            
            document.addEventListener('mousemove', this._drag);
            document.addEventListener('touchmove', this._drag, { passive: false });
            document.addEventListener('mouseup', this._stopDrag);
            document.addEventListener('touchend', this._stopDrag);
            e.preventDefault();
        }
        
        _drag = (e) => {
            e.preventDefault();

            const rect = this.dom.previewBox.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            
            let valueX = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
            let valueY = Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100));
            
            let stateUpdate = {};
            const state = this.stateManager.getState();

            if (this.isGlobalDrag) {
                const unifiedValue = Math.round(valueX);
                if (state.shapeType === 'radius-contour') {
                    stateUpdate = { contourRadii: { tl: unifiedValue, tr: unifiedValue, br: unifiedValue, bl: unifiedValue } };
                } else if (state.shapeType === 'rounded' && state.mode === 'simple') {
                    stateUpdate = { simpleRadii: { top: unifiedValue, bottom: unifiedValue, left: unifiedValue, right: unifiedValue } };
                }
            } else if (state.shapeType === 'superellipse') {
                stateUpdate.superellipseValue = parseFloat(((valueX - 50) / 10).toFixed(2));
                stateUpdate.simpleBorderRadius = Math.round(valueY * 1.5);
            } else if (this.activeHandle) {
                if (state.shapeType === 'radius-contour') {
                    const corner = this.activeHandle.dataset.handleAdvanced;
                    const newContourRadii = { ...state.contourRadii };
                    switch (corner) {
                        case 'tlh': newContourRadii.tl = Math.round(valueX); break;
                        case 'trh': newContourRadii.tr = Math.round(100 - valueX); break;
                        case 'brh': newContourRadii.br = Math.round(100 - valueX); break;
                        case 'blh': newContourRadii.bl = Math.round(valueX); break;
                    }
                    stateUpdate = { contourRadii: newContourRadii };
                } else if (state.mode === 'simple') {
                    const side = this.activeHandle.dataset.handleSimple;
                    const newSimpleRadii = { ...state.simpleRadii };
                    if (side === 'top' || side === 'bottom') newSimpleRadii[side] = Math.round(valueX);
                    if (side === 'left' || side === 'right') newSimpleRadii[side] = Math.round(valueY);
                    stateUpdate = { simpleRadii: newSimpleRadii };
                } else { // advanced
                    const corner = this.activeHandle.dataset.handleAdvanced;
                    const newRadii = { ...state.radii };
                    switch (corner) {
                        case 'tlh': newRadii.tlh = Math.round(valueX); break;
                        case 'tlv': newRadii.tlv = Math.round(valueY); break;
                        case 'trh': newRadii.trh = Math.round(100 - valueX); break;
                        case 'trv': newRadii.trv = Math.round(valueY); break;
                        case 'brh': newRadii.brh = Math.round(100 - valueX); break;
                        case 'brv': newRadii.brv = Math.round(100 - valueY); break;
                        case 'blh': newRadii.blh = Math.round(valueX); break;
                        case 'blv': newRadii.blv = Math.round(100 - valueY); break;
                    }
                    stateUpdate = { radii: newRadii };
                }
            }
            
            if (Object.keys(stateUpdate).length > 0) {
                 this.stateManager.updateState(stateUpdate);
            }
        }

        _stopDrag = () => {
            this.activeHandle = null;
            this.isGlobalDrag = false;
            document.removeEventListener('mousemove', this._drag);
            document.removeEventListener('touchmove', this._drag);
            document.removeEventListener('mouseup', this._stopDrag);
            document.removeEventListener('touchend', this._stopDrag);
        }
    }

    window.FancyBorderTools.PreviewManager = PreviewManager;
})();