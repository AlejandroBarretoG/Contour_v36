// script_manager.js
(function() {
    'use strict';
    
    // Ruta donde se encuentran los archivos de la aplicación
    const MODULE_DIR = 'tools/'; 
    
    // Lista de módulos con orden de dependencia CRÍTICO:
    const scripts = [
        'color_utils.js',       // 1. Utilidades de conversión (base)
        'state_manager.js',     // 2. Estado
        'i18n_manager.js',      // 3. Gestión de Idiomas
        'css_generator.js',     // 4. Generación de CSS
        'ui_manager.js',        // 5. UI de Inputs
        'preview_manager.js',   // 6. Preview y Handles
        'design_list_manager.js',// 7. Paleta de Diseños
        'color_manager.js',     // 8. Gestión del Selector de Color
        'app.js'                // 9. Coordinador
    ];

    let scriptsLoaded = 0;
    let hasError = false;

    const onScriptLoad = () => {
        scriptsLoaded++;
        // Cuando todos los scripts están cargados, disparamos un evento para inicializar la app
        if (scriptsLoaded === scripts.length && !hasError) {
            document.dispatchEvent(new CustomEvent('fancyBorderModulesLoaded'));
        }
    };

    const onScriptError = (script_name) => {
        console.error(`Error crítico al cargar el script: ${script_name}`);
        hasError = true;
        
        // Mostrar mensaje de error al usuario
        const errorMsg = document.createElement('div');
        errorMsg.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: #dc3545;
            color: white;
            padding: 12px;
            text-align: center;
            z-index: 10000;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            font-size: 14px;
        `;
        errorMsg.textContent = `Error al cargar la aplicación. Por favor, recarga la página.`;
        document.body.appendChild(errorMsg);
    };

    // Recorre y carga cada script desde la carpeta 'tools/'
    scripts.forEach(script_name => {
        const script = document.createElement('script');
        script.src = MODULE_DIR + script_name; 
        script.onload = onScriptLoad;
        script.onerror = () => onScriptError(script_name);
        script.setAttribute('data-script', script_name); // Para debugging
        document.head.appendChild(script);
    });

    // Timeout de seguridad para detectar scripts que no se cargan
    setTimeout(() => {
        if (scriptsLoaded < scripts.length && !hasError) {
            console.warn('Timeout: Algunos scripts no se cargaron en el tiempo esperado');
            // Intentar inicializar de todos modos
            if (scriptsLoaded > 0) {
                document.dispatchEvent(new CustomEvent('fancyBorderModulesLoaded'));
            }
        }
    }, 10000); // 10 segundos de timeout
})();