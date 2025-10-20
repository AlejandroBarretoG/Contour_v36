/*
 * Versión: v1.9
 * Reseña de Cambios: Se corrige la generación de CSS para `radius-contour`. Ahora utiliza 
 * la sintaxis correcta de 4 valores para `border-radius`, asegurando una visualización correcta.
 */
// tools/css_generator.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};
    const getRgbaString = (c) => `rgba(${c.r}, ${c.g}, ${c.b}, ${c.a})`;

    function generateContourStyle(state) {
        const validated = { ...state,
            superellipseValue: Math.max(-5, Math.min(5, state.superellipseValue || 1)),
            simpleBorderRadius: Math.max(0, Math.min(150, state.simpleBorderRadius || 45))
        };
        const { shapeType, radii, backgroundColor, superellipseValue, simpleBorderRadius, contourRadii } = validated;
        let finalCssProperty = '';
        let styleForPreview = {
            'background-color': getRgbaString(backgroundColor),
            'border-radius': '0', 'clip-path': 'none', 'corner-shape': 'initial', '-webkit-corner-shape': 'initial'
        };

        switch (shapeType) {
            case 'rounded':
                const radiusCssValue = `${radii.tlh}% ${radii.trh}% ${radii.brh}% ${radii.blh}% / ${radii.tlv}% ${radii.trv}% ${radii.brv}% ${radii.blv}%`;
                finalCssProperty = `border-radius: ${radiusCssValue};`;
                styleForPreview['border-radius'] = radiusCssValue;
                break;
            case 'radius-contour':
                const contourCssValue = `${contourRadii.tl}% ${contourRadii.tr}% ${contourRadii.br}% ${contourRadii.bl}%`;
                finalCssProperty = `border-radius: ${contourCssValue};`;
                styleForPreview['border-radius'] = contourCssValue;
                break;
            case 'superellipse':
                const seValue = `superellipse(${superellipseValue})`;
                finalCssProperty = `border-radius: ${simpleBorderRadius}px;\ncorner-shape: ${seValue};\n-webkit-corner-shape: ${seValue};`;
                styleForPreview['border-radius'] = `${simpleBorderRadius}px`;
                styleForPreview['corner-shape'] = seValue;
                styleForPreview['-webkit-corner-shape'] = seValue;
                break;
            default:
                 const defaultCssValue = `${radii.tlh}% ${radii.trh}% ${radii.brh}% ${radii.blh}% / ${radii.tlv}% ${radii.trv}% ${radii.brv}% ${radii.blv}%`;
                 finalCssProperty = `border-radius: ${defaultCssValue};`;
                 styleForPreview['border-radius'] = defaultCssValue;
        }
        return { 'cssString': finalCssProperty, 'previewStyle': styleForPreview };
    }
    window.FancyBorderTools.generateContourStyle = generateContourStyle;
})();