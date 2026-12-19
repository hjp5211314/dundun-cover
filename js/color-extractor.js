

import { rgbToHex, darkenColor } from './utils/color.js';

class ColorExtractor {
    constructor() {
        this.colorThief = null;
        this.init();
    }

    init() {

        const checkColorThief = setInterval(() => {
            if (typeof ColorThief !== 'undefined') {
                this.colorThief = new ColorThief();
                clearInterval(checkColorThief);

            }
        }, 100);

        const autoColorBtn = document.getElementById('autoColor');
        autoColorBtn.addEventListener('click', () => this.extractColors());
    }

    extractColors() {
        if (!window.imageHandler || !window.imageHandler.hasImage()) {
            return;
        }

        if (!this.colorThief) {
            return;
        }

        const iconImage = document.getElementById('iconImage');
        
      
        if (!iconImage.complete) {
            return;
        }

        try {
           
            const dominantColor = this.colorThief.getColor(iconImage);
            
          
            const palette = this.colorThief.getPalette(iconImage, 5);
            
          
            const color1 = rgbToHex(dominantColor[0], dominantColor[1], dominantColor[2]);
            
        
            let color2;
            if (palette.length > 1) {
                color2 = rgbToHex(palette[1][0], palette[1][1], palette[1][2]);
            } else {
           
                color2 = darkenColor(color1, 20);
            }
            
       
            this.applyColors(color1, color2);
        } catch (error) {
            console.error('取色失败:', error);
        }
    }

    applyColors(color1, color2) {
        const bgColor1Input = document.getElementById('bgColor1');
        const bgColor2Input = document.getElementById('bgColor2');
        
        bgColor1Input.value = color1;
        bgColor2Input.value = color2;
        
    
        if (window.backgroundManager) {
            window.backgroundManager.updateBackground();
        }
    }

}


window.colorExtractor = new ColorExtractor();
