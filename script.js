// Global Variables
let scene, camera, renderer, glasses, modalScene, modalCamera, modalRenderer, modalGlasses;
let currentTestimonial = 0;
let cartItems = [];
let cartCount = 0;

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initialize3DGlasses();
    initializeScrollAnimations();
    initializeTestimonials();
    initializeContactForm();
    initializeModal();
});

// Navigation Functions
function initializeNavigation() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Mobile menu toggle
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on links
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // Navbar background on scroll
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
}

// 3D Glasses Animation
function initialize3DGlasses() {
    const canvas = document.getElementById('glassesCanvas');
    if (!canvas) return;

    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f8ff);

    // Camera setup
    camera = new THREE.PerspectiveCamera(75, canvas.clientWidth / canvas.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 5);

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0x0077ff, 0.5, 100);
    pointLight.position.set(-10, 10, 10);
    scene.add(pointLight);

    // Create glasses geometry
    createGlassesModel();

    // Animation loop
    animate();

    // Handle window resize
    window.addEventListener('resize', onWindowResize);
}

function createGlassesModel() {
    // Create a simple glasses model using basic geometries
    const glassesGroup = new THREE.Group();

    // Frame
    const frameGeometry = new THREE.TorusGeometry(1.2, 0.05, 8, 100);
    const frameMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x333333,
        shininess: 100,
        specular: 0x222222
    });
    const frame = new THREE.Mesh(frameGeometry, frameMaterial);
    frame.castShadow = true;
    glassesGroup.add(frame);

    // Left lens
    const leftLensGeometry = new THREE.CircleGeometry(0.8, 32);
    const lensMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x0077ff,
        transparent: true,
        opacity: 0.3,
        shininess: 200
    });
    const leftLens = new THREE.Mesh(leftLensGeometry, lensMaterial);
    leftLens.position.set(-0.6, 0, 0.01);
    glassesGroup.add(leftLens);

    // Right lens
    const rightLens = leftLens.clone();
    rightLens.position.set(0.6, 0, 0.01);
    glassesGroup.add(rightLens);

    // Bridge
    const bridgeGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8);
    const bridgeMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
    const bridge = new THREE.Mesh(bridgeGeometry, bridgeMaterial);
    bridge.position.set(0, 0, 0.05);
    bridge.rotation.z = Math.PI / 2;
    glassesGroup.add(bridge);

    // Temple arms
    const armGeometry = new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8);
    const armMaterial = new THREE.MeshPhongMaterial({ color: 0x333333 });
    
    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-1.2, 0, 0);
    leftArm.rotation.z = Math.PI / 2;
    leftArm.rotation.y = -0.2;
    glassesGroup.add(leftArm);

    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(1.2, 0, 0);
    rightArm.rotation.z = Math.PI / 2;
    rightArm.rotation.y = 0.2;
    glassesGroup.add(rightArm);

    glasses = glassesGroup;
    scene.add(glasses);

    // Add some floating particles around the glasses
    createFloatingParticles();
}

function createFloatingParticles() {
    const particleCount = 50;
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
        positions[i] = (Math.random() - 0.5) * 10;
        positions[i + 1] = (Math.random() - 0.5) * 10;
        positions[i + 2] = (Math.random() - 0.5) * 10;
    }

    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMaterial = new THREE.PointsMaterial({
        color: 0x0077ff,
        size: 0.02,
        transparent: true,
        opacity: 0.6
    });

    const particleSystem = new THREE.Points(particles, particleMaterial);
    scene.add(particleSystem);

    // Animate particles
    function animateParticles() {
        const positions = particleSystem.geometry.attributes.position.array;
        for (let i = 1; i < positions.length; i += 3) {
            positions[i] += 0.01;
            if (positions[i] > 5) positions[i] = -5;
        }
        particleSystem.geometry.attributes.position.needsUpdate = true;
    }

    // Store reference for animation
    particleSystem.userData = { animate: animateParticles };
}

