/**
 * Authentication System
 * Handles login, registration, and authentication logic
 * Enhanced with modern loading states
 */

// Import ErrorBoundary for enhanced error handling
import { ErrorBoundary } from './ui/ErrorBoundary.js';
import { LoadingManager } from './ui/LoadingManager.js';

class AuthSystem {
    constructor() {
        this.isLoading = false;
        this.currentUser = null;
        this.testCredentials = {
            email: 'demo@example.test',
            password: 'test'
        };

        // Initialize loading manager for enhanced authentication experience
        this.loadingManager = new LoadingManager();

        this.init();
    }

    init() {
        console.log('[AUTH] Initializing AuthSystem...');
        this.bindEvents();
        this.checkSession();
        this.setupPasswordToggles();
        this.setupPasswordValidation();
        this.initSocialAuth();
        this.checkLogoutStatus();
        console.log('[AUTH] AuthSystem initialized');
    }

    /**
     * Check if user was just logged out and show appropriate message
     */
    checkLogoutStatus() {
        const wasLoggedOut = sessionStorage.getItem('loggedOut');
        if (wasLoggedOut) {
            sessionStorage.removeItem('loggedOut');

            // Show elegant logout success message
            setTimeout(() => {
                this.showLogoutSuccessMessage();
            }, 500);
        }
    }

