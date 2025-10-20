/*
 * Versión: v2.2
 * Reseña de Cambios: Se corrige la fórmula de `brh` en `mapSimpleToAdvanced`. Se reintroduce
 * el cálculo inverso (`100 - value`) para asegurar que el manejador inferior en modo
 * "Simétrico" se mueva de forma simétrica y opuesta, como es esperado.
 */
// tools/state_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};
    class RadiusStateManager {
        constructor() {
            this.state = {
                shapeType: 'rounded',
                superellipseValue: 1,
                simpleBorderRadius: 45,
                mode: 'advanced',
                radii: { tlh: 48, tlv: 48, trh: 48, trv: 48, brh: 48, brv: 48, blh: 48, blv: 48 },
                simpleRadii: { top: 50, bottom: 50, left: 50, right: 50 },
                contourRadii: { tl: 25, tr: 25, br: 25, bl: 25 },
                backgroundColor: { r: 131, g: 58, b: 180, a: 1 },
                activeDesignIndex: -1
            };
            this._runMappingLogic();
        }
        getState() { return this.state; }
        updateState(newStatePart) {
            this.state = { ...this.state, ...newStatePart };
            if (newStatePart.radii || newStatePart.simpleRadii || newStatePart.mode) {
                this._runMappingLogic();
            }
            this._dispatchEvent('stateChange', { state: this.state });
        }
        mapAdvancedToSimple() {
            const { radii } = this.state;
            this.state.simpleRadii = {
                top: Math.round((radii.tlh + (100 - radii.trh)) / 2),
                bottom: Math.round((radii.blh + (100 - radii.brh)) / 2),
                left: Math.round((radii.tlv + (100 - radii.blv)) / 2),
                right: Math.round((radii.trv + (100 - radii.brv)) / 2)
            };
        }
        mapSimpleToAdvanced() {
            const { simpleRadii } = this.state;
            const clamp = (v) => Math.max(0, Math.min(100, v));
            
            this.state.radii = {
                tlh: clamp(simpleRadii.top - 2),
                trh: clamp(100 - simpleRadii.top - 2),
                tlv: clamp(simpleRadii.left - 2),
                trv: clamp(simpleRadii.right - 2),
                blh: clamp(simpleRadii.bottom - 2),
                brh: clamp(100 - simpleRadii.bottom - 2), // CORREGIDO
                blv: clamp(100 - simpleRadii.left - 2),
                brv: clamp(100 - simpleRadii.right - 2)
            };
        }

        _runMappingLogic() {
            if (this.state.shapeType === 'rounded') {
                if (this.state.mode === 'simple') {
                    this.mapSimpleToAdvanced();
                } else {
                    this.mapAdvancedToSimple();
                }
            }
        }
        _dispatchEvent(eventName, detail) {
            document.dispatchEvent(new CustomEvent(eventName, { detail, bubbles: true }));
        }
    }
    window.FancyBorderTools.RadiusStateManager = RadiusStateManager;
})();