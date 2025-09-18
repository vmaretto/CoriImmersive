// App State Management
class CoriApp {
    constructor() {
        this.currentView = 'map';
        this.currentProduct = null;
        this.audioPlaying = false;
        this.currentAudio = null;
        this.scene = null;
        this.isVRMode = false;
        
        // Product data
        this.products = {
            vino: {
                title: "Vino DOC di Cori",
                shortDescription: "Un vino pregiato dalle colline di Cori",
                extendedDescription: "Il vino DOC di Cori nasce dalle uve coltivate sui terreni vulcanici dei Colli Albani. Caratterizzato da un sapore intenso e un bouquet ricco, questo vino rappresenta la tradizione vinicola millenaria del territorio. Le vigne, esposte a sud-est, beneficiano del clima mediterraneo e della brezza che sale dal mare, conferendo al vino note fresche e minerali uniche.",
                model: "#vino-model",
                audio: "#vino-audio",
                color: "#8b0000"
            },
            olio: {
                title: "Olio Extravergine di Oliva",
                shortDescription: "Olio DOP dalle olive secolari di Cori",
                extendedDescription: "L'olio extravergine di oliva DOP di Cori è ottenuto dalla spremitura a freddo di olive Itrana, Leccino e Frantoio coltivate negli oliveti secolari del territorio. Il sapore è fruttato medio con note di erba fresca e mandorla, con un retrogusto leggermente piccante. La raccolta avviene rigorosamente a mano per preservare l'integrità del frutto e garantire la massima qualità.",
                model: "#olio-model", 
                audio: "#olio-audio",
                color: "#ffd700"
            },
            pane: {
                title: "Pane Casareccio di Cori",
                shortDescription: "Pane tradizionale con lievito madre",
                extendedDescription: "Il pane casareccio di Cori è preparato secondo ricette tramandate da generazioni, utilizzando farine locali macinate a pietra e lievito madre naturale custodito dai fornai del paese. La lunga lievitazione e la cottura nel forno a legna conferiscono a questo pane una crosta dorata e croccante e una mollica morbida e profumata, perfetta per accompagnare i sapori autentici della cucina locale.",
                model: "#pane-model",
                audio: "#pane-audio", 
                color: "#deb887"
            }
        };

        this.init();
    }

    init() {
        // Wait for A-Frame to be ready
        document.addEventListener('DOMContentLoaded', () => {
            this.setupScene();
            this.setupEventListeners();
            this.checkVRCompatibility();
        });
    }

    setupScene() {
        this.scene = document.querySelector('#scene');
        
        // Scene loaded event
        this.scene.addEventListener('loaded', () => {
            console.log('A-Frame scene loaded');
            this.hideLoading();
            this.setupInteractions();
        });

        // VR mode events
        this.scene.addEventListener('enter-vr', () => {
            this.isVRMode = true;
            console.log('Entered VR mode');
        });

        this.scene.addEventListener('exit-vr', () => {
            this.isVRMode = false;
            console.log('Exited VR mode');
        });
    }

    setupEventListeners() {
        // Control buttons
        document.getElementById('back-btn').addEventListener('click', () => {
            this.showMap();
        });

        document.getElementById('info-btn').addEventListener('click', () => {
            this.toggleExtendedInfo();
        });

        document.getElementById('audio-btn').addEventListener('click', () => {
            this.toggleAudio();
        });

        document.getElementById('close-info-btn').addEventListener('click', () => {
            this.hideExtendedInfo();
        });

        // Keyboard shortcuts for desktop
        document.addEventListener('keydown', (e) => {
            if (!this.isVRMode) {
                switch(e.key) {
                    case 'Escape':
                        if (this.currentView === 'product') {
                            this.showMap();
                        }
                        break;
                    case ' ':
                        if (this.currentView === 'product') {
                            e.preventDefault();
                            this.toggleAudio();
                        }
                        break;
                    case 'i':
                        if (this.currentView === 'product') {
                            this.toggleExtendedInfo();
                        }
                        break;
                }
            }
        });
    }

