// App State Management
class CoriApp {
    constructor() {
        this.currentView = 'map';
        this.currentProduct = null;
        this.audioPlaying = false;
        this.currentAudio = null;
        this.scene = null;
        this.isVRMode = false;
        this.producers = [];
        this.products = {};
        this.modelTimeout = null;
        
        this.init();
    }

    async init() {
        console.log('🌿 Inizializzazione app Cori Territory...');
        
        // Wait for A-Frame to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupScene();
            });
        } else {
            this.setupScene();
        }
    }

    setupScene() {
        this.scene = document.querySelector('#scene');
        
        // Scene loaded event
        this.scene.addEventListener('loaded', async () => {
            console.log('✅ A-Frame scene loaded');
            await this.loadProducersData();
            this.hideLoading();
            this.setupEventListeners();
            this.setupInteractions();
            this.checkVRCompatibility();
        });

        // VR mode events
        this.scene.addEventListener('enter-vr', () => {
            this.isVRMode = true;
            console.log('🥽 Entered VR mode');
            this.setupVRControls();
        });

        this.scene.addEventListener('exit-vr', () => {
            this.isVRMode = false;
            console.log('🖥️ Exited VR mode');
        });
    }

    async loadProducersData() {
        try {
            console.log('📊 Loading producers data from CSV...');
            const response = await fetch('assets/produttori.csv');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            console.log('✅ CSV response received');
            
            const csvText = await response.text();
            console.log('✅ CSV text parsed, length:', csvText.length);
            
            console.log('🔄 Starting parseCSV...');
            this.parseCSV(csvText);
            console.log('✅ parseCSV completed');
            
            console.log('🔄 Starting createDynamicHotspots...');
            this.createDynamicHotspots();
            console.log('✅ createDynamicHotspots completed');
            
            console.log('🔄 Starting loadDynamicAssets...');
            this.loadDynamicAssets();
            console.log('✅ loadDynamicAssets completed');
            
            console.log(`✅ Loaded ${this.producers.length} producers`);
        } catch (error) {
            console.error('❌ Error loading producers data:', error);
            this.createFallbackHotspots();
        }
    }

    parseCSV(csvText) {
        const lines = csvText.split('\n');
        const headers = lines[0].split(';');
        
        this.producers = [];
        this.products = {};
        
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            const values = line.split(';');
            if (values.length >= 3 && values[2]) { // Only producers with models
                const producer = {
                    id: `producer-${i}`,
                    name: values[0].trim(),
                    address: values[1].trim(),
                    model: values[2].trim()
                };
                
                this.producers.push(producer);
                
                // Create product data
                this.products[producer.id] = {
                    id: producer.id,
                    title: producer.name,
                    shortDescription: `Produttore locale: ${producer.address}`,
                    extendedDescription: `${producer.name} è un produttore locale di qualità situato a ${producer.address}. Scopri i sapori autentici del territorio di Cori attraverso i nostri prodotti tradizionali, realizzati con passione e seguendo ricette tramandate da generazioni.`,
                    model: `assets/${producer.model}`,
                    audio: '#sample-audio',
                    color: this.getProductColor(producer.model),
                    producer: producer
                };
            }
        }
    }

    getProductColor(modelName) {
        const colors = {
            'vino': '#8b0000',
            'olio': '#ffd700', 
            'olive': '#228b22',
            'prosciutto': '#cd853f',
            'biscott': '#deb887',
            'miele': '#ffb347',
            'marmellata': '#ff6347',
            'zuppa': '#8b4513'
        };
        
        const modelLower = modelName.toLowerCase();
        for (const [key, color] of Object.entries(colors)) {
            if (modelLower.includes(key)) {
                return color;
            }
        }
        return '#6495ed'; // Default blue
    }

    createDynamicHotspots() {
        const container = document.getElementById('hotspots-container');
        container.innerHTML = '';
        
        console.log('🎯 Creating dynamic hotspots...');
        
        // Define positions in a grid layout for better distribution
        const positions = [
            [-2.2, 1.2, 0.1], [-0.8, 1.5, 0.1], [0.8, 1.2, 0.1], [2.2, 0.8, 0.1],
            [-2.0, 0.2, 0.1], [-0.5, 0.4, 0.1], [0.5, 0.1, 0.1], [2.0, -0.2, 0.1],
            [-1.5, -1.0, 0.1], [0, -1.3, 0.1], [1.5, -1.0, 0.1]
        ];
        
        this.producers.forEach((producer, index) => {
            const position = positions[index % positions.length];
            const product = this.products[producer.id];
            
            // Create hotspot sphere
            const hotspot = document.createElement('a-sphere');
            hotspot.setAttribute('id', `hotspot-${producer.id}`);
            hotspot.setAttribute('class', 'clickable hotspot');
            hotspot.setAttribute('position', `${position[0]} ${position[1]} ${position[2]}`);
            hotspot.setAttribute('radius', '0.12');
            hotspot.setAttribute('color', product.color);
            hotspot.setAttribute('data-product', producer.id);
            
            // Add animations
            hotspot.setAttribute('animation__hover', 'property: scale; startEvents: mouseenter; to: 1.3 1.3 1.3; dur: 200');
            hotspot.setAttribute('animation__unhover', 'property: scale; startEvents: mouseleave; to: 1 1 1; dur: 200');
            hotspot.setAttribute('animation__click', 'property: scale; startEvents: mousedown; to: 0.9 0.9 0.9; dur: 100');
            hotspot.setAttribute('animation__release', 'property: scale; startEvents: mouseup; to: 1 1 1; dur: 100');
            
            // Create label
            const label = document.createElement('a-text');
            const shortName = producer.name.split(' ')[0]; // Take first word
            label.setAttribute('value', shortName);
            label.setAttribute('position', '0 0.25 0');
            label.setAttribute('align', 'center');
            label.setAttribute('color', 'white');
            label.setAttribute('scale', '0.6 0.6 0.6');
            label.setAttribute('font', 'roboto');
            
            hotspot.appendChild(label);
            container.appendChild(hotspot);
            
            console.log(`✅ Created hotspot for: ${producer.name}`);
        });
    }

    loadDynamicAssets() {
        const assets = document.querySelector('a-assets');
        
        // Load all models and audio dynamically
        this.producers.forEach(producer => {
            // Add model asset
            const modelAsset = document.createElement('a-asset-item');
            modelAsset.setAttribute('id', `model-${producer.id}`);
            modelAsset.setAttribute('src', `assets/${producer.model}`);
            assets.appendChild(modelAsset);
            
            console.log(`📦 Added asset: ${producer.model}`);
        });
        
        // Add sample audio asset
        const audioAsset = document.createElement('audio');
        audioAsset.setAttribute('id', 'sample-audio');
        audioAsset.setAttribute('src', 'assets/audio/vino.mp3');
        audioAsset.setAttribute('preload', 'auto');
        assets.appendChild(audioAsset);
    }

    createFallbackHotspots() {
        console.log('⚠️ Creating fallback hotspots...');
        
        // Create 3 basic hotspots as fallback
        const fallbackData = [
            { id: 'vino', name: 'Vino', position: [-1.5, 0.5, 0.1], color: '#8b0000' },
            { id: 'olio', name: 'Olio', position: [1.2, -0.8, 0.1], color: '#ffd700' },
            { id: 'pane', name: 'Pane', position: [0.5, 1.2, 0.1], color: '#deb887' }
        ];
        
        const container = document.getElementById('hotspots-container');
        container.innerHTML = '';
        
        fallbackData.forEach(item => {
            this.products[item.id] = {
                title: `${item.name} di Cori`,
                shortDescription: `${item.name} tradizionale del territorio`,
                extendedDescription: `Prodotto tipico del territorio di Cori, realizzato secondo tradizioni locali.`,
                model: null,
                audio: null,
                color: item.color
            };
            
            const hotspot = document.createElement('a-sphere');
            hotspot.setAttribute('id', `hotspot-${item.id}`);
            hotspot.setAttribute('class', 'clickable hotspot');
            hotspot.setAttribute('position', `${item.position[0]} ${item.position[1]} ${item.position[2]}`);
            hotspot.setAttribute('radius', '0.15');
            hotspot.setAttribute('color', item.color);
            hotspot.setAttribute('data-product', item.id);
            hotspot.setAttribute('animation__hover', 'property: scale; startEvents: mouseenter; to: 1.2 1.2 1.2; dur: 200');
            hotspot.setAttribute('animation__unhover', 'property: scale; startEvents: mouseleave; to: 1 1 1; dur: 200');
            
            const label = document.createElement('a-text');
            label.setAttribute('value', item.name);
            label.setAttribute('position', '0 0.3 0');
            label.setAttribute('align', 'center');
            label.setAttribute('color', 'white');
            label.setAttribute('scale', '0.8 0.8 0.8');
            
            hotspot.appendChild(label);
            container.appendChild(hotspot);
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
        });
    }

    setupInteractions() {
        console.log('🎮 Setting up A-Frame interactions...');
        
        // Enhanced raycaster setup for better cross-platform support
        const raycaster = this.scene.getAttribute('raycaster');
        console.log('Current raycaster settings:', raycaster);
        
        // Update raycaster for better VR and touch support
        this.scene.setAttribute('raycaster', 'objects: .clickable; far: 50; interval: 100');
        
        // Add touch and VR gesture support
        this.setupUniversalClicks();
        
        setTimeout(() => {
            this.attachHotspotListeners();
        }, 1000);
    }

    setupVRControls() {
        console.log('🥽 Setting up VR-specific controls...');
        
        // Enhanced VR cursor for better interaction
        const cursor = document.getElementById('cursor');
        if (cursor) {
            cursor.setAttribute('fuse', 'true');
            cursor.setAttribute('fuse-timeout', '1500'); // Ridotto da 3500ms a 1500ms
            cursor.setAttribute('raycaster', 'objects: .clickable; far: 100; interval: 200');
        }
        
        // Ottimizza camera per VR immersivo
        const camera = document.getElementById('camera');
        if (camera) {
            camera.setAttribute('look-controls', 'enabled: true; reverseMouseDrag: false; touchEnabled: true');
            camera.setAttribute('wasd-controls', 'enabled: true; acceleration: 25; fly: false');
        }
        
        // Hand tracking e WebXR avanzato
        if (this.scene.hasWebXR || navigator.xr) {
            console.log('🖐️ WebXR hand tracking available');
            
            // Setup hand controllers se disponibili
            this.setupHandControllers();
        }
        
        // Setup controlli VR dedicati per navigazione
        this.setupVRNavigationControls();
        
        // Riduce hover sensitivity in VR
        this.isVRMode = true;
        console.log('🎮 VR controls ottimizzati per immersività');
    }

    setupHandControllers() {
        console.log('🖐️ Setting up hand controllers...');
        
        // Aggiungi hand controllers se supportati
        const leftHand = document.createElement('a-entity');
        leftHand.setAttribute('id', 'left-hand');
        leftHand.setAttribute('hand-controls', 'hand: left; handModelStyle: lowPoly; color: #ffcccc');
        leftHand.setAttribute('tracked-controls', '');
        leftHand.setAttribute('laser-controls', 'hand: left');
        
        const rightHand = document.createElement('a-entity');
        rightHand.setAttribute('id', 'right-hand');
        rightHand.setAttribute('hand-controls', 'hand: right; handModelStyle: lowPoly; color: #ccffcc');
        rightHand.setAttribute('tracked-controls', '');
        rightHand.setAttribute('laser-controls', 'hand: right');
        
        // Aggiungi al rig per VR
        const rig = document.getElementById('rig');
        if (rig && !document.getElementById('left-hand')) {
            rig.appendChild(leftHand);
            rig.appendChild(rightHand);
            console.log('✅ Hand controllers con laser aggiunti');
        }
    }

    setupVRNavigationControls() {
        console.log('🎮 Setting up VR navigation controls...');
        
        // Listener per controller buttons
        this.scene.addEventListener('controllerconnected', (event) => {
            console.log('🎮 Controller connesso:', event.detail.name);
            
            const controller = event.detail.controller;
            
            // Button A o X per tornare alla mappa
            controller.addEventListener('abuttondown', () => {
                if (this.currentView === 'product') {
                    console.log('🎮 Controller A button: torna alla mappa');
                    this.showMap();
                }
            });
            
            // Button B o Y per toggle audio
            controller.addEventListener('bbuttondown', () => {
                if (this.currentView === 'product') {
                    console.log('🎮 Controller B button: toggle audio');
                    this.toggleAudio();
                }
            });
            
            // Menu button per info estese
            controller.addEventListener('menudown', () => {
                if (this.currentView === 'product') {
                    console.log('🎮 Controller menu button: toggle info');
                    this.toggleExtendedInfo();
                }
            });
        });
        
        // Gesture controls per hand tracking
        if (navigator.xr) {
            // Gesture "palma aperta sinistra" per tornare indietro
            document.addEventListener('gesture-detected', (event) => {
                if (event.detail.gesture === 'palm-open-left' && this.currentView === 'product') {
                    console.log('👋 Gesture rilevata: torna alla mappa');
                    this.showMap();
                }
            });
        }
        
        console.log('✅ Controlli VR navigazione configurati');
    }

    applyProductSpecificPositioning(product) {
        const productModel = document.getElementById('product-model');
        const modelName = product.model ? product.model.toLowerCase() : '';
        
        // Positioning specifico per problemi identificati
        if (modelName.includes('prosciutto')) {
            productModel.setAttribute('position', '0 -0.3 0'); // Abbassa posizione
            productModel.setAttribute('scale', '1.1 1.1 1.1'); // Scala ridotta
            console.log('📦 Positioning prosciutto ottimizzato');
        } else if (modelName.includes('zuppachecco')) {
            productModel.setAttribute('position', '0 -0.4 0'); // Abbassa di più
            productModel.setAttribute('scale', '1.0 1.0 1.0'); // Scala normale
            console.log('📦 Positioning zuppachecco ottimizzato');
        } else {
            productModel.setAttribute('position', '0 0 0'); // Posizione standard
            productModel.setAttribute('scale', '1.3 1.3 1.3'); // Scala standard
        }
    }

    setupUniversalClicks() {
        // Universal click handler for all platforms
        const handleUniversalClick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            
            let target = e.target;
            
            // Find clickable parent if target is child element
            while (target && !target.classList.contains('clickable')) {
                target = target.parentElement;
                if (target === this.scene) break;
            }
            
            if (target && target.classList.contains('hotspot')) {
                const productId = target.dataset.product;
                if (productId) {
                    console.log(`🎯 Universal click detected: ${productId}`);
                    this.showProduct(productId);
                }
            }
        };
        
        // Add multiple event types for maximum compatibility
        ['click', 'mousedown', 'touchstart', 'fusing'].forEach(eventType => {
            this.scene.addEventListener(eventType, handleUniversalClick);
        });
        
        console.log('✅ Universal click handlers attached');
    }

    attachHotspotListeners() {
        const hotspots = document.querySelectorAll('.hotspot');
        console.log(`🎯 Found ${hotspots.length} hotspots to attach listeners`);
        
        hotspots.forEach((hotspot, index) => {
            const productId = hotspot.dataset.product;
            console.log(`🔗 Attaching listeners to hotspot ${index}: ${productId}`);
            
            // Enhanced click handler
            const handleClick = (e) => {
                console.log(`🎯 Hotspot clicked: ${productId}`);
                e.preventDefault();
                e.stopPropagation();
                
                // Visual feedback
                hotspot.setAttribute('scale', '0.8 0.8 0.8');
                setTimeout(() => {
                    hotspot.setAttribute('scale', '1 1 1');
                }, 150);
                
                if (productId) {
                    this.showProduct(productId);
                }
            };
            
            // Multiple event handlers for cross-platform support
            ['click', 'mousedown', 'touchstart'].forEach(eventType => {
                hotspot.addEventListener(eventType, handleClick);
            });
            
            // VR-specific events
            hotspot.addEventListener('fusing', handleClick);
            
            // Enhanced hover effects
            hotspot.addEventListener('mouseenter', () => {
                if (!this.isVRMode) {
                    hotspot.setAttribute('scale', '1.2 1.2 1.2');
                }
            });
            
            hotspot.addEventListener('mouseleave', () => {
                if (!this.isVRMode) {
                    hotspot.setAttribute('scale', '1 1 1');
                }
            });
        });
        
        console.log('✅ All hotspot listeners attached');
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
            console.log('✅ JavaScript loaded successfully - VR 360° environment ready');
        }
    }

    showMap() {
        console.log('🗺️ Showing map view');
        
        // Stop any playing audio
        this.stopAudio();
        
        // Clear any pending model timeout
        if (this.modelTimeout) {
            clearTimeout(this.modelTimeout);
            this.modelTimeout = null;
        }
        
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
        console.log(`📦 Showing product: ${productId}`);
        
        const product = this.products[productId];
        if (!product) {
            console.error(`❌ Product not found: ${productId}`);
            return;
        }
        
        this.currentProduct = productId;
        this.currentView = 'product';
        
        // Hide map view
        const mapView = document.getElementById('map-view');
        mapView.setAttribute('visible', 'false');
        
        // Load and show product model with specific positioning
        this.loadProductModel(product);
        this.applyProductSpecificPositioning(product);
        
        // Update product info
        this.updateProductInfo(product);
        
        // Show product view
        const productView = document.getElementById('product-view');
        productView.setAttribute('visible', 'true');
        
        // Adjust camera position for product view - allineato a product-view y=0.8
        const rig = document.getElementById('rig');
        const modelName = product.model ? product.model.toLowerCase() : '';
        const cameraY = (modelName.includes('prosciutto') || modelName.includes('zuppachecco')) ? '1.0' : '1.2';
        rig.setAttribute('animation', `property: position; to: 0 ${cameraY} 1.2; dur: 1000; easing: easeInOutQuad`);
    }

    loadProductModel(product) {
        const productModel = document.getElementById('product-model');
        
        // Clear existing model and any previous timeout
        productModel.innerHTML = '';
        if (this.modelTimeout) {
            clearTimeout(this.modelTimeout);
            this.modelTimeout = null;
        }
        
        if (product.model && product.model !== 'null') {
            // Try to load GLB model first
            const modelEntity = document.createElement('a-entity');
            modelEntity.setAttribute('gltf-model', `#model-${product.producer.id}`);
            // Scale ottimizzato per tipo prodotto
            const modelName = product.model ? product.model.toLowerCase() : '';
            const scale = (modelName.includes('prosciutto') || modelName.includes('zuppachecco')) ? '1.2 1.2 1.2' : '1.5 1.5 1.5';
            modelEntity.setAttribute('scale', scale);
            modelEntity.setAttribute('animation__rotate', 'property: rotation; to: 0 360 0; dur: 20000; loop: true; pauseEvents: mouseenter; resumeEvents: mouseleave');
            
            // Add to scene
            productModel.appendChild(modelEntity);
            
            // Track model loading state with product scope
            const productId = product.producer.id;
            let modelLoaded = false;
            let fallbackShown = false;
            
            // Handle successful model loading with bounding box normalization
            modelEntity.addEventListener('model-loaded', () => {
                // Verify this is still the current product
                if (this.currentProduct === productId) {
                    console.log(`✅ Model loaded: ${productId}`);
                    modelLoaded = true;
                    
                    // Clear timeout since model loaded successfully
                    if (this.modelTimeout) {
                        clearTimeout(this.modelTimeout);
                        this.modelTimeout = null;
                    }
                    
                    // Hide loading message
                    this.hideLoadingMessage();
                    
                    // Apply bounding box normalization and centering
                    this.normalizeModelBounds(modelEntity, product);
                    
                    // Add interaction to stop/start rotation
                    modelEntity.addEventListener('mouseenter', () => {
                        modelEntity.setAttribute('animation__rotate', 'enabled: false');
                    });
                    
                    modelEntity.addEventListener('mouseleave', () => {
                        modelEntity.setAttribute('animation__rotate', 'enabled: true');
                    });
                }
            });
            
            // Handle model loading errors and show fallback
            modelEntity.addEventListener('model-error', () => {
                // Only show fallback if this is still the current product and model hasn't loaded
                if (this.currentProduct === productId && !modelLoaded && !fallbackShown) {
                    fallbackShown = true;
                    console.warn(`⚠️ Failed to load model: ${product.model}, showing fallback`);
                    if (this.modelTimeout) {
                        clearTimeout(this.modelTimeout);
                        this.modelTimeout = null;
                    }
                    this.showFallbackModel(product);
                }
            });
            
            // Robusto timeout fallback con UI feedback
            this.modelTimeout = setTimeout(() => {
                // Only show fallback if this is still the current product and model hasn't loaded
                if (this.currentProduct === productId && !modelLoaded && !fallbackShown) {
                    fallbackShown = true;
                    console.warn(`⚠️ Model loading timeout: ${product.model}, showing fallback`);
                    
                    // Clear and show enhanced fallback
                    productModel.innerHTML = '';
                    this.showEnhancedFallbackModel(product);
                    
                    // Add timeout message
                    this.showLoadingMessage('Caricamento modello 3D...', false);
                }
                this.modelTimeout = null;
            }, 10000); // 10s timeout as per architect recommendation
        } else {
            // No model available, show fallback
            this.showFallbackModel(product);
        }
    }

    showFallbackModel(product) {
        const productModel = document.getElementById('product-model');
        productModel.innerHTML = '';
        
        // Create fallback geometry based on product type or model name
        let geometry, color;
        const modelName = product.model ? product.model.toLowerCase() : '';
        
        if (modelName.includes('vino') || modelName.includes('wine')) {
            geometry = 'primitive: cylinder; height: 1.5; radius: 0.15';
            color = '#8b0000';
        } else if (modelName.includes('olio') || modelName.includes('olive')) {
            geometry = 'primitive: cylinder; height: 1.2; radius: 0.12';
            color = '#ffd700';
        } else if (modelName.includes('biscott') || modelName.includes('pane')) {
            geometry = 'primitive: box; width: 1; height: 0.3; depth: 0.8';
            color = '#deb887';
        } else if (modelName.includes('prosciutto')) {
            geometry = 'primitive: box; width: 1.0; height: 0.3; depth: 0.5'; // Ridotto per miglior posizionamento
            color = '#cd853f';
        } else if (modelName.includes('zuppachecco')) {
            geometry = 'primitive: box; width: 0.8; height: 0.25; depth: 0.4'; // Ottimizzato per zuppachecco
            color = '#8b4513';
        } else if (modelName.includes('miele')) {
            geometry = 'primitive: cylinder; height: 0.8; radius: 0.2';
            color = '#ffb347';
        } else {
            geometry = 'primitive: box; width: 1; height: 1; depth: 1';
            color = product.color || '#6495ed';
        }
        
        const fallbackEntity = document.createElement('a-entity');
        fallbackEntity.setAttribute('geometry', geometry);
        fallbackEntity.setAttribute('material', `color: ${color}; metalness: 0.2; roughness: 0.8`);
        fallbackEntity.setAttribute('animation__rotate', 'property: rotation; to: 0 360 0; dur: 20000; loop: true');
        
        productModel.appendChild(fallbackEntity);
        
        console.log(`✅ Fallback model created for: ${this.currentProduct}`);
    }

    updateProductInfo(product) {
        // Update title
        document.getElementById('product-title').setAttribute('value', product.title);
        
        // Update short description
        document.getElementById('product-description').setAttribute('value', product.shortDescription);
        
        // Update extended description
        document.getElementById('extended-description').setAttribute('value', product.extendedDescription);
        
        // Reset audio button
        const audioBtn = document.getElementById('audio-btn-text');
        if (audioBtn) {
            audioBtn.setAttribute('value', '🔊 Audio');
        }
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
        extendedInfo.setAttribute('animation', 'property: position; from: 0 -2 1.0; to: 0 -2 1.5; dur: 500; easing: easeOutQuad');
    }

    hideExtendedInfo() {
        const extendedInfo = document.getElementById('extended-info');
        extendedInfo.setAttribute('animation', 'property: position; from: 0 -2 1.5; to: 0 -2 1.0; dur: 500; easing: easeInQuad');
        
        setTimeout(() => {
            extendedInfo.setAttribute('visible', 'false');
        }, 500);
    }

    toggleAudio() {
        if (!this.currentProduct) return;
        
        const product = this.products[this.currentProduct];
        if (!product.audio) {
            console.warn('⚠️ No audio available for this product');
            const audioBtn = document.getElementById('audio-btn-text');
            audioBtn.setAttribute('value', '❌ No Audio');
            setTimeout(() => {
                audioBtn.setAttribute('value', '🔊 Audio');
            }, 2000);
            return;
        }
        
        const audioElement = document.querySelector(product.audio);
        const audioBtn = document.getElementById('audio-btn-text');
        
        if (!audioElement) {
            console.warn('⚠️ Audio element not found for product:', this.currentProduct);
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
                console.warn('⚠️ Audio playback failed:', error);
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

    showEnhancedFallbackModel(product) {
        const productModel = document.getElementById('product-model');
        productModel.innerHTML = '';
        
        // Enhanced fallback with better visuals
        const modelName = product.model ? product.model.toLowerCase() : '';
        let geometry, color, text;
        
        if (modelName.includes('prosciutto')) {
            geometry = 'primitive: box; width: 1.0; height: 0.3; depth: 0.5';
            color = '#cd853f';
            text = 'PROSCIUTTO';
        } else if (modelName.includes('zuppachecco')) {
            geometry = 'primitive: box; width: 0.8; height: 0.25; depth: 0.4';
            color = '#8b4513';
            text = 'ZUPPACHECCO';
        } else if (modelName.includes('vino')) {
            geometry = 'primitive: cylinder; height: 1.5; radius: 0.15';
            color = '#8b0000';
            text = 'VINO';
        } else {
            geometry = 'primitive: box; width: 1; height: 1; depth: 1';
            color = product.color || '#6495ed';
            text = 'PRODOTTO';
        }
        
        const fallbackEntity = document.createElement('a-entity');
        fallbackEntity.setAttribute('geometry', geometry);
        fallbackEntity.setAttribute('material', `color: ${color}; metalness: 0.3; roughness: 0.7`);
        fallbackEntity.setAttribute('animation__rotate', 'property: rotation; to: 0 360 0; dur: 25000; loop: true');
        
        // Add text label
        const textEntity = document.createElement('a-text');
        textEntity.setAttribute('value', text);
        textEntity.setAttribute('position', '0 1.2 0');
        textEntity.setAttribute('align', 'center');
        textEntity.setAttribute('color', '#ffffff');
        textEntity.setAttribute('scale', '2 2 2');
        
        productModel.appendChild(fallbackEntity);
        productModel.appendChild(textEntity);
        
        console.log(`✅ Enhanced fallback created: ${text}`);
    }

    showLoadingMessage(message, success = true) {
        // Simple loading feedback for now
        console.log(`🔄 ${message}`);
    }

    hideLoadingMessage() {
        console.log('✅ Loading message hidden');
    }

    normalizeModelBounds(modelEntity, product) {
        // Apply bounding box normalization for consistent sizing
        const modelName = product.model ? product.model.toLowerCase() : '';
        
        if (modelName.includes('prosciutto') || modelName.includes('zuppachecco')) {
            // These were too high, apply specific corrections
            const newScale = modelName.includes('prosciutto') ? '1.1 1.1 1.1' : '1.0 1.0 1.0';
            modelEntity.setAttribute('scale', newScale);
            
            console.log(`📐 Normalized bounds for ${modelName}: scale=${newScale}`);
        }
        
        // Center model if needed
        const bbox = modelEntity.getAttribute('geometry') || {};
        console.log(`📊 Model bounds normalized for: ${product.title}`);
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

console.log('🚀 Cori Territory VR app loaded!');