    /**
     * Show elegant logout success message
     */
    showLogoutSuccessMessage() {
        const logoutMessage = document.createElement('div');
        logoutMessage.className = 'logout-success-message';
        logoutMessage.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: linear-gradient(135deg, var(--success-500) 0%, var(--success-600) 100%);
            color: white;
            padding: 16px 24px;
            border-radius: 12px;
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            display: flex;
            align-items: center;
            gap: 12px;
            font-weight: 500;
            transform: translateX(100%);
            transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            max-width: 350px;
        `;

        logoutMessage.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16,17 21,12 16,7"/>
                <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            <div>
                <div style="font-weight: 600;">Successfully signed out</div>
                <div style="font-size: 0.875rem; opacity: 0.9;">Come back anytime!</div>
            </div>
        `;

        document.body.appendChild(logoutMessage);

        // Animate in
        setTimeout(() => {
            logoutMessage.style.transform = 'translateX(0)';
        }, 100);

        // Remove after delay
        setTimeout(() => {
            logoutMessage.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (logoutMessage.parentNode) {
                    logoutMessage.parentNode.removeChild(logoutMessage);
                }
            }, 400);
        }, 4000);
    }

    /**
     * Event Binding
     */
    bindEvents() {
        console.log('[AUTH] Binding events...');

        // Login form
        const loginForm = document.getElementById('login-form');
        if (loginForm) {
            console.log('[AUTH] Login form found, binding submit event');
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        } else {
            console.warn('[AUTH] Login form not found');
        }

        // Register form
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }

        // Social login buttons
        document.querySelectorAll('.social-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleSocialAuth(e));
        });

        // Form validation
        document.querySelectorAll('input[type="email"]').forEach(input => {
            input.addEventListener('blur', (e) => this.validateEmail(e.target));
        });

        // Password confirmation
        const confirmPassword = document.getElementById('confirmPassword');
        if (confirmPassword) {
            confirmPassword.addEventListener('input', (e) => this.validatePasswordMatch(e.target));
        }

        // Real-time form validation
        document.querySelectorAll('input[required]').forEach(input => {
            input.addEventListener('input', (e) => this.validateField(e.target));
            input.addEventListener('blur', (e) => this.validateField(e.target));
        });
    }

    /**
     * Password Toggle Functionality
     */
    setupPasswordToggles() {
        document.querySelectorAll('.password-toggle').forEach(toggle => {
            toggle.addEventListener('click', (e) => {
                e.preventDefault();
                const input = e.target.closest('.input-container').querySelector('input');
                const isPassword = input.type === 'password';

                input.type = isPassword ? 'text' : 'password';

                // Update icon
                const icon = toggle.querySelector('svg');
                if (icon) {
                    icon.innerHTML = isPassword
                        ? '<path d="M15 12c0 1.654-1.346 3-3 3s-3-1.346-3-3 1.346-3 3-3 3 1.346 3 3zm9-.449s-4.252 8.449-11.985 8.449c-7.18 0-12.015-8.449-12.015-8.449s4.446-7.551 12.015-7.551c7.694 0 11.985 7.551 11.985 7.551zm-7 .449c0-2.757-2.243-5-5-5s-5 2.243-5 5 2.243 5 5 5 5-2.243 5-5z"/>'
                        : '<path d="M11.885 14.988l3.104-3.098.011.11c0 1.654-1.346 3-3 3l-.115-.012zm8.048-8.032l-3.274 3.268c.212.554.341 1.149.341 1.776 0 2.757-2.243 5-5 5-.631 0-1.229-.13-1.785-.344l-2.377 2.372c1.276.588 2.671.972 4.177.972 7.733 0 11.985-8.449 11.985-8.449s-1.415-2.478-4.067-4.595zm1.431-3.536l-18.619 18.58-1.382-1.422 3.455-3.447c-3.022-2.45-4.818-5.58-4.818-5.58s4.446-7.551 12.015-7.551c1.825 0 3.456.426 4.886 1.075l3.081-3.075 1.382 1.42zm-13.751 10.922l1.519-1.515c-.077-.264-.132-.538-.132-.827 0-1.654 1.346-3 3-3 .291 0 .567.055.833.134l1.518-1.515c-.704-.382-1.496-.619-2.351-.619-2.757 0-5 2.243-5 5 0 .852.235 1.641.613 2.342z"/>';
                }
            });
        });
    }

    /**
     * Password Validation and Strength Meter
     */
    setupPasswordValidation() {
        const passwordInput = document.getElementById('password');
        if (!passwordInput) return;

        passwordInput.addEventListener('input', (e) => {
            this.updatePasswordStrength(e.target.value);
        });
    }

    updatePasswordStrength(password) {
        const strengthBar = document.querySelector('.strength-fill');
        const strengthText = document.querySelector('.strength-text');

        if (!strengthBar || !strengthText) return;

        const strength = this.calculatePasswordStrength(password);

        // Remove all strength classes
        strengthBar.classList.remove('weak', 'fair', 'good', 'strong');

        if (password.length === 0) {
            strengthBar.style.width = '0%';
            strengthText.textContent = '';
            return;
        }

        switch (strength.level) {
            case 1:
                strengthBar.classList.add('weak');
                strengthText.textContent = 'Weak password';
                break;
            case 2:
                strengthBar.classList.add('fair');
                strengthText.textContent = 'Fair password';
                break;
            case 3:
                strengthBar.classList.add('good');
                strengthText.textContent = 'Good password';
                break;
            case 4:
                strengthBar.classList.add('strong');
                strengthText.textContent = 'Strong password';
                break;
        }
    }

    calculatePasswordStrength(password) {
        let score = 0;
        let feedback = [];

        if (password.length >= 8) score++;
        else feedback.push('At least 8 characters');

        if (/[a-z]/.test(password)) score++;
        else feedback.push('Lowercase letter');

        if (/[A-Z]/.test(password)) score++;
        else feedback.push('Uppercase letter');

        if (/\d/.test(password)) score++;
        else feedback.push('Number');

        if (/[^a-zA-Z\d]/.test(password)) score++;
        else feedback.push('Special character');

        return {
            level: score > 4 ? 4 : score,
            feedback: feedback
        };
    }

    /**
     * Password Match Validation
     */
    validatePasswordMatch(confirmInput) {
        const passwordInput = document.getElementById('password');
        const matchIndicator = confirmInput.nextElementSibling?.querySelector('.password-match');

        if (!passwordInput || !matchIndicator) return;

        const matches = passwordInput.value === confirmInput.value && confirmInput.value.length > 0;

        if (matches) {
            matchIndicator.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
            matchIndicator.style.color = 'var(--success-500)';
            confirmInput.setCustomValidity('');
        } else if (confirmInput.value.length > 0) {
            matchIndicator.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';
            matchIndicator.style.color = 'var(--danger-500)';
            confirmInput.setCustomValidity('Passwords do not match');
        } else {
            matchIndicator.innerHTML = '';
            confirmInput.setCustomValidity('');
        }
    }

    /**
     * Field Validation
     */
    validateField(field) {
        const isValid = field.checkValidity();

        if (isValid) {
            field.style.borderColor = 'var(--success-500)';
        } else if (field.value.length > 0) {
            field.style.borderColor = 'var(--danger-500)';
        } else {
            field.style.borderColor = 'var(--border-primary)';
        }
    }

    validateEmail(emailInput) {
        const email = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (email && !emailRegex.test(email)) {
            emailInput.setCustomValidity('Please enter a valid email address');
            emailInput.style.borderColor = 'var(--danger-500)';
        } else {
            emailInput.setCustomValidity('');
            emailInput.style.borderColor = email ? 'var(--success-500)' : 'var(--border-primary)';
        }
    }

    /**
     * Social Authentication
     */
    initSocialAuth() {
        // Initialize Google Sign-In (mock implementation)
        window.handleGoogleAuth = () => this.handleSocialAuth({ target: { dataset: { provider: 'google' } } });

        // Initialize Microsoft Sign-In (mock implementation)
        window.handleMicrosoftAuth = () => this.handleSocialAuth({ target: { dataset: { provider: 'microsoft' } } });
    }

    async handleSocialAuth(e) {
        e.preventDefault();
        const provider = e.target.dataset.provider || e.target.closest('.social-btn').dataset.provider;

        this.showLoading(`Connecting to ${provider}...`);

        try {
            // Simulate social auth delay
            await this.delay(2000);

            // Mock successful social login
            const mockUser = {
                id: `${provider}_123456`,
                email: `${provider}@example.test`,
                name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
                provider: provider
            };

            this.loginSuccess(mockUser);
        } catch (error) {
            this.showError(`Failed to connect with ${provider}. Please try again.`);
            console.error('Social auth error:', error);
        } finally {
            // Don't hide loading here - let loginSuccess handle the transition
        }
    }

    /**
     * Login Handler
     */
    async handleLogin(e) {
        console.log('[AUTH] Login form submitted');
        e.preventDefault();

        if (this.isLoading) {
            console.log('[AUTH] Already loading, ignoring submission');
            return;
        }

        const formData = new FormData(e.target);
        const email = formData.get('email').trim();
        const password = formData.get('password');
        const rememberMe = formData.get('remember');

        // Validate form
        if (!this.validateLoginForm(email, password)) return;

        this.setLoading(true);

        try {
            // Show enhanced authentication loading sequence
            const authPromise = this.loadingManager.showAuthLoadingSequence();

            // Simulate authentication process
            await this.delay(1200); // Initial validation
            this.loadingManager.updateEnhancedStep(0, 'completed');

            await this.delay(1500); // Secure connection
            this.loadingManager.updateEnhancedStep(1, 'completed');

            // Check test credentials
            if (email === this.testCredentials.email && password === this.testCredentials.password) {
                console.log('[AUTH] Credentials valid, logging in...');

                await this.delay(800); // Load user profile
                this.loadingManager.updateEnhancedStep(2, 'completed');

                await this.delay(1000); // Initialize workspace
                this.loadingManager.updateEnhancedStep(3, 'completed');

                const user = {
                    id: 'test_user_123',
                    email: email,
                    name: 'Test User',
                    provider: 'email',
                    preferences: {
                        theme: 'light',
                        notifications: true,
                        language: 'en'
                    }
                };

                // Wait for authentication sequence to complete
                await authPromise;

                // Keep loading state active and transition to success
                this.loginSuccess(user, rememberMe);
                return; // Don't execute catch block
            } else {
                console.log('[AUTH] Invalid credentials');
                this.loadingManager.hideEnhanced();
                throw new Error('Invalid email or password');
            }
        } catch (error) {
            console.error('[AUTH] Login error:', error);
            this.loadingManager.hideEnhanced();
            this.showError(error.message || 'Login failed. Please try again.');
            this.setLoading(false);
        }
    }

    /**
     * Registration Handler
     */
    async handleRegister(e) {
        e.preventDefault();

        if (this.isLoading) return;

        const formData = new FormData(e.target);
        const userData = {
            firstName: formData.get('firstName').trim(),
            lastName: formData.get('lastName').trim(),
            email: formData.get('email').trim(),
            password: formData.get('password'),
            confirmPassword: formData.get('confirmPassword'),
            terms: formData.get('terms'),
            marketing: formData.get('marketing')
        };

        // Validate form
        if (!this.validateRegisterForm(userData)) return;

        this.setLoading(true);
        this.showLoading('Creating your account...');

        try {
            // Simulate registration delay
            await this.delay(2000);

            // Create new user
            const user = {
                id: 'user_' + Date.now(),
                email: userData.email,
                name: `${userData.firstName} ${userData.lastName}`,
                provider: 'email',
                preferences: {
                    theme: 'light',
                    notifications: true,
                    marketing: userData.marketing,
                    language: 'en'
                },
                createdAt: new Date().toISOString()
            };

            this.registrationSuccess(user);
        } catch (error) {
            this.showError(error.message || 'Registration failed. Please try again.');
        } finally {
            this.setLoading(false);
            this.hideLoading();
        }
    }

    /**
     * Form Validation
     */
    validateLoginForm(email, password) {
        if (!email || !password) {
            this.showError('Please fill in all required fields.');
            return false;
        }

        if (!this.isValidEmail(email)) {
            this.showError('Please enter a valid email address.');
            return false;
        }

        return true;
    }

    validateRegisterForm(data) {
        if (!data.firstName || !data.lastName || !data.email || !data.password || !data.confirmPassword) {
            this.showError('Please fill in all required fields.');
            return false;
        }

        if (!this.isValidEmail(data.email)) {
            this.showError('Please enter a valid email address.');
            return false;
        }

        if (data.password !== data.confirmPassword) {
            this.showError('Passwords do not match.');
            return false;
        }

        if (data.password.length < 6) {
            this.showError('Password must be at least 6 characters long.');
            return false;
        }

        if (!data.terms) {
            this.showError('Please accept the terms and conditions.');
            return false;
        }

        return true;
    }

    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Success Handlers
     */
    loginSuccess(user, rememberMe = false) {
        this.currentUser = user;

        // Store session
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('user', JSON.stringify(user));
        storage.setItem('authToken', this.generateToken());

        // Smoothly transition to app initialization
        this.transitionToAppInitialization();
    }

    /**
     * Seamless transition from auth loading to app initialization
     */
    async transitionToAppInitialization() {
        console.log('[AUTH] Starting seamless transition to app initialization...');

        try {
            // Hide any existing auth loading
            this.loadingManager.hideEnhanced();

            // Small delay for smooth transition
            await this.delay(300);

            // Start app initialization sequence
            const initPromise = this.loadingManager.showAppInitSequence();

            // Wait for initialization to complete
            await initPromise;

            // Redirect to main app
            this.redirectToMainApp();

        } catch (error) {
            console.error('[AUTH] Transition error:', error);
            // Fallback to direct redirect
            this.redirectToMainApp();
        }
    }

    /**
     * Redirect to main application
     */
    redirectToMainApp() {
        console.log('[AUTH] Redirecting to main application...');

        // Store authentication state
        sessionStorage.setItem('justLoggedIn', 'true');

        // Smooth redirect with fade effect
        document.body.style.transition = 'opacity 0.3s ease';
        document.body.style.opacity = '0';

        setTimeout(() => {
            window.location.href = '/app';
        }, 300);
    }

    /**
     * Create seamless unified loading experience
     */
    transitionToUnifiedLoading() {
        console.log('[AUTH] Starting seamless transition to unified loading...');

        // Get the current simple loading overlay
        const loadingOverlay = document.querySelector('.loading-overlay');

        if (loadingOverlay) {
            // First, smoothly transition the current loading to a comprehensive one
            this.morphLoadingToComprehensive(loadingOverlay);

            // Then start the unified loading sequence
            setTimeout(() => {
                this.runUnifiedLoadingSequence();
            }, 800);
        } else {
            // Fallback
            this.fallbackToMainApp();
        }
    }

    /**
     * Morph the simple loading into comprehensive loading smoothly
     */
    morphLoadingToComprehensive(loadingOverlay) {
        // Hide auth container behind the loading
        const authContainer = document.querySelector('.auth-container');
        if (authContainer) {
            authContainer.style.transition = 'opacity 0.6s ease';
            authContainer.style.opacity = '0';
            setTimeout(() => authContainer.style.display = 'none', 600);
        }

        // Transform the loading overlay background
        loadingOverlay.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
        loadingOverlay.style.background = 'linear-gradient(135deg, var(--primary-50) 0%, var(--primary-100) 100%)';

        // Get the loading content and morph it
        const loadingContent = loadingOverlay.querySelector('.loading-content');
        if (loadingContent) {
            // Fade out current content
            loadingContent.style.transition = 'opacity 0.4s ease';
            loadingContent.style.opacity = '0';

            // Replace with comprehensive loading after fade out
            setTimeout(() => {
                loadingContent.innerHTML = this.getComprehensiveLoadingHTML();
                loadingContent.style.opacity = '1';
            }, 400);
        }
    }

    /**
     * Get the comprehensive loading HTML structure
     */
    getComprehensiveLoadingHTML() {
        return `
            <div class="loading-logo">
                <div class="logo-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                        <polyline points="14,2 14,8 20,8"/>
                        <line x1="16" y1="13" x2="8" y2="13"/>
                        <line x1="16" y1="17" x2="8" y2="17"/>
                        <polyline points="10,9 9,9 8,9"/>
                    </svg>
                </div>
                <h1><small>Console</small> TenderPipeline</h1>
            </div>
            <div class="loading-spinner"></div>
            <p id="loading-message">Welcome back! Initializing your workspace...</p>
            <div class="loading-progress">
                <div class="progress-bar" id="loading-progress-bar" style="width: 0%"></div>
            </div>
            <div class="loading-steps" id="loading-steps">
                <div class="step" id="step-core">Core Systems</div>
                <div class="step" id="step-ai">AI Services</div>
                <div class="step" id="step-modules">Modules</div>
                <div class="step" id="step-ui">Interface</div>
            </div>
        `;
    }

    /**
     * Fallback method when elements aren't found
     */
    fallbackToMainApp() {
        sessionStorage.setItem('fromAuth', 'true');
        sessionStorage.setItem('skipMainLoading', 'true');
        setTimeout(() => {
            window.location.href = '/app';
        }, 300);
    }

    /**
     * Run unified loading sequence that simulates main app initialization
     */
    async runUnifiedLoadingSequence() {
        // Initialize progress tracking
        let progress = 0;
        const progressBar = document.getElementById('loading-progress-bar');
        const loadingMessage = document.getElementById('loading-message');
        const steps = {
            core: document.getElementById('step-core'),
            ai: document.getElementById('step-ai'),
            modules: document.getElementById('step-modules'),
            ui: document.getElementById('step-ui')
        };

        // Helper function to update progress
        const updateProgress = (percentage, message = null) => {
            if (progressBar) {
                progressBar.style.width = `${percentage}%`;
            }
            if (message && loadingMessage) {
                loadingMessage.textContent = message;
            }
        };

        // Helper function to activate step
        const activateStep = (stepName) => {
            Object.keys(steps).forEach(key => {
                const step = steps[key];
                if (step) {
                    step.classList.remove('active', 'completed');
                    if (key < stepName || (stepName === 'ui' && key !== 'ui')) {
                        step.classList.add('completed');
                    }
                }
            });
            if (steps[stepName]) {
                steps[stepName].classList.add('active');
            }
        };

        try {
            // Step 1: Core Systems (0-25%)
            activateStep('core');
            updateProgress(5, 'Restoring your session...');
            await this.delay(300);

            updateProgress(15, 'Loading core systems...');
            await this.delay(400);

            updateProgress(25, 'Core systems initialized');
            await this.delay(200);

            // Step 2: AI Services (25-50%)
            activateStep('ai');
            updateProgress(30, 'Connecting to AI services...');
            await this.delay(400);

            updateProgress(40, 'AI services connected');
            await this.delay(300);

            updateProgress(50, 'Intelligence modules ready');
            await this.delay(200);

            // Step 3: Modules (50-75%)
            activateStep('modules');
            updateProgress(55, 'Loading application modules...');
            await this.delay(400);

            updateProgress(65, 'Modules initialized');
            await this.delay(300);

            updateProgress(75, 'Modules ready');
            await this.delay(200);

            // Step 4: Interface (75-100%)
            activateStep('ui');
            updateProgress(80, 'Building user interface...');
            await this.delay(400);

            updateProgress(90, 'Interface ready');
            await this.delay(300);

            updateProgress(100, 'Welcome back! Initialization complete');
            await this.delay(500);

            // Complete the transition
            this.completeTransition();

        } catch (error) {
            console.error('Loading sequence error:', error);
            updateProgress(100, 'Loading complete');
            setTimeout(() => this.completeTransition(), 500);
        }
    }

    /**
     * Complete the transition to main app
     */
    completeTransition() {
        // Store flag to indicate seamless transition
        sessionStorage.setItem('fromAuth', 'true');
        sessionStorage.setItem('skipMainLoading', 'true');

        // Navigate to main app
        window.location.href = '/app';
    }

    registrationSuccess(user) {
        this.currentUser = user;

        // Store session
        sessionStorage.setItem('user', JSON.stringify(user));
        sessionStorage.setItem('authToken', this.generateToken());

        // Use unified loading experience for registration too
        this.transitionToUnifiedLoading();

        // Note: runNewUserSetupSequence will be handled by runUnifiedLoadingSequence
    }

    /**
     * Session Management
     */
    checkSession() {
        const user = localStorage.getItem('user') || sessionStorage.getItem('user');
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');

        if (user && token) {
            this.currentUser = JSON.parse(user);

            // If we're on auth pages and user is logged in, redirect to main app
            if (window.location.pathname.includes('login') || window.location.pathname.includes('register')) {
                window.location.href = '/app';
            }
        }
    }

    logout() {
        console.log('[AUTH] Starting logout sequence...');

        // Show beautiful logout transition
        this.showLogoutTransition();

        // Clear session data
        this.currentUser = null;
        localStorage.removeItem('user');
        localStorage.removeItem('authToken');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('fromAuth');
        sessionStorage.removeItem('skipMainLoading');

        // Complete logout after transition
        setTimeout(() => {
            this.completeLogout();
        }, 2000);
    }

    /**
     * Show beautiful logout transition
     */
    showLogoutTransition() {
        // Create full-screen logout overlay
        const logoutOverlay = document.createElement('div');
        logoutOverlay.className = 'logout-overlay';
        logoutOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.6s cubic-bezier(0.4, 0, 0.2, 1);
        `;

        logoutOverlay.innerHTML = `
            <div class="logout-content" style="text-align: center; color: white;">
                <div class="logout-icon" style="font-size: 4rem; margin-bottom: 1rem;">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                        <polyline points="16,17 21,12 16,7"/>
                        <line x1="21" y1="12" x2="9" y2="12"/>
                    </svg>
                </div>
                <h2 style="margin: 0 0 0.5rem 0; font-size: 1.5rem; font-weight: 600;">Signing Out</h2>
                <p style="margin: 0; opacity: 0.9; font-size: 1rem;">Thank you for using TenderPipeline</p>
                <div class="logout-spinner" style="margin-top: 2rem;">
                    <div style="
                        width: 24px;
                        height: 24px;
                        border: 2px solid rgba(255,255,255,0.3);
                        border-top: 2px solid white;
                        border-radius: 50%;
                        animation: spin 1s linear infinite;
                        margin: 0 auto;
                    "></div>
                </div>
            </div>
        `;

        document.body.appendChild(logoutOverlay);

        // Trigger animation
        setTimeout(() => {
            logoutOverlay.style.opacity = '1';
        }, 100);

        // Store reference for cleanup
        this.logoutOverlay = logoutOverlay;
    }

    /**
     * Complete logout and redirect to login
     */
    completeLogout() {
        // Remove logout overlay
        if (this.logoutOverlay) {
            this.logoutOverlay.style.opacity = '0';
            setTimeout(() => {
                if (this.logoutOverlay && this.logoutOverlay.parentNode) {
                    this.logoutOverlay.parentNode.removeChild(this.logoutOverlay);
                }
            }, 600);
        }

        // Redirect to login with logout success indicator
        sessionStorage.setItem('loggedOut', 'true');
        setTimeout(() => {
            window.location.href = '/login';
        }, 600);
    }

    generateToken() {
        return 'auth_token_' + Math.random().toString(36).substr(2) + Date.now().toString(36);
    }

    /**
     * UI Helpers
     */
    setLoading(loading) {
        this.isLoading = loading;

        // Disable form elements
        document.querySelectorAll('input, button').forEach(el => {
            el.disabled = loading;
        });

        // Update submit button
        const submitBtn = document.querySelector('.submit-btn');
        if (submitBtn) {
            const originalText = submitBtn.dataset.originalText || submitBtn.textContent;
            submitBtn.dataset.originalText = originalText;

            if (loading) {
                submitBtn.innerHTML = `
                    <div class="btn-loader">
                        <div class="spinner"></div>
                        <span>Processing...</span>
                    </div>
                `;
            } else {
                submitBtn.textContent = originalText;
            }
        }
    }

    showLoading(message = 'Loading...') {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            overlay.querySelector('p').textContent = message;
            overlay.style.display = 'flex';

            // Force reflow before adding show class for smooth animation
            overlay.offsetHeight;
            overlay.classList.add('show');
        }
    }

    hideLoading() {
        const overlay = document.querySelector('.loading-overlay');
        if (overlay) {
            overlay.classList.remove('show');
            setTimeout(() => {
                overlay.style.display = 'none';
            }, 400); // Match transition duration
        }
    }

    showError(message) {
        this.showToast(message, 'error');
    }

    showSuccess(message) {
        this.showToast(message, 'success');
    }

    showToast(message, type = 'info') {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 16px 24px;
            background: ${type === 'error' ? 'var(--danger-500)' : type === 'success' ? 'var(--success-500)' : 'var(--info-500)'};
            color: white;
            border-radius: 8px;
            font-weight: 500;
            box-shadow: var(--shadow-lg);
            z-index: 10000;
            transform: translateX(100%);
            transition: transform 0.3s ease;
            max-width: 400px;
            word-wrap: break-word;
        `;
        toast.textContent = message;

        document.body.appendChild(toast);

        // Animate in
        setTimeout(() => {
            toast.style.transform = 'translateX(0)';
        }, 100);

        // Remove after delay
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 4000);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize auth system when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.authSystem = new AuthSystem();
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthSystem;
}
