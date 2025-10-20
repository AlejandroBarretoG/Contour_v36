/*
 * Versión: v1.6
 * Reseña de Cambios: Se actualiza la función de randomización (`_randomizeDesign`) para que genere
 * valores para el nuevo estado `contourRadii`, corrigiendo el comportamiento del botón "¡Sorpréndeme!".
 */
// tools/ui_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};
    
    class UIManager {
        constructor(stateManager) {
            this.stateManager = stateManager;
            this.dom = {
                body: document.body,
                modeSimpleBtn: document.getElementById('mode-simple'),
                modeAdvancedBtn: document.getElementById('mode-advanced'),
                randomizeBtn: document.getElementById('randomize-button'),
                slidersAdvanced: document.querySelector('.sliders-advanced'),
                slidersSimple: document.querySelector('.sliders-simple'),
                shapeTypeSelector: document.getElementById('shape-type-selector'),
                radiusGroup: document.getElementById('radius-group-container'),
                contourCornerGroup: document.getElementById('contour-corner-group'),
                superellipseGroup: document.getElementById('superellipse-group'),
                superellipseSlider: document.getElementById('superellipse-slider'),
                simpleRadiusSlider: document.getElementById('simple-radius-slider'),
                superellipseValue: document.getElementById('superellipse-value'),
                simpleRadiusValue: document.getElementById('simple-radius-value')
            };
            this._collectInputReferences();
            this._initEventListeners();
        }

        _collectInputReferences() {
            this.inputs = {
                tlh: document.getElementById('tlh'), tlv: document.getElementById('tlv'),
                trh: document.getElementById('trh'), trv: document.getElementById('trv'),
                brh: document.getElementById('brh'), brv: document.getElementById('brv'),
                blh: document.getElementById('blh'), blv: document.getElementById('blv'),
                top: document.getElementById('simple-top'), bottom: document.getElementById('simple-bottom'),
                left: document.getElementById('simple-left'), right: document.getElementById('simple-right'),
                'contour-tl': document.getElementById('contour-tl'),
                'contour-tr': document.getElementById('contour-tr'),
                'contour-br': document.getElementById('contour-br'),
                'contour-bl': document.getElementById('contour-bl')
            };
        }

        update(state) {
            const isRounded = state.shapeType === 'rounded';
            const isRadiusContour = state.shapeType === 'radius-contour';
            const isSuperellipse = state.shapeType === 'superellipse';

            this.dom.radiusGroup.style.display = isRounded ? 'block' : 'none';
            this.dom.contourCornerGroup.style.display = isRadiusContour ? 'block' : 'none';
            this.dom.superellipseGroup.style.display = isSuperellipse ? 'block' : 'none';
            
            this.dom.shapeTypeSelector.value = state.shapeType;

            if (this.dom.superellipseValue) this.dom.superellipseValue.textContent = state.superellipseValue.toFixed(1);
            if (this.dom.simpleRadiusValue) this.dom.simpleRadiusValue.textContent = state.simpleBorderRadius;

            if (isRounded) {
                const isSimple = state.mode === 'simple';
                this.dom.body.classList.toggle('mode-simple', isSimple);
                this.dom.body.classList.toggle('mode-advanced', !isSimple);
                this.dom.modeSimpleBtn.classList.toggle('active', isSimple);
                this.dom.modeAdvancedBtn.classList.toggle('active', !isSimple);
                this.dom.slidersAdvanced.style.display = !isSimple ? 'grid' : 'none';
                this.dom.slidersSimple.style.display = isSimple ? 'grid' : 'none';
                
                const currentRadii = isSimple ? state.simpleRadii : state.radii;
                Object.keys(currentRadii).forEach(key => {
                    if (this.inputs[key]) this.inputs[key].value = currentRadii[key];
                });
            }

            if (isRadiusContour) {
                Object.keys(state.contourRadii).forEach(key => {
                    const inputId = `contour-${key}`;
                    if (this.inputs[inputId]) {
                        this.inputs[inputId].value = state.contourRadii[key];
                    }
                });
            }

            if (isSuperellipse) {
                if (this.dom.superellipseSlider) this.dom.superellipseSlider.value = state.superellipseValue;
                if (this.dom.simpleRadiusSlider) this.dom.simpleRadiusSlider.value = state.simpleBorderRadius;
            }
        }

        _initEventListeners() {
            if (this.dom.modeSimpleBtn) this.dom.modeSimpleBtn.addEventListener('click', () => this.stateManager.updateState({ mode: 'simple' }));
            if (this.dom.modeAdvancedBtn) this.dom.modeAdvancedBtn.addEventListener('click', () => this.stateManager.updateState({ mode: 'advanced' }));
            if (this.dom.randomizeBtn) this.dom.randomizeBtn.addEventListener('click', () => this._randomizeDesign());
            if (this.dom.shapeTypeSelector) this.dom.shapeTypeSelector.addEventListener('change', (e) => this.stateManager.updateState({ shapeType: e.target.value }));
            
            if (this.dom.superellipseSlider) this.dom.superellipseSlider.addEventListener('input', (e) => this.stateManager.updateState({ superellipseValue: parseFloat(e.target.value) }));
            if (this.dom.simpleRadiusSlider) this.dom.simpleRadiusSlider.addEventListener('input', (e) => this.stateManager.updateState({ simpleBorderRadius: parseInt(e.target.value, 10) }));
            
            Object.values(this.inputs).forEach(input => {
                if (input) input.addEventListener('input', (e) => this._handleInputChange(e.target));
            });
        }

        _randomizeDesign() {
            const shapeTypes = ['rounded', 'radius-contour', 'superellipse'];
            const modes = ['advanced', 'simple'];
            
            const randomState = {
                shapeType: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
                superellipseValue: parseFloat((Math.random() * 10 - 5).toFixed(1)),
                simpleBorderRadius: Math.floor(Math.random() * 150),
                mode: modes[Math.floor(Math.random() * modes.length)],
                radii: {
                    tlh: Math.floor(Math.random() * 100), tlv: Math.floor(Math.random() * 100),
                    trh: Math.floor(Math.random() * 100), trv: Math.floor(Math.random() * 100),
                    brh: Math.floor(Math.random() * 100), brv: Math.floor(Math.random() * 100),
                    blh: Math.floor(Math.random() * 100), blv: Math.floor(Math.random() * 100)
                },
                simpleRadii: {
                    top: Math.floor(Math.random() * 100), bottom: Math.floor(Math.random() * 100),
                    left: Math.floor(Math.random() * 100), right: Math.floor(Math.random() * 100)
                },
                contourRadii: { // <-- AÑADIDO
                    tl: Math.floor(Math.random() * 100), tr: Math.floor(Math.random() * 100),
                    br: Math.floor(Math.random() * 100), bl: Math.floor(Math.random() * 100)
                },
                backgroundColor: {
                    r: Math.floor(Math.random() * 255), g: Math.floor(Math.random() * 255),
                    b: Math.floor(Math.random() * 255), a: 1
                },
                activeDesignIndex: -1
            };
            this.stateManager.updateState(randomState);
        }
        
        _handleInputChange(target) {
            const value = Math.max(0, Math.min(100, Number(target.value)));
            const state = this.stateManager.getState();
            let stateUpdate = {};

            if (target.id.startsWith('contour-')) {
                const key = target.id.replace('contour-', '');
                stateUpdate = { contourRadii: { ...state.contourRadii, [key]: value } };
            } else if (state.mode === 'advanced') {
                const key = target.id;
                stateUpdate = { radii: { ...state.radii, [key]: value } };
            } else { // simple
                const key = target.id.replace('simple-', '');
                stateUpdate = { simpleRadii: { ...state.simpleRadii, [key]: value } };
            }
            
            this.stateManager.updateState(stateUpdate);
        }
    }

    window.FancyBorderTools.UIManager = UIManager;
})();