    setupInteractions() {
        console.log('Setting up A-Frame interactions...');
        
        // Hotspot clicks - using multiple event types for better compatibility
        const hotspots = document.querySelectorAll('.hotspot');
        console.log(`Found ${hotspots.length} hotspots to attach click listeners`);
        
        hotspots.forEach((hotspot, index) => {
            const productId = hotspot.dataset.product;
            console.log(`Attaching listeners to hotspot ${index}: ${productId}`);
            
            // Multiple event handlers for better cross-platform support
            const handleClick = (e) => {
                console.log(`Hotspot clicked: ${productId}`);
                e.preventDefault();
                e.stopPropagation();
                if (productId) {
                    console.log(`Showing product: ${productId}`);
                    this.showProduct(productId);
                }
            };
            
            // Standard click
            hotspot.addEventListener('click', handleClick);
            // Mouse down for extra compatibility
            hotspot.addEventListener('mousedown', handleClick);
            // Touch events for mobile
            hotspot.addEventListener('touchstart', handleClick);
            
            // Add visual feedback
            hotspot.addEventListener('mousedown', () => {
                hotspot.setAttribute('scale', '0.9 0.9 0.9');
            });
            
            hotspot.addEventListener('mouseup', () => {
                hotspot.setAttribute('scale', '1 1 1');
            });
        });
        
        // Add hover effects for desktop
        if (!this.isVRMode) {
            const clickables = document.querySelectorAll('.clickable');
            clickables.forEach(element => {
                element.addEventListener('mouseenter', () => {
                    element.setAttribute('scale', '1.2 1.2 1.2');
                });
                
                element.addEventListener('mouseleave', () => {
                    element.setAttribute('scale', '1 1 1');
                });
            });
        }
    }

    checkVRCompatibility() {
        // Check if WebXR is supported
        if ('xr' in navigator) {
            navigator.xr.isSessionSupported('immersive-vr').then((supported) => {
                if (!supported) {
                    this.showVRMessage();
                }
            }).catch(() => {
                this.showVRMessage();
            });
        } else {
            // For devices without WebXR (like mobile), don't show VR message
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            if (!isMobile) {
                this.showVRMessage();
            }
        }
    }

    showVRMessage() {
        const vrCheck = document.getElementById('vr-check');
        vrCheck.classList.remove('hidden');
        
        // Auto-hide after 5 seconds
        setTimeout(() => {
            vrCheck.classList.add('hidden');
        }, 5000);
    }

    hideLoading() {
        const loading = document.getElementById('loading');
        loading.classList.add('hidden');
        
        // Add a visual indicator that JavaScript is working
        const scene = document.querySelector('#scene');
        if (scene) {
            scene.setAttribute('background', 'color: #87CEEB');
            console.log('JavaScript loaded successfully - scene background set');
        }
    }

    showMap() {
        console.log('Showing map view');
        
        // Stop any playing audio
        this.stopAudio();
        
        // Hide product view
        const productView = document.getElementById('product-view');
        productView.setAttribute('visible', 'false');
        
        // Show map view
        const mapView = document.getElementById('map-view');
        mapView.setAttribute('visible', 'true');
        
        // Reset camera position for map view
        const rig = document.getElementById('rig');
        rig.setAttribute('animation', 'property: position; to: 0 1.6 3; dur: 1000; easing: easeInOutQuad');
        
        this.currentView = 'map';
        this.currentProduct = null;
        
        // Clear product model
        const productModel = document.getElementById('product-model');
        productModel.innerHTML = '';
    }

    showProduct(productId) {
        console.log(`Showing product: ${productId}`);
        
        const product = this.products[productId];
        if (!product) return;
        
        this.currentProduct = productId;
        this.currentView = 'product';
        
        // Hide map view
        const mapView = document.getElementById('map-view');
        mapView.setAttribute('visible', 'false');
        
        // Load and show product model
        this.loadProductModel(product);
        
        // Update product info
        this.updateProductInfo(product);
        
        // Show product view
        const productView = document.getElementById('product-view');
        productView.setAttribute('visible', 'true');
        
        // Adjust camera position for product view
        const rig = document.getElementById('rig');
        rig.setAttribute('animation', 'property: position; to: 0 1.6 1; dur: 1000; easing: easeInOutQuad');
    }

    loadProductModel(product) {
        const productModel = document.getElementById('product-model');
        
        // Clear existing model
        productModel.innerHTML = '';
        
        // Try to load GLB model first, fallback to primitive on error
        const modelEntity = document.createElement('a-entity');
        modelEntity.setAttribute('gltf-model', product.model);
        modelEntity.setAttribute('scale', '2 2 2');
        modelEntity.setAttribute('animation__rotate', 'property: rotation; to: 0 360 0; dur: 20000; loop: true; pauseEvents: mouseenter; resumeEvents: mouseleave');
        
        // Add to scene
        productModel.appendChild(modelEntity);
        
        // Handle successful model loading
        modelEntity.addEventListener('model-loaded', () => {
            console.log(`Model loaded: ${this.currentProduct}`);
            
            // Add interaction to stop/start rotation
            modelEntity.addEventListener('mouseenter', () => {
                modelEntity.setAttribute('animation__rotate', 'enabled: false');
            });
            
            modelEntity.addEventListener('mouseleave', () => {
                modelEntity.setAttribute('animation__rotate', 'enabled: true');
            });
        });
        
        // Handle model loading errors and show fallback
        modelEntity.addEventListener('model-error', () => {
            console.warn(`Failed to load model: ${product.model}, showing fallback`);
            this.showFallbackModel(product);
        });
        
        // Timeout fallback for models that don't trigger error events
        setTimeout(() => {
            if (!modelEntity.hasLoaded) {
                console.warn(`Model loading timeout: ${product.model}, showing fallback`);
                this.showFallbackModel(product);
            }
        }, 3000);
    }

