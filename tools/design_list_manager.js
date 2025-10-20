/*
 * Versión: v2.7
 * Reseña de Cambios: Se modifica la función `render` para que las muestras de la paleta
 * utilicen una estructura de dos divs. Un div exterior actúa como un contenedor cuadrado
 * estandarizado, y uno interior muestra la forma y el color guardados.
 */
// tools/design_list_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};
    
    class DesignListManager {
        constructor(stateManager) {
            this.stateManager = stateManager;
            this.container = document.getElementById('design-list-section');
            this.state = { 
                designs: this._loadDesigns(), 
                activeDesignIndex: -1 
            };
            this.listContainer = this.container.querySelector('.design-list'); 
            
            this._createButtonAndUI(); 
            this._initEventListeners();
        }
        
        _loadDesigns() {
            try {
                const savedDesigns = localStorage.getItem('fancyBorderDesignList_v33'); 
                return savedDesigns ? JSON.parse(savedDesigns) : [];
            } catch (e) {
                console.error("Error loading design list from localStorage", e);
                return [];
            }
        }
        
        _saveDesigns() {
            localStorage.setItem('fancyBorderDesignList_v33', JSON.stringify(this.state.designs));
        }

        update(state) {
            this.state.activeDesignIndex = state.activeDesignIndex;
            this.render();
        }
        
        _createButtonAndUI() {
            const previewHeader = document.querySelector('.preview-section .section-header');
            const headerButtons = previewHeader ? previewHeader.querySelector('.header-buttons') : null;
            
            if (headerButtons && !document.getElementById('add-design-btn')) {
                const addBtn = document.createElement('button');
                addBtn.id = 'add-design-btn';
                addBtn.title = 'Guardar Diseño Actual';
                addBtn.className = 'layer-visualizer-btn';
                addBtn.innerHTML = '<span class="material-symbols-outlined">add</span>';
                
                headerButtons.prepend(addBtn);
            }
        }

        render() {
            this.listContainer.innerHTML = '';
            
            this.state.designs.forEach((design, index) => {
                const itemEl = document.createElement('div');
                itemEl.className = 'design-swatch';
                itemEl.dataset.index = index;

                const previewEl = document.createElement('div');
                previewEl.className = 'swatch-preview';

                const styleData = window.FancyBorderTools.generateContourStyle(design);
                const swatchStyle = styleData.previewStyle;

                Object.assign(previewEl.style, {
                    backgroundColor: swatchStyle['background-color'],
                    borderRadius: swatchStyle['border-radius']
                });
                
                if (design.shapeType === 'superellipse') {
                    previewEl.style.cornerShape = swatchStyle['corner-shape'];
                    if (swatchStyle['-webkit-corner-shape']) {
                        previewEl.style.setProperty('-webkit-corner-shape', swatchStyle['-webkit-corner-shape']);
                    }
                }
                
                if (index === this.state.activeDesignIndex) {
                    itemEl.classList.add('active-design');
                }

                itemEl.appendChild(previewEl);
                this.listContainer.appendChild(itemEl);
            });
        }
        
        _addCurrentDesign() {
             const currentState = this.stateManager.getState();
             if (!currentState) return;

             const newDesign = {
                shapeType: currentState.shapeType,
                superellipseValue: currentState.superellipseValue,
                simpleBorderRadius: currentState.simpleBorderRadius,
                mode: currentState.mode,
                radii: { ...currentState.radii },
                simpleRadii: { ...currentState.simpleRadii },
                contourRadii: { ...currentState.contourRadii },
                backgroundColor: { ...currentState.backgroundColor },
             };

             if (this.state.designs.length >= 20) {
                 this.state.designs.shift();
             }
             
             this.state.designs.push(newDesign);
             this._saveDesigns();
             
             this.stateManager.updateState({ activeDesignIndex: this.state.designs.length - 1 });
        }
        
        _applyDesign(index) {
            const design = this.state.designs[index];
            if (!design) return;
            
            this.stateManager.updateState({ 
                ...design,
                activeDesignIndex: index
            });
        }

        _initEventListeners() {
            const header = document.querySelector('.preview-section .section-header');
            if (header) {
                header.addEventListener('click', (e) => {
                    if (e.target.closest('#add-design-btn')) {
                        this._addCurrentDesign();
                    }
                });
            }

            this.listContainer.addEventListener('click', e => {
                const swatch = e.target.closest('.design-swatch');
                if (!swatch) return;
                
                const index = parseInt(swatch.dataset.index, 10);

                if (e.detail === 2) {
                    this.state.designs.splice(index, 1);
                    this._saveDesigns();
                    this.stateManager.updateState({ activeDesignIndex: -1 });
                } else {
                    this._applyDesign(index);
                }
            });
        }
    }

    window.FancyBorderTools.DesignListManager = DesignListManager;
})();