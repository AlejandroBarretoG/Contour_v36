// tools/app.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};

    const initialize = () => {
        // Obtenemos referencias a todas las clases de managers.
        const { RadiusStateManager, UIManager, PreviewManager, DesignListManager, ColorManager, I18nManager } = window.FancyBorderTools;
        
        // 1. Verificación de seguridad: si alguna clase no se cargó, abortamos.
        if (!RadiusStateManager || !UIManager || !PreviewManager || !DesignListManager || !ColorManager || !I18nManager) {
             console.error("Error de inicialización: Faltan módulos.");
             return;
        }

        // 2. Inicializar el Estado Central (Fuente de verdad)
        const stateManager = new RadiusStateManager();
        
        // 3. Inicializar Managers funcionales (pasándoles el stateManager)
        const uiManager = new UIManager(stateManager);
        const previewManager = new PreviewManager(stateManager);
        const designManager = new DesignListManager(stateManager);
        const colorManager = new ColorManager(stateManager); 
        
        // Función de Renderizado Central: Se llama en cada cambio de estado.
        const updateAll = () => {
             const state = stateManager.getState();
             
             uiManager.update(state);
             previewManager.update(state);
             designManager.update(state);
             colorManager.update(state);
        };

        // 4. Suscribirse al evento de cambio de estado (disparado por stateManager)
        document.addEventListener('stateChange', updateAll);
        
        // 5. Lógica de Cambio de Idioma (I18n)
        const langSelector = document.getElementById('language-selector');
        if (langSelector) {
            // Establecer el idioma inicial basado en el selector (por defecto 'es')
            I18nManager.setLanguage(langSelector.value); 
            
            // Escuchar el cambio en el selector e invocar el setLanguage del manager
            langSelector.addEventListener('change', (e) => {
                I18nManager.setLanguage(e.target.value);
            });
        }
        
        // 6. Renderizado Inicial (Arranca la UI)
        updateAll();
        console.log("Aplicación Border Radius Generator inicializada.");
    };

    window.FancyBorderTools.initializeApp = initialize;
})();