function animate() {
    requestAnimationFrame(animate);

    if (glasses) {
        glasses.rotation.y += 0.01;
        glasses.rotation.x = Math.sin(Date.now() * 0.001) * 0.1;
    }

    // Animate particles
    scene.children.forEach(child => {
        if (child.userData && child.userData.animate) {
            child.userData.animate();
        }
    });

    renderer.render(scene, camera);
}

function onWindowResize() {
    const canvas = document.getElementById('glassesCanvas');
    if (!canvas) return;

    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
}

// Scroll Animations
function initializeScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate');
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const animateElements = document.querySelectorAll('.glasses-card, .about-text, .about-image, .contact-form, .contact-info');
    animateElements.forEach(el => observer.observe(el));

    // Parallax effect for hero section
    window.addEventListener('scroll', function() {
        const scrolled = window.pageYOffset;
        const hero = document.querySelector('.hero');
        if (hero) {
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });
}

// Testimonials Carousel
function initializeTestimonials() {
    const slides = document.querySelectorAll('.testimonial-slide');
    if (slides.length === 0) return;

    // Auto-rotate testimonials
    setInterval(() => {
        changeTestimonial(1);
    }, 5000);
}

function changeTestimonial(direction) {
    const slides = document.querySelectorAll('.testimonial-slide');
    if (slides.length === 0) return;

    slides[currentTestimonial].classList.remove('active');
    
    currentTestimonial += direction;
    if (currentTestimonial >= slides.length) {
        currentTestimonial = 0;
    } else if (currentTestimonial < 0) {
        currentTestimonial = slides.length - 1;
    }
    
    slides[currentTestimonial].classList.add('active');
}

// Cart Functionality
function addToCart(name, price) {
    const existingItem = cartItems.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cartItems.push({
            name: name,
            price: price,
            quantity: 1
        });
    }
    
    updateCartCount();
    animateCartIcon();
    showCartNotification(name);
}

function updateCartCount() {
    cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = cartCount;
        cartCountElement.classList.add('active');
    }
}

function animateCartIcon() {
    const cartIcon = document.getElementById('cartIcon');
    if (cartIcon) {
        cartIcon.style.transform = 'scale(1.2)';
        setTimeout(() => {
            cartIcon.style.transform = 'scale(1)';
        }, 200);
    }
}

function showCartNotification(itemName) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'cart-notification';
    notification.innerHTML = `
        <div class="notification-content">
            <span>✓ Added to cart</span>
            <small>${itemName}</small>
        </div>
    `;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #0077ff, #00a8ff);
        color: white;
        padding: 15px 20px;
        border-radius: 12px;
        box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        z-index: 1500;
        transform: translateX(100%);
        transition: transform 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// 3D Modal Functions
function initializeModal() {
    const modal = document.getElementById('modal3D');
    if (!modal) return;

    // Close modal when clicking outside
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            close3DModal();
        }
    });

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            close3DModal();
        }
    });
}

function open3DModal(glassesType) {
    const modal = document.getElementById('modal3D');
    const modalTitle = document.getElementById('modalTitle');
    const modalCanvas = document.getElementById('modalCanvas');
    
    if (!modal || !modalTitle || !modalCanvas) return;

    // Show loading
    showLoading();

    // Set modal title based on glasses type
    const titles = {
        'classic': 'Classic Elegance - 3D Preview',
        'modern': 'Modern Edge - 3D Preview',
        'vintage': 'Vintage Charm - 3D Preview',
        'sport': 'Sport Performance - 3D Preview',
        'luxury': 'Luxury Gold - 3D Preview',
        'minimalist': 'Minimalist - 3D Preview'
    };
    
    modalTitle.textContent = titles[glassesType] || '3D Preview';

    // Initialize modal 3D scene
    setTimeout(() => {
        initializeModal3D(glassesType);
        hideLoading();
        modal.style.display = 'block';
    }, 1000);
}

function initializeModal3D(glassesType) {
    const modalCanvas = document.getElementById('modalCanvas');
    if (!modalCanvas) return;

    // Scene setup
    modalScene = new THREE.Scene();
    modalScene.background = new THREE.Color(0xf8f9fa);

    // Camera setup
    modalCamera = new THREE.PerspectiveCamera(75, modalCanvas.clientWidth / modalCanvas.clientHeight, 0.1, 1000);
    modalCamera.position.set(0, 0, 5);

    // Renderer setup
    modalRenderer = new THREE.WebGLRenderer({ canvas: modalCanvas, antialias: true });
    modalRenderer.setSize(modalCanvas.clientWidth, modalCanvas.clientHeight);
    modalRenderer.setPixelRatio(window.devicePixelRatio);
    modalRenderer.shadowMap.enabled = true;
    modalRenderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    modalScene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 10, 5);
    directionalLight.castShadow = true;
    modalScene.add(directionalLight);

    // Create glasses model for modal
    createModalGlassesModel(glassesType);

    // Animation loop for modal
    animateModal();
}

function createModalGlassesModel(glassesType) {
    const glassesGroup = new THREE.Group();

    // Different materials based on glasses type
    const materials = {
        'classic': { frame: 0x333333, lens: 0x0077ff },
        'modern': { frame: 0x000000, lens: 0x00ff88 },
        'vintage': { frame: 0x8B4513, lens: 0xff6b35 },
        'sport': { frame: 0x1a1a1a, lens: 0x00a8ff },
        'luxury': { frame: 0xFFD700, lens: 0xff6b35 },
        'minimalist': { frame: 0x666666, lens: 0x0077ff }
    };

    const material = materials[glassesType] || materials['classic'];

    // Frame
    const frameGeometry = new THREE.TorusGeometry(1.2, 0.05, 8, 100);
    const frameMaterial = new THREE.MeshPhongMaterial({ 
        color: material.frame,
        shininess: 100,
        specular: 0x222222
    });
    const frame = new THREE.Mesh(frameGeometry, frameMaterial);
    frame.castShadow = true;
    glassesGroup.add(frame);

    // Left lens
    const leftLensGeometry = new THREE.CircleGeometry(0.8, 32);
    const lensMaterial = new THREE.MeshPhongMaterial({ 
        color: material.lens,
        transparent: true,
        opacity: 0.3,
        shininess: 200
    });
    const leftLens = new THREE.Mesh(leftLensGeometry, lensMaterial);
    leftLens.position.set(-0.6, 0, 0.01);
    glassesGroup.add(leftLens);

    // Right lens
    const rightLens = leftLens.clone();
    rightLens.position.set(0.6, 0, 0.01);
    glassesGroup.add(rightLens);

    // Bridge
    const bridgeGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8);
    const bridgeMaterial = new THREE.MeshPhongMaterial({ color: material.frame });
    const bridge = new THREE.Mesh(bridgeGeometry, bridgeMaterial);
    bridge.position.set(0, 0, 0.05);
    bridge.rotation.z = Math.PI / 2;
    glassesGroup.add(bridge);

    // Temple arms
    const armGeometry = new THREE.CylinderGeometry(0.02, 0.02, 1.5, 8);
    const armMaterial = new THREE.MeshPhongMaterial({ color: material.frame });
    
    const leftArm = new THREE.Mesh(armGeometry, armMaterial);
    leftArm.position.set(-1.2, 0, 0);
    leftArm.rotation.z = Math.PI / 2;
    leftArm.rotation.y = -0.2;
    glassesGroup.add(leftArm);

    const rightArm = new THREE.Mesh(armGeometry, armMaterial);
    rightArm.position.set(1.2, 0, 0);
    rightArm.rotation.z = Math.PI / 2;
    rightArm.rotation.y = 0.2;
    glassesGroup.add(rightArm);

    modalGlasses = glassesGroup;
    modalScene.add(modalGlasses);
}

