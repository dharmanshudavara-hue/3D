import React, { forwardRef, useMemo } from 'react';
import { Effect } from 'postprocessing';
import { useTheme } from '../../context/ThemeContext';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const fragmentShader = `
uniform float uDarkness;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
    vec3 color = inputColor.rgb;
    
    // Calculate how "yellow/warm" the pixel is
    // Yellow is high Red, high Green, low Blue.
    float yellowness = max(0.0, min(color.r, color.g) - color.b * 1.5);
    
    // Calculate grayscale luminance
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    vec3 mono = vec3(luma);
    
    // Create the night color (darker monochrome with a slight blue tint)
    vec3 nightColor = mono * uDarkness;
    nightColor.b += 0.08 * (1.0 - uDarkness); // add moonlight blue tint
    nightColor.r -= 0.02 * (1.0 - uDarkness);
    
    // Mix based on yellowness to keep lamps bright and warm
    vec3 finalColor = mix(nightColor, color, smoothstep(0.05, 0.3, yellowness) * (1.0 - uDarkness));
    
    outputColor = vec4(finalColor, inputColor.a);
}
`;

class SelectiveColorEffectImpl extends Effect {
    constructor({ darkness = 1.0 } = {}) {
        super('SelectiveColorEffect', fragmentShader, {
            uniforms: new Map([
                ['uDarkness', { value: new THREE.Uniform(darkness) }]
            ])
        });
        this.darkness = darkness;
    }
    update(renderer, inputBuffer, deltaTime) {
        this.uniforms.get('uDarkness').value = this.darkness;
    }
}

// React wrapper for the custom effect
export const SelectiveColorEffect = forwardRef(function SelectiveColorEffect(props, ref) {
    const { isDarkMode } = useTheme();
    
    const effect = useMemo(() => new SelectiveColorEffectImpl(), []);
    
    // Smoothly animate the darkness uniform based on theme
    useFrame((state, delta) => {
        const targetDarkness = isDarkMode ? 0.35 : 1.0;
        // smooth lerp
        effect.darkness += (targetDarkness - effect.darkness) * (delta * 4.0);
    });
    
    return <primitive ref={ref} object={effect} dispose={null} />;
});