    showFallbackModel(product) {
        const productModel = document.getElementById('product-model');
        productModel.innerHTML = '';
        
        // Create fallback geometry based on product type
        let geometry, color;
        switch(this.currentProduct) {
            case 'vino':
                geometry = 'primitive: cylinder; height: 1.5; radius: 0.15';
                color = product.color;
                break;
            case 'olio':
                geometry = 'primitive: cylinder; height: 1.2; radius: 0.12';
                color = product.color;
                break;
            case 'pane':
                geometry = 'primitive: box; width: 1; height: 0.3; depth: 0.8';
                color = product.color;
                break;
            default:
                geometry = 'primitive: box; width: 1; height: 1; depth: 1';
                color = '#cccccc';
        }
        
        const fallbackEntity = document.createElement('a-entity');
        fallbackEntity.setAttribute('geometry', geometry);
        fallbackEntity.setAttribute('material', `color: ${color}`);
        fallbackEntity.setAttribute('animation__rotate', 'property: rotation; to: 0 360 0; dur: 20000; loop: true');
        
        productModel.appendChild(fallbackEntity);
    }

    updateProductInfo(product) {
        // Update title
        document.getElementById('product-title').setAttribute('value', product.title);
        
        // Update short description
        document.getElementById('product-description').setAttribute('value', product.shortDescription);
        
        // Update extended description
        document.getElementById('extended-description').setAttribute('value', product.extendedDescription);
        
        // Reset audio button
        document.getElementById('audio-btn-text').setAttribute('value', '🔊 Audio');
        this.audioPlaying = false;
    }

    toggleExtendedInfo() {
        const extendedInfo = document.getElementById('extended-info');
        const isVisible = extendedInfo.getAttribute('visible') === 'true';
        
        if (isVisible) {
            this.hideExtendedInfo();
        } else {
            this.showExtendedInfo();
        }
    }

    showExtendedInfo() {
        const extendedInfo = document.getElementById('extended-info');
        extendedInfo.setAttribute('visible', 'true');
        extendedInfo.setAttribute('animation', 'property: position; from: 0 -2 -0.5; to: 0 -2 0.5; dur: 500; easing: easeOutQuad');
    }

    hideExtendedInfo() {
        const extendedInfo = document.getElementById('extended-info');
        extendedInfo.setAttribute('animation', 'property: position; from: 0 -2 0.5; to: 0 -2 -0.5; dur: 500; easing: easeInQuad');
        
        setTimeout(() => {
            extendedInfo.setAttribute('visible', 'false');
        }, 500);
    }

    toggleAudio() {
        if (!this.currentProduct) return;
        
        const product = this.products[this.currentProduct];
        const audioElement = document.querySelector(product.audio);
        const audioBtn = document.getElementById('audio-btn-text');
        
        if (!audioElement) {
            console.warn('Audio not found for product:', this.currentProduct);
            return;
        }
        
        if (this.audioPlaying && this.currentAudio === audioElement) {
            // Pause current audio
            audioElement.pause();
            audioBtn.setAttribute('value', '🔊 Audio');
            this.audioPlaying = false;
        } else {
            // Stop any other audio first
            this.stopAudio();
            
            // Play new audio
            audioElement.currentTime = 0;
            audioElement.play().then(() => {
                audioBtn.setAttribute('value', '⏸ Pausa');
                this.audioPlaying = true;
                this.currentAudio = audioElement;
                
                // Handle audio end
                audioElement.addEventListener('ended', () => {
                    audioBtn.setAttribute('value', '🔊 Audio');
                    this.audioPlaying = false;
                    this.currentAudio = null;
                });
                
            }).catch((error) => {
                console.warn('Audio playback failed:', error);
                audioBtn.setAttribute('value', '❌ Audio');
            });
        }
    }

    stopAudio() {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
        }
        
        document.getElementById('audio-btn-text').setAttribute('value', '🔊 Audio');
        this.audioPlaying = false;
        this.currentAudio = null;
    }
}

// Global functions for HTML events
function enterExperience() {
    const vrCheck = document.getElementById('vr-check');
    if (vrCheck) {
        vrCheck.classList.add('hidden');
    }
}

// Initialize app when DOM is ready
let coriApp;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        coriApp = new CoriApp();
    });
} else {
    coriApp = new CoriApp();
}

// Export for debugging
window.coriApp = coriApp;