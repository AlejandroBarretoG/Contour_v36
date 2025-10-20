// tools/color_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};

    class ColorManager {
        constructor(stateManager) {
            this.stateManager = stateManager;
            
            // Estado inicial del color (debe coincidir con state_manager)
            this.color = { r: 131, g: 58, b: 180, a: 1 }; 

            this.dom = {
                // Solo necesitamos el input nativo y su botón de activación
                nativeColorInput: document.getElementById('native-color-input'),
                nativePickerBtn: document.getElementById('native-picker-btn'),
            };
            
            this._initEventListeners();
        }

        update(state) {
            // Sincroniza el color del input nativo cuando el estado cambia (ej: al aplicar un diseño de la paleta)
            this.color = state.backgroundColor;
            const hex = window.FancyBorderTools.rgbToHex(this.color.r, this.color.g, this.color.b);
            
            if (this.dom.nativeColorInput) {
                this.dom.nativeColorInput.value = hex;
            }
        }

        render() {
            // En esta versión simplificada, 'render' solo sincroniza el input nativo (hecho en update).
        }

        _initEventListeners() {
            // Eventos nativos del selector
            if (this.dom.nativePickerBtn && this.dom.nativeColorInput) {
                // 1. Manejar el clic del botón para abrir el selector
                this.dom.nativePickerBtn.addEventListener('click', () => {
                     this.dom.nativeColorInput.click();
                });
                
                // 2. Manejar el evento 'input' cuando el usuario selecciona un color
                this.dom.nativeColorInput.addEventListener('input', e => this._handleHexChange(e.target.value));
            }
        }
        
        _handleHexChange(hexValue) {
            // Obtener el color RGB del valor HEX
            const newRgb = window.FancyBorderTools.hexToRgb(hexValue);
            
            // Notificar al StateManager con el nuevo RGB (Alpha se mantiene en 1.0 por defecto en el input color)
            this._notifyChange({ ...newRgb, a: this.color.a });
        }
        
        _notifyChange(newColorData) {
            // Merge del color actual con los nuevos datos
            const finalColor = { ...this.color, ...newColorData };
            
            // Sincronizar el estado interno del manager
            this.color = finalColor;
            
            // Notificar al StateManager principal para que el preview se actualice
            this.stateManager.updateState({ backgroundColor: finalColor });
        }
    }

    window.FancyBorderTools.ColorManager = ColorManager;
})();