function animateModal() {
    if (!modalRenderer || !modalScene || !modalCamera) return;
    
    requestAnimationFrame(animateModal);

    if (modalGlasses) {
        modalGlasses.rotation.y += 0.01;
        modalGlasses.rotation.x = Math.sin(Date.now() * 0.001) * 0.1;
    }

    modalRenderer.render(modalScene, modalCamera);
}

function close3DModal() {
    const modal = document.getElementById('modal3D');
    if (modal) {
        modal.style.display = 'none';
        
        // Clean up modal 3D resources
        if (modalRenderer) {
            modalRenderer.dispose();
            modalRenderer = null;
        }
        if (modalScene) {
            modalScene.clear();
            modalScene = null;
        }
        modalGlasses = null;
    }
}

function addToCartFromModal() {
    const modalTitle = document.getElementById('modalTitle');
    if (modalTitle) {
        const titleText = modalTitle.textContent;
        const glassesName = titleText.split(' - ')[0];
        
        // Find the price from the glasses cards
        const glassesCards = document.querySelectorAll('.glasses-card');
        let price = 299; // default price
        
        glassesCards.forEach(card => {
            const cardTitle = card.querySelector('h3').textContent;
            if (cardTitle === glassesName) {
                const priceText = card.querySelector('.glasses-price').textContent;
                price = parseInt(priceText.replace('$', ''));
            }
        });
        
        addToCart(glassesName, price);
        close3DModal();
    }
}

// Contact Form
function initializeContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = new FormData(form);
        const name = formData.get('name');
        const email = formData.get('email');
        const message = formData.get('message');
        
        // Simulate form submission
        showFormSuccess();
        form.reset();
    });
}

function showFormSuccess() {
    const notification = document.createElement('div');
    notification.className = 'form-success';
    notification.innerHTML = `
        <div class="success-content">
            <span>✓ Message sent successfully!</span>
            <small>We'll get back to you soon.</small>
        </div>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #28a745, #20c997);
        color: white;
        padding: 20px 30px;
        border-radius: 12px;
        box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
        z-index: 1500;
        opacity: 0;
        transition: opacity 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.opacity = '1';
    }, 100);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Utility Functions
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function showLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'flex';
    }
}

function hideLoading() {
    const loading = document.getElementById('loading');
    if (loading) {
        loading.style.display = 'none';
    }
}

// Social Media Hover Effects
document.addEventListener('DOMContentLoaded', function() {
    const socialLinks = document.querySelectorAll('.social-link, .footer-social-link');
    
    socialLinks.forEach(link => {
        link.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.1)';
        });
        
        link.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
});

// Smooth scrolling for all anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add loading animation to buttons
document.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', function() {
        if (this.classList.contains('loading')) return;
        
        this.classList.add('loading');
        const originalText = this.textContent;
        this.textContent = 'Loading...';
        
        setTimeout(() => {
            this.classList.remove('loading');
            this.textContent = originalText;
        }, 1000);
    });
});

// Add CSS for loading state
const loadingCSS = `
    button.loading {
        opacity: 0.7;
        cursor: not-allowed;
    }
    
    .cart-notification {
        animation: slideInRight 0.3s ease-out;
    }
    
    .form-success {
        animation: fadeInScale 0.3s ease-out;
    }
    
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
        }
        to {
            transform: translateX(0);
        }
    }
    
    @keyframes fadeInScale {
        from {
            opacity: 0;
            transform: translate(-50%, -50%) scale(0.8);
        }
        to {
            opacity: 1;
            transform: translate(-50%, -50%) scale(1);
        }
    }
`;

// Inject loading CSS
const style = document.createElement('style');
style.textContent = loadingCSS;
document.head.appendChild(style);
