/**
 * Console TenderPipeline - Main Application Entry Point
 * Modern ES modules implementation with comprehensive UI/UX
 */

// Essential imports for UI Preview
// import { ApplicationManager } from './core/ApplicationManager.js';
import { UIManager } from './ui/UIManager.js';
// import { DataManager } from './data/DataManager.js';
import { ToastManager } from './ui/ToastManager.js';
import { LoadingManager } from './ui/LoadingManager.js';
import { ErrorBoundary } from './ui/ErrorBoundary.js';
// import { DataSimulationModule } from './data/DataSimulationModule.js';
// import { QuickActionsModule } from './modules/QuickActionsModule.js';
import { NavigationModule } from './modules/NavigationModule.js';

class TenderPipelineApp {
    constructor() {
        this.initialized = false;
        this.managers = new Map();
        this.currentPage = 'dashboard';
        this.interfaceListenersSetup = false;

        // Initialize essential managers for UI Preview
        this.loadingManager = new LoadingManager();
        this.toastManager = new ToastManager();
        this.errorBoundary = new ErrorBoundary({
            containerId: 'app-container',
            onError: this.handleError
        });

        // Enhanced loading features available
        this.advancedLoadingEnabled = true;

        // Commented out for UI Preview mode
        // this.dataSimulation = new DataSimulationModule();
        this.navigationModule = new NavigationModule();
        // this.quickActionsModule = new QuickActionsModule();

        // Bind methods
        this.initialize = this.initialize.bind(this);
        this.handleError = this.handleError.bind(this);
        this.handleUnload = this.handleUnload.bind(this);
        this.setupBasicEventListeners = this.setupBasicEventListeners.bind(this);
    }

    /**
     * Initialize the application
     */
    async initialize() {
        try {
            const signedIn = this.checkAuthentication();
            document.getElementById('sign-out-btn')?.toggleAttribute('hidden', !signedIn);

            // Check if user just logged in (coming from enhanced auth loading)
            const justLoggedIn = sessionStorage.getItem('justLoggedIn');

            if (!signedIn || justLoggedIn) {
                sessionStorage.removeItem('justLoggedIn');
                await this.seamlessInitialization();
            } else {
                // Normal initialization with enhanced loading
                console.log('[APP] Normal app initialization...');
                await this.normalInitialization();
            }

            // Mark as ready
            this.initialized = true;
            console.log('[TARGET] Adding app-ready class to body');
            document.body.classList.add('app-ready');

            // Initialize basic toast manager for success message
            this.toastManager.success('TenderPipeline loaded successfully');

            console.log('[SUCCESS] Console TenderPipeline initialized successfully');

        } catch (error) {
            console.error('Failed to initialize application:', error);
            this.loadingManager.hideEnhanced();
            this.loadingManager.hide();
            document.body.innerHTML = '<div style="padding: 20px; color: red;">Failed to load application. Check console for details.</div>';
        }
    }

    /**
     * Seamless initialization (coming from auth)
     */
    async seamlessInitialization() {
        console.log('[SEAMLESS] Starting seamless app initialization...');

        // Initialize UI components directly without loading screen
        await this.initializeUIPreview();
        await this.initializeDashboard();

        // Small delay for smooth transition
        await this.delay(300);

        console.log('[SEAMLESS] Seamless initialization complete');
    }

    /**
     * Normal initialization with enhanced loading
     */
    async normalInitialization() {
        console.log('[NORMAL] Starting normal app initialization...');

        // Show enhanced loading for returning users
        const initPromise = this.loadingManager.showAppInitSequence();

        // Initialize components
        await this.initializeUIPreview();
        await this.initializeDashboard();

        // Wait for loading sequence to complete
        await initPromise;

        console.log('[NORMAL] Normal initialization complete');
    }

    /**
     * Direct initialization without loading screen (for seamless auth transition)
     */
    async directInitialization() {
        console.log('[SEAMLESS] Direct initialization from auth...');

        // Initialize UI components directly
        await this.initializeUIPreview();
        await this.initializeDashboard();

        // Small delay to ensure smooth transition
        await this.delay(200);

        console.log('[SEAMLESS] Direct initialization complete');
    }

    /**
     * Public init method for external calls
     */
    init() {
        if (!this.initialized) {
            this.initialize();
        }
    }

    /**
     * Quick loading sequence for auth transitions
     */
    async runQuickLoadingSequence() {
        // Start with smooth progress animation
        this.startSmoothProgress();

        // Quick setup steps
        this.loadingManager.updateStep('core', 'Restoring session...');
        await this.delay(300);

        this.loadingManager.updateStep('modules', 'Loading modules...');
        await this.delay(400);

        this.loadingManager.updateStep('ui', 'Finalizing interface...');
        await this.delay(300);

        // Complete progress
        this.completeProgress();
    }

    /**
     * Run loading sequence simulation (mimics real backend loading)
     */
    async runLoadingSequenceSimulation() {
        // Start with smooth progress animation
        this.startSmoothProgress();

        // Step 1: Core Systems (0-25%)
        this.loadingManager.updateStep('core', 'Loading core systems...');
        await this.delay(400);

        this.loadingManager.updateMessage('Core systems initialized');
        await this.delay(100);

        // Step 2: AI Services (25-50%)
        this.loadingManager.updateStep('ai', 'Connecting to AI services...');
        await this.delay(400);

        this.loadingManager.updateMessage('AI services connected');
        await this.delay(100);

        // Step 3: Modules (50-75%)
        this.loadingManager.updateStep('modules', 'Loading application modules...');
        await this.delay(400);

        this.loadingManager.updateMessage('Modules loaded');
        await this.delay(100);

        // Step 4: Interface (75-100%)
        this.loadingManager.updateStep('ui', 'Building user interface...');
        await this.delay(300);

        // Initialize UI components during this step
        await this.initializeUIPreview();
        this.loadingManager.updateMessage('Interface ready');
        await this.delay(100);

        // Initialize dashboard
        await this.initializeDashboard();
        this.loadingManager.updateMessage('Initialization complete!');
        await this.delay(200);

        // Stop smooth progress
        this.stopSmoothProgress();
    }

    /**
     * Start smooth progress animation
     */
    startSmoothProgress() {
        this.progressValue = 0;
        this.progressTarget = 100;
        this.progressInterval = setInterval(() => {
            if (this.progressValue < this.progressTarget) {
                this.progressValue += 2.5; // Increment by 2.5% every 50ms for 2-second total duration
                this.loadingManager.updateProgress(Math.min(this.progressValue, 100));
            }
        }, 50); // Update every 50ms for smooth animation
    }

    /**
     * Stop smooth progress animation
     */
    stopSmoothProgress() {
        if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }
        // Ensure we reach 100%
        this.loadingManager.updateProgress(100);
    }

    /**
     * Complete progress animation
     */
    completeProgress() {
        this.stopSmoothProgress();
        this.loadingManager.updateProgress(100, 'Complete!');
    }

    /**
     * Utility method for delays
     */
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /**
     * Initialize basic UI components for preview mode
     */
    async initializeUIPreview() {
        try {
            // Initialize basic toast manager
            this.toastManager.initialize();

            // Initialize navigation module for UI preview
            await this.navigationModule.initialize();

            // Initialize UI manager for basic functionality
            this.uiManager = new UIManager({
                toastManager: this.toastManager,
                navigationModule: this.navigationModule
            });
            this.managers.set('ui', this.uiManager);

            // Setup basic error handling
            this.setupBasicErrorHandling();

            // Set up minimal event listeners for UI interaction
            this.setupBasicEventListeners();

            // Initialize theme
            this.initializeTheme();

            // Show the main interface
            const loadingOverlay = document.getElementById('app-loading');
            if (loadingOverlay) {
                loadingOverlay.style.display = 'none';
            }

            console.log('[UI] Basic UI Preview initialized with navigation');

        } catch (error) {
            throw new Error(`UI Preview initialization failed: ${error.message}`);
        }
    }

    /**
     * Setup basic error handling for UI preview
     */
    setupBasicErrorHandling() {
        // Global error handler
        window.addEventListener('error', (event) => {
            console.error('UI Preview Error:', event.error);
            this.toastManager?.error('An error occurred in UI Preview');
        });

        // Promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            console.error('UI Preview Promise Rejection:', event.reason);
            this.toastManager?.error('An error occurred in UI Preview');
            event.preventDefault();
        });
    }

    /**
     * Setup basic event listeners for UI preview
     */
    setupBasicEventListeners() {
        // Navigation handling for UI preview
        document.addEventListener('click', (event) => {
            // Handle navigation items
            const navTarget = event.target.closest('[data-page]');
            if (navTarget) {
                event.preventDefault();
                const page = navTarget.dataset.page;
                if (page) {
                    this.handleNavigation(page);
                }
                return;
            }

            // Handle other actions
            const actionTarget = event.target.closest('[data-action]');
            if (actionTarget) {
                const action = actionTarget.dataset.action;
                console.log('[PROCESS] UI Preview - Action clicked:', action);
                this.toastManager.info(`UI Preview - ${action} clicked`);
            }
        });

        // Ensure interface listeners are set up when DOM is ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupInterfaceEventListeners();
            });
        } else {
            // DOM is already ready, set up listeners immediately
            setTimeout(() => this.setupInterfaceEventListeners(), 100);
        }
    }

    /**
     * Initialize core application systems
     */
    async initializeCore() {
        try {
            this.loadingManager.updateStep('core', 'Loading core systems...');
            this.loadingManager.updateProgress(25);

            // Initialize application manager
            this.applicationManager = new ApplicationManager();
            this.managers.set('application', this.applicationManager);

            await this.applicationManager.initialize();

            // Set up global error handling
            this.setupErrorHandling();

            // Set up event listeners
            this.setupEventListeners();

        } catch (error) {
            throw new Error(`Core initialization failed: ${error.message}`);
        }
    }

    /**
     * Initialize data management systems
     */
    async initializeData() {
        try {
            this.loadingManager.updateStep('ai', 'Connecting to data services...');
            this.loadingManager.updateProgress(50);

            // Initialize data simulation first
            await this.dataSimulation.initialize();

            // Initialize data manager
            this.dataManager = new DataManager({
                simulationModule: this.dataSimulation
            });
            this.managers.set('data', this.dataManager);

            await this.dataManager.initialize();

            // Load initial data
            await this.dataManager.loadInitialData();

        } catch (error) {
            throw new Error(`Data initialization failed: ${error.message}`);
        }
    }

    /**
     * Initialize UI management systems
     */
    async initializeUI() {
        try {
            this.loadingManager.updateStep('modules', 'Building user interface...');
            this.loadingManager.updateProgress(75);

            // Initialize navigation module
            this.navigationModule.appManager = this.applicationManager;
            await this.navigationModule.initialize();

            // Initialize quick actions module
            this.quickActionsModule.appManager = this.applicationManager;
            this.quickActionsModule.dataManager = this.dataManager;
            this.quickActionsModule.toastManager = this.toastManager;
            await this.quickActionsModule.initialize();

            // Initialize UI manager
            this.uiManager = new UIManager({
                dataManager: this.dataManager,
                toastManager: this.toastManager,
                navigationModule: this.navigationModule,
                quickActionsModule: this.quickActionsModule
            });
            this.managers.set('ui', this.uiManager);

            await this.uiManager.initialize();

            // Setup UI event bindings
            this.uiManager.bindEvents();

        } catch (error) {
            throw new Error(`UI initialization failed: ${error.message}`);
        }
    }

    /**
     * Initialize application modules
     */
    async initializeModules() {
        try {
            this.loadingManager.updateStep('ui', 'UI Preview Mode - Skipping modules...');
            this.loadingManager.updateProgress(90);

            // Skip module loading for UI preview
            // this.applicationManager.setDataManager(this.dataManager);
            // await this.applicationManager.loadModules();
            // this.setupModuleCommunication();

            console.log('📦 UI Preview Mode - Module loading skipped');

            // Just show the UI without module functionality
            this.populateUIPreviewData();

            this.loadingManager.updateProgress(100, 'Complete!');

            this.loadingManager.updateProgress(100, 'Initialization complete');

        } catch (error) {
            throw new Error(`Module initialization failed: ${error.message}`);
        }
    }

    /**
     * Setup global error handling
     */
    setupErrorHandling() {
        // Global error handler
        window.addEventListener('error', (event) => {
            this.handleError('Uncaught error', event.error);
        });

        // Promise rejection handler
        window.addEventListener('unhandledrejection', (event) => {
            this.handleError('Unhandled promise rejection', event.reason);
            event.preventDefault();
        });

        // Custom error handling for fetch failures
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            try {
                const response = await originalFetch(...args);
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }
                return response;
            } catch (error) {
                this.handleError('Network request failed', error);
                throw error;
            }
        };
    }

    /**
     * Setup application event listeners
     */
    setupEventListeners() {
        // Window unload handling
        window.addEventListener('beforeunload', this.handleUnload);

        // Visibility change handling
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.applicationManager?.handleVisibilityChange(false);
            } else {
                this.applicationManager?.handleVisibilityChange(true);
            }
        });

        // Online/offline handling
        window.addEventListener('online', () => {
            this.toastManager.success('Connection restored');
            this.applicationManager?.handleConnectionChange(true);
        });

        window.addEventListener('offline', () => {
            this.toastManager.warning('Connection lost - working offline');
            this.applicationManager?.handleConnectionChange(false);
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (event) => {
            this.handleKeyboardShortcuts(event);
        });

        // Setup interface listeners when DOM is ready (only once)
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupInterfaceEventListeners();
            });
        } else {
            this.setupInterfaceEventListeners();
        }
    }

    /**
     * Setup interface-specific event listeners
     */
    setupInterfaceEventListeners() {
        try {
            // Prevent multiple setup calls
            if (this.interfaceListenersSetup) {
                console.log('[WARNING] Interface listeners already setup, skipping...');
                return;
            }

            console.log('[CONFIG] Setting up interface event listeners...');
            // Navigation event listeners
            document.querySelectorAll('.nav-item').forEach(item => {
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    const page = item.getAttribute('data-page');
                    if (page) {
                        this.handleNavigation(page);
                    }
                });
            });

            // Header action buttons
            const aiAssistantBtn = document.getElementById('ai-assistant-btn');
            if (aiAssistantBtn) {
                aiAssistantBtn.addEventListener('click', () => {
                    this.toggleAIAssistant();
                });
            }

            const notificationsBtn = document.getElementById('notifications-btn');
            if (notificationsBtn) {
                notificationsBtn.addEventListener('click', () => {
                    this.showNotifications();
                });
            }

            const settingsBtn = document.getElementById('settings-btn');
            if (settingsBtn) {
                settingsBtn.addEventListener('click', () => {
                    this.showSettings();
                });
            }

            // Theme toggle
            const themeToggleBtn = document.getElementById('theme-toggle-btn');
            if (themeToggleBtn) {
                themeToggleBtn.addEventListener('click', () => {
                    this.toggleTheme();
                });
            }

            // Dashboard refresh
            const refreshDashboard = document.getElementById('refresh-dashboard');
            if (refreshDashboard) {
                refreshDashboard.addEventListener('click', () => {
                    this.refreshDashboard();
                });
            }

            // Global search
            const globalSearch = document.getElementById('global-search');
            if (globalSearch) {
                globalSearch.addEventListener('input', (e) => {
                    this.handleGlobalSearch(e.target.value);
                });
            }

            // Quick Add radio button handling (UI only)
            document.querySelectorAll('input[name="add-method"]').forEach(radio => {
                radio.addEventListener('change', (e) => {
                    this.handleQuickAddDisplay(e.target.value);
                });
            });

            // Initialize the Quick Add display on page load
            this.handleQuickAddDisplay('url'); // Default to URL since it's checked

            // Export buttons
            const exportButtons = ['export-dashboard', 'export-tenders-btn', 'analytics-export'];
            exportButtons.forEach(buttonId => {
                const btn = document.getElementById(buttonId);
                if (btn) {
                    btn.addEventListener('click', () => {
                        this.handleExport(buttonId);
                    });
                }
            });

            // Filter functionality
            const clearFiltersBtn = document.getElementById('clear-filters');
            if (clearFiltersBtn) {
                clearFiltersBtn.addEventListener('click', () => {
                    this.clearFilters();
                });
            }

            // Filter inputs
            const filterElements = [
                'tender-stage-filter', 'tender-sector-filter',
                'value-min', 'value-max', 'deadline-from', 'deadline-to'
            ];
            filterElements.forEach(filterId => {
                const element = document.getElementById(filterId);
                if (element) {
                    element.addEventListener('change', () => {
                        this.applyFilters();
                    });
                }
            });

            this.interfaceListenersSetup = true;
            console.log('[SUCCESS] Interface event listeners setup complete');
        } catch (error) {
            console.error('[ERROR] Failed to setup interface event listeners:', error);
        }
    }

    /**
     * Handle export functionality
     */
    handleExport(buttonId) {
        try {
            const exportType = buttonId.replace(/export-|-btn/g, '').replace(/-/g, ' ');
            this.toastManager?.info(`Exporting ${exportType}... (UI Preview)`);
            console.log(`[DATA] Export requested: ${exportType}`);
        } catch (error) {
            console.error('[ERROR] Failed to handle export:', error);
        }
    }

    /**
     * Clear all filters
     */
    clearFilters() {
        try {
            const filterElements = [
                'tender-stage-filter', 'tender-sector-filter',
                'value-min', 'value-max', 'deadline-from', 'deadline-to'
            ];

            filterElements.forEach(filterId => {
                const element = document.getElementById(filterId);
                if (element) {
                    if (element.type === 'select-one') {
                        element.selectedIndex = 0;
                    } else {
                        element.value = '';
                    }
                }
            });

            this.toastManager?.success('Filters cleared');
            console.log('[UI] Filters cleared');
        } catch (error) {
            console.error('[ERROR] Failed to clear filters:', error);
        }
    }

    /**
     * Apply current filters
     */
    applyFilters() {
        try {
            this.toastManager?.info('Filters applied (UI Preview)');
            console.log('[DATA] Filters applied');
        } catch (error) {
            console.error('[ERROR] Failed to apply filters:', error);
        }
    }

    /**
     * Handle Quick Add display (UI only)
     */
    handleQuickAddDisplay(method) {
        const urlGroup = document.getElementById('url-input-group');
        const uploadGroup = document.getElementById('upload-input-group');
        const manualGroup = document.getElementById('manual-input-group');

        // Hide all groups
        if (urlGroup) urlGroup.style.display = 'none';
        if (uploadGroup) uploadGroup.style.display = 'none';
        if (manualGroup) manualGroup.style.display = 'none';

        // Show selected group
        if (method === 'url' && urlGroup) {
            urlGroup.style.display = 'block';
        } else if (method === 'upload' && uploadGroup) {
            uploadGroup.style.display = 'block';
        } else if (method === 'manual' && manualGroup) {
            manualGroup.style.display = 'block';
            // Bind the manual entry button if not already bound
            const manualBtn = manualGroup.querySelector('.btn');
            if (manualBtn && !manualBtn.hasAttribute('data-bound')) {
                manualBtn.setAttribute('data-bound', 'true');
                manualBtn.addEventListener('click', () => this.openManualEntryModal());
            }
        }
    }

    /**
     * Open manual entry modal
     */
    openManualEntryModal() {
        const modal = this.createManualEntryModal();
        document.body.appendChild(modal);

        // Show modal with animation
        requestAnimationFrame(() => {
            modal.classList.add('active');
        });

        // Focus first input
        const firstInput = modal.querySelector('input');
        if (firstInput) {
            setTimeout(() => firstInput.focus(), 150);
        }
    }

    /**
     * Create manual entry modal
     */
    createManualEntryModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal manual-entry-modal">
                <div class="modal-header">
                    <h2>📝 Add Tender Manually</h2>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <form class="manual-entry-form">
                        <div class="form-section">
                            <h3>Basic Information</h3>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="manual-title">Tender Title *</label>
                                    <input type="text" id="manual-title" name="title" required 
                                           placeholder="e.g., IT Services for Government Department">
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="manual-organization">Organization/Client *</label>
                                    <input type="text" id="manual-organization" name="organization" required 
                                           placeholder="e.g., Department of Health">
                                </div>
                                <div class="form-group">
                                    <label for="manual-reference">Reference Number</label>
                                    <input type="text" id="manual-reference" name="reference" 
                                           placeholder="e.g., RFP-2025-001">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h3>Tender Details</h3>
                            <div class="form-group">
                                <label for="manual-description">Description</label>
                                <textarea id="manual-description" name="description" rows="4" 
                                          placeholder="Describe the tender requirements, scope of work, and key objectives..."></textarea>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="manual-value">Estimated Value</label>
                                    <input type="text" id="manual-value" name="value" 
                                           placeholder="e.g., $50,000 - $100,000">
                                </div>
                                <div class="form-group">
                                    <label for="manual-currency">Currency</label>
                                    <select id="manual-currency" name="currency">
                                        <option value="USD">USD ($)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="GBP">GBP (£)</option>
                                        <option value="CAD">CAD (C$)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h3>Important Dates</h3>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="manual-deadline">Submission Deadline *</label>
                                    <input type="datetime-local" id="manual-deadline" name="deadline" required>
                                </div>
                                <div class="form-group">
                                    <label for="manual-opening">Tender Opening Date</label>
                                    <input type="datetime-local" id="manual-opening" name="opening">
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="manual-start">Project Start Date</label>
                                    <input type="date" id="manual-start" name="start">
                                </div>
                                <div class="form-group">
                                    <label for="manual-duration">Project Duration</label>
                                    <input type="text" id="manual-duration" name="duration" 
                                           placeholder="e.g., 12 months">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h3>Classification & Priority</h3>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="manual-category">Category</label>
                                    <select id="manual-category" name="category">
                                        <option value="">Select category...</option>
                                        <option value="IT">Information Technology</option>
                                        <option value="construction">Construction</option>
                                        <option value="consulting">Consulting Services</option>
                                        <option value="supplies">Supplies & Equipment</option>
                                        <option value="maintenance">Maintenance Services</option>
                                        <option value="healthcare">Healthcare</option>
                                        <option value="education">Education</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label for="manual-priority">Priority Level</label>
                                    <select id="manual-priority" name="priority">
                                        <option value="medium">Medium</option>
                                        <option value="high">High</option>
                                        <option value="low">Low</option>
                                        <option value="urgent">Urgent</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="manual-tags">Tags (comma-separated)</label>
                                <input type="text" id="manual-tags" name="tags" 
                                       placeholder="e.g., government, IT, software development, agile">
                            </div>
                        </div>

                        <div class="form-section">
                            <h3>Contact Information</h3>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="manual-contact-name">Contact Person</label>
                                    <input type="text" id="manual-contact-name" name="contactName" 
                                           placeholder="e.g., John Smith">
                                </div>
                                <div class="form-group">
                                    <label for="manual-contact-email">Contact Email</label>
                                    <input type="email" id="manual-contact-email" name="contactEmail" 
                                           placeholder="e.g., contact@example.test">
                                </div>
                            </div>
                            <div class="form-row">
                                <div class="form-group">
                                    <label for="manual-contact-phone">Contact Phone</label>
                                    <input type="tel" id="manual-contact-phone" name="contactPhone" 
                                           placeholder="e.g., +1 (555) 123-4567">
                                </div>
                                <div class="form-group">
                                    <label for="manual-website">Tender Website</label>
                                    <input type="url" id="manual-website" name="website" 
                                           placeholder="https://example.test/tenders">
                                </div>
                            </div>
                        </div>

                        <div class="form-section">
                            <h3>Additional Information</h3>
                            <div class="form-group">
                                <label for="manual-requirements">Key Requirements</label>
                                <textarea id="manual-requirements" name="requirements" rows="3" 
                                          placeholder="List key requirements, qualifications, certifications needed..."></textarea>
                            </div>
                            <div class="form-group">
                                <label for="manual-notes">Internal Notes</label>
                                <textarea id="manual-notes" name="notes" rows="3" 
                                          placeholder="Add any internal notes, strategy, or reminders..."></textarea>
                            </div>
                        </div>

                        <div class="form-actions">
                            <button type="button" class="btn secondary" onclick="this.closest('.modal-overlay').remove()">
                                Cancel
                            </button>
                            <button type="submit" class="btn primary">
                                <span class="btn-text">Add Tender</span>
                                <span class="btn-spinner" style="display: none;">Loading...</span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;

        // Close modal on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        // Handle form submission
        const form = modal.querySelector('.manual-entry-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleManualEntrySubmission(form, modal);
        });

        return modal;
    }

    /**
     * Handle manual entry form submission
     */
    handleManualEntrySubmission(form, modal) {
        const formData = new FormData(form);
        const tenderData = {};

        // Collect form data
        for (let [key, value] of formData.entries()) {
            tenderData[key] = value;
        }

        // Show success message
        this.toastManager?.success(`Manual tender added: ${tenderData.title || 'Untitled'}`);

        // Close modal
        modal.remove();
    }

    /**
     * Setup inter-module communication
     */
    setupModuleCommunication() {
        // Create a simple event bus for module communication
        const eventBus = new EventTarget();

        // Make event bus available to all modules
        window.TenderPipeline = {
            eventBus,
            managers: this.managers,
            emit: (eventName, data) => {
                eventBus.dispatchEvent(new CustomEvent(eventName, { detail: data }));
            },
            on: (eventName, handler) => {
                eventBus.addEventListener(eventName, handler);
            },
            off: (eventName, handler) => {
                eventBus.removeEventListener(eventName, handler);
            }
        };
    }

    /**
     * Handle keyboard shortcuts
     */
    handleKeyboardShortcuts(event) {
        // Ctrl/Cmd + K: Global search
        if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
            event.preventDefault();
            this.uiManager?.focusGlobalSearch();
        }

        // Escape: Close modals
        if (event.key === 'Escape') {
            this.uiManager?.closeAllModals();
        }

        // F5: Refresh data
        if (event.key === 'F5') {
            event.preventDefault();
            this.dataManager?.refreshData();
        }
    }

    /**
     * Handle application errors
     */
    handleError(message, error) {
        console.error(`[ERROR] ${message}:`, error);

        // Show user-friendly error message
        const userMessage = this.getUserFriendlyErrorMessage(error);
        this.toastManager?.error(userMessage);

        // Log to error tracking service (if available)
        if (window.errorTracking) {
            window.errorTracking.captureException(error, {
                message,
                timestamp: new Date().toISOString(),
                userAgent: navigator.userAgent,
                url: window.location.href
            });
        }
    }

    /**
     * Get user-friendly error message
     */
    getUserFriendlyErrorMessage(error) {
        if (!error) return 'An unexpected error occurred';

        if (error.message?.includes('NetworkError') || error.message?.includes('fetch')) {
            return 'Network connection error. Please check your internet connection.';
        }

        if (error.message?.includes('HTTP 401')) {
            return 'Authentication required. Please log in again.';
        }

        if (error.message?.includes('HTTP 403')) {
            return 'Access denied. You don\'t have permission to perform this action.';
        }

        if (error.message?.includes('HTTP 404')) {
            return 'Requested resource not found.';
        }

        if (error.message?.includes('HTTP 500')) {
            return 'Server error. Please try again later.';
        }

        // Return original message for development (if in dev mode)
        const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
        if (isDevelopment) {
            return error.message || 'Unknown error occurred';
        }

        return 'An error occurred. Please try again.';
    }

    /**
     * Handle application unload
     */
    handleUnload(event) {
        if (!this.initialized) return;

        // Save any pending data
        this.dataManager?.saveUnsavedChanges();

        // Clean up resources
        this.cleanup();

        // Show confirmation if there are unsaved changes
        if (this.dataManager?.hasUnsavedChanges()) {
            event.preventDefault();
            event.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
            return event.returnValue;
        }
    }

    /**
     * Cleanup application resources
     */
    cleanup() {
        try {
            // Cleanup all managers
            this.managers.forEach((manager, name) => {
                if (manager.cleanup && typeof manager.cleanup === 'function') {
                    manager.cleanup();
                }
            });

            // Clear managers
            this.managers.clear();

            // Remove global references
            delete window.TenderPipeline;

            // Remove event listeners
            window.removeEventListener('beforeunload', this.handleUnload);

            console.log('[SUCCESS] Application cleanup completed');

        } catch (error) {
            console.error('[ERROR] Error during cleanup:', error);
        }
    }

    /**
     * Get application status
     */
    getStatus() {
        return {
            initialized: this.initialized,
            managers: Array.from(this.managers.keys()),
            online: navigator.onLine,
            version: '3.0.0',
            timestamp: new Date().toISOString(),
            currentPage: this.currentPage,
            navigationWorking: this.testNavigation()
        };
    }

    /**
     * Test navigation system
     */
    testNavigation() {
        try {
            const pages = document.querySelectorAll('.page');
            const navItems = document.querySelectorAll('.nav-item[data-page]');

            return {
                pagesFound: pages.length,
                navItemsFound: navItems.length,
                currentActivePage: document.querySelector('.page.active')?.id,
                currentActiveNav: document.querySelector('.nav-item.active')?.dataset?.page,
                allPageIds: Array.from(pages).map(p => p.id),
                allNavPages: Array.from(navItems).map(n => n.dataset.page)
            };
        } catch (error) {
            return { error: error.message };
        }
    }

    /**
     * Populate UI with empty states for first-time user experience
     */
    populateUIPreviewData() {
        // Initialize empty KPIs
        this.updateKPIs({
            pipelineValue: '£0',
            winRate: '--',
            activeTenders: 0,
            avgDealSize: '--'
        });

        // Initialize empty header KPIs
        this.updateHeaderKPIs({
            active: 0,
            thisWeek: 0,
            pipelineValue: '£0',
            urgent: 0
        });

        // Show empty state for activity feed
        this.showEmptyActivityFeed();

        // Show empty state for deadlines
        this.showEmptyDeadlines();

        // Show empty state for AI recommendations
        this.showEmptyAIRecommendations();

        // Initialize empty sidebar stats
        this.updateSidebarStats();

        // Generate current month calendar
        this.generateCurrentCalendar();

        console.log('[UI] Empty states populated for first-time user experience');
    }

    /**
     * Generate calendar for current month
     */
    generateCurrentCalendar() {
        const calendarDays = document.getElementById('calendar-days');
        const calendarTitle = document.getElementById('calendar-title');

        if (!calendarDays || !calendarTitle) return;

        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth();

        // Set calendar title
        const monthNames = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        calendarTitle.textContent = `${monthNames[month]} ${year}`;

        // Get first day of month and number of days
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDayOfWeek = (firstDay.getDay() + 6) % 7; // Monday = 0

        // Clear existing calendar
        calendarDays.innerHTML = '';

        // Add empty cells for days before the first day of the month
        for (let i = 0; i < startingDayOfWeek; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day empty';
            calendarDays.appendChild(emptyDay);
        }

        // Add days of the month
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';

            if (day === now.getDate()) {
                dayElement.classList.add('today');
            }

            dayElement.innerHTML = `
                <div class="day-number">${day}</div>
                <div class="day-events"></div>
            `;

            calendarDays.appendChild(dayElement);
        }
    }

    /**
     * Show empty state for activity feed
     */
    showEmptyActivityFeed() {
        const activityFeed = document.getElementById('activity-feed');
        if (activityFeed) {
            activityFeed.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                            <polyline points="14,2 14,8 20,8"/>
                        </svg>
                    </div>
                    <h3>No Recent Activity</h3>
                    <p>Your activity feed will appear here as you start working with tenders.</p>
                    <button class="btn btn-primary" onclick="document.querySelector('.nav-item[data-page=tenders]')?.click()">
                        Browse Tenders
                    </button>
                </div>
            `;
        }
    }

    /**
     * Show empty state for deadlines
     */
    showEmptyDeadlines() {
        const deadlinesContainer = document.querySelector('.deadlines-list');
        if (deadlinesContainer) {
            deadlinesContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <path d="M12 6v6l4 2"/>
                        </svg>
                    </div>
                    <h3>No Upcoming Deadlines</h3>
                    <p>Important tender deadlines will be tracked here.</p>
                </div>
            `;
        }
    }

    /**
     * Show empty state for AI recommendations
     */
    showEmptyAIRecommendations() {
        const recommendationsContainer = document.querySelector('.recommendations-list');
        if (recommendationsContainer) {
            recommendationsContainer.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                        </svg>
                    </div>
                    <h3>No AI Recommendations</h3>
                    <p>AI-powered insights and recommendations will appear here as you add tenders to track.</p>
                </div>
            `;
        }
    }

    /**
     * Handle navigation between pages
     */
    handleNavigation(page) {
        try {
            console.log(`[INIT] Attempting to navigate to: ${page}`);

            // Hide current page
            const allPages = document.querySelectorAll('.page');
            const allNavItems = document.querySelectorAll('.nav-item');

            console.log(`[PROCESS] Found ${allPages.length} pages and ${allNavItems.length} nav items`);

            allPages.forEach(p => p.classList.remove('active'));
            allNavItems.forEach(n => n.classList.remove('active'));

            // Show target page
            const targetPage = document.getElementById(`page-${page}`);
            const targetNav = document.querySelector(`.nav-item[data-page="${page}"]`);

            console.log(`[TARGET] Target page found:`, !!targetPage);
            console.log(`[TARGET] Target nav found:`, !!targetNav);

            if (targetPage) {
                targetPage.classList.add('active');
                this.currentPage = page;

                if (targetNav) {
                    targetNav.classList.add('active');
                }

                console.log(`[SUCCESS] Successfully navigated to ${page}`);
                this.toastManager?.success(`Navigated to ${page}`);

                // Re-initialize Feather icons for the new page
                if (typeof feather !== 'undefined') {
                    feather.replace();
                    console.log('[UI] Feather icons refreshed for new page');
                }
            } else {
                console.warn(`[WARNING] Page not found: page-${page}`);
                this.toastManager?.warning(`Page not found: ${page}`);
            }
        } catch (error) {
            console.error('[ERROR] Navigation error:', error);
            this.toastManager?.error('Navigation failed');
        }
    }

    /**
     * Update KPI displays
     */
    updateKPIs(kpis) {
        try {
            const pipelineValue = document.getElementById('kpi-pipeline-value');
            const winRate = document.getElementById('kpi-win-rate');
            const activeTenders = document.getElementById('kpi-active-tenders');
            const avgDeal = document.getElementById('kpi-avg-deal');

            if (pipelineValue) pipelineValue.textContent = kpis.pipelineValue || '£0';
            if (winRate) winRate.textContent = kpis.winRate || '0%';
            if (activeTenders) activeTenders.textContent = kpis.activeTenders || 0;
            if (avgDeal) avgDeal.textContent = kpis.avgDealSize || '£0';
        } catch (error) {
            console.error('[ERROR] Failed to update KPIs:', error);
        }
    }

    /**
     * Update header KPIs
     */
    updateHeaderKPIs(kpis) {
        try {
            const activeCount = document.getElementById('header-active-count');
            const weekCount = document.getElementById('header-week-count');
            const pipelineValue = document.getElementById('header-pipeline-value');
            const urgentCount = document.getElementById('header-urgent-count');

            if (activeCount) activeCount.textContent = kpis.active || 0;
            if (weekCount) weekCount.textContent = kpis.thisWeek || 0;
            if (pipelineValue) pipelineValue.textContent = kpis.pipelineValue || '£0';
            if (urgentCount) urgentCount.textContent = kpis.urgent || 0;
        } catch (error) {
            console.error('[ERROR] Failed to update header KPIs:', error);
        }
    }

    /**
     * Update activity feed
     */
    updateActivityFeed(activities) {
        try {
            const container = document.getElementById('recent-activity');
            if (!container) return;

            if (activities.length === 0) {
                container.innerHTML = `
                    <div class="activity-item">
                        <div class="activity-icon info">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="10"/>
                                <path d="M12 6v6l4 2"/>
                            </svg>
                        </div>
                        <div class="activity-content">
                            <div class="activity-title">Welcome to Console TenderPipeline</div>
                            <div class="activity-description">No recent activity. Start by adding your first tender.</div>
                            <div class="activity-time">Just now</div>
                        </div>
                    </div>
                `;
                return;
            }

            container.innerHTML = activities.map(activity => `
                <div class="activity-item">
                    <div class="activity-icon ${activity.type}">
                        ${activity.icon}
                    </div>
                    <div class="activity-content">
                        <div class="activity-title">${activity.title}</div>
                        <div class="activity-description">${activity.description}</div>
                        <div class="activity-time">${activity.time}</div>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('[ERROR] Failed to update activity feed:', error);
        }
    }

    /**
     * Update upcoming deadlines
     */
    updateUpcomingDeadlines(deadlines) {
        try {
            const container = document.getElementById('upcoming-deadlines');
            if (!container) return;

            if (deadlines.length === 0) {
                container.innerHTML = `
                    <div class="deadline-item normal">
                        <div class="deadline-days">∞</div>
                        <div class="deadline-info">
                            <div class="deadline-title">No upcoming deadlines</div>
                            <div class="deadline-date">Add tenders to see deadlines here</div>
                        </div>
                    </div>
                `;
                return;
            }

            container.innerHTML = deadlines.map(deadline => `
                <div class="deadline-item ${deadline.urgency}">
                    <div class="deadline-days">${deadline.daysLeft}</div>
                    <div class="deadline-info">
                        <div class="deadline-title">${deadline.title}</div>
                        <div class="deadline-date">${deadline.date}</div>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('[ERROR] Failed to update deadlines:', error);
        }
    }

    /**
     * Update AI recommendations
     */
    updateAIRecommendations(recommendations) {
        try {
            const container = document.getElementById('ai-recommendations');
            if (!container) return;

            container.innerHTML = recommendations.map(rec => `
                <div class="recommendation-item">
                    <div class="recommendation-title">${rec.title}</div>
                    <div class="recommendation-description">${rec.description}</div>
                    <div class="recommendation-actions">
                        ${rec.actions.map(action => `
                            <button class="recommendation-btn ${action.type}">${action.text}</button>
                        `).join('')}
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('[ERROR] Failed to update AI recommendations:', error);
        }
    }

    /**
     * Update sidebar stats
     */
    updateSidebarStats() {
        try {
            const urgentElement = document.getElementById('sidebar-urgent');
            const winrateElement = document.getElementById('sidebar-winrate');

            if (urgentElement) urgentElement.textContent = '3';
            if (winrateElement) winrateElement.textContent = '78%';
        } catch (error) {
            console.error('[ERROR] Failed to update sidebar stats:', error);
        }
    }

    /**
     * Toggle AI assistant
     */
    toggleAIAssistant() {
        try {
            // For now, just show a toast
            this.toastManager?.info('AI Assistant feature coming soon!');
            console.log('[AI] AI Assistant toggled');
        } catch (error) {
            console.error('[ERROR] Failed to toggle AI assistant:', error);
        }
    }

    /**
     * Show notifications
     */
    showNotifications() {
        try {
            this.toastManager?.info('Notifications panel coming soon!');
            console.log('[NOTIFICATION] Notifications shown');
        } catch (error) {
            console.error('[ERROR] Failed to show notifications:', error);
        }
    }

    /**
     * Show settings
     */
    showSettings() {
        try {
            this.toastManager?.info('Settings panel coming soon!');
            console.log('[SETUP] Settings shown');
        } catch (error) {
            console.error('[ERROR] Failed to show settings:', error);
        }
    }

    /**
     * Toggle between light and dark themes
     */
    toggleTheme() {
        try {
            const root = document.documentElement;
            const currentTheme = root.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            root.setAttribute('data-theme', newTheme);

            // Update toggle button icons
            const themeBtn = document.getElementById('theme-toggle-btn');
            if (themeBtn) {
                const sunIcon = themeBtn.querySelector('.sun-icon');
                const moonIcon = themeBtn.querySelector('.moon-icon');

                if (newTheme === 'dark') {
                    sunIcon.style.display = 'none';
                    moonIcon.style.display = 'block';
                } else {
                    sunIcon.style.display = 'block';
                    moonIcon.style.display = 'none';
                }
            }

            // Save preference to localStorage
            localStorage.setItem('preferred-theme', newTheme);

            this.toastManager?.success(`Switched to ${newTheme} mode`);
            console.log(`[UI] Theme switched to ${newTheme}`);
        } catch (error) {
            console.error('[ERROR] Failed to toggle theme:', error);
        }
    }

    /**
     * Initialize theme based on stored preference or system preference
     */
    initializeTheme() {
        try {
            const storedTheme = localStorage.getItem('preferred-theme');
            const systemDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
            const defaultTheme = storedTheme || (systemDarkMode ? 'dark' : 'light');

            document.documentElement.setAttribute('data-theme', defaultTheme);

            // Update toggle button icons
            const themeBtn = document.getElementById('theme-toggle-btn');
            if (themeBtn) {
                const sunIcon = themeBtn.querySelector('.sun-icon');
                const moonIcon = themeBtn.querySelector('.moon-icon');

                if (defaultTheme === 'dark') {
                    sunIcon.style.display = 'none';
                    moonIcon.style.display = 'block';
                } else {
                    sunIcon.style.display = 'block';
                    moonIcon.style.display = 'none';
                }
            }

            console.log(`[UI] Theme initialized to ${defaultTheme}`);
        } catch (error) {
            console.error('[ERROR] Failed to initialize theme:', error);
        }
    }

    /**
     * Initialize dashboard with default view and data
     */
    async initializeDashboard() {
        try {
            console.log('[DATA] Initializing dashboard...');

            // Set initial page state
            this.currentPage = 'dashboard';

            // Update navigation to show dashboard as active
            const navItems = document.querySelectorAll('.nav-item');
            navItems.forEach(item => {
                item.classList.remove('active');
                if (item.textContent.trim() === 'Dashboard') {
                    item.classList.add('active');
                }
            });

            // Initialize placeholder data for the UI preview
            this.populateUIPreviewData();

            console.log('[SUCCESS] Dashboard initialized successfully');
        } catch (error) {
            console.error('[ERROR] Dashboard initialization failed:', error);
            throw error;
        }
    }

    /**
     * Refresh dashboard
     */
    refreshDashboard() {
        try {
            this.toastManager?.success('Dashboard refreshed');
            console.log('[PROCESS] Dashboard refreshed');
        } catch (error) {
            console.error('[ERROR] Failed to refresh dashboard:', error);
        }
    }

    /**
     * Handle global search
     */
    handleGlobalSearch(query) {
        try {
            if (query.length > 2) {
                console.log('[SEARCH] Search is simulated in the demo');
                // Search functionality will be implemented later
            }
        } catch (error) {
            console.error('[ERROR] Search error:', error);
        }
    }

    /**
     * Check if user is authenticated
     */
    checkAuthentication() {
        const user = localStorage.getItem('user') || sessionStorage.getItem('user');
        const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');

        if (!user || !token) return false;

        try {
            this.currentUser = JSON.parse(user);
            return Boolean(this.currentUser);
        } catch {
            return false;
        }
    }

    /**
     * Redirect to login page
     */
    redirectToLogin() {
        console.log('[AUTH] Redirecting to login page...');
        window.location.href = '/login';
    }

    /**
     * Get current authenticated user
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * Logout user
     */
    logout() {
        // Create loading overlay if it doesn't exist
        this.createLogoutLoadingOverlay();

        // Show seamless loading transition
        this.showLogoutLoading('Signing out securely...');

        // Clear authentication data
        localStorage.removeItem('user');
        localStorage.removeItem('authToken');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('authToken');

        // Redirect to login after loading animation
        setTimeout(() => {
            this.redirectToLogin();
        }, 1500);
    }

    /**
     * Create loading overlay for logout
     */
    createLogoutLoadingOverlay() {
        if (document.querySelector('.logout-loading-overlay')) return;

        const overlay = document.createElement('div');
        overlay.className = 'logout-loading-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(17, 24, 39, 0.95);
            backdrop-filter: blur(8px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            opacity: 0;
            transition: opacity 0.4s ease;
        `;

        const content = document.createElement('div');
        content.style.cssText = `
            text-align: center;
            color: white;
            transform: translateY(20px);
            transition: transform 0.4s ease;
        `;

        const spinner = document.createElement('div');
        spinner.style.cssText = `
            width: 48px;
            height: 48px;
            border: 4px solid rgba(99, 102, 241, 0.3);
            border-top: 4px solid #6366f1;
            border-radius: 50%;
            animation: spin 1s linear infinite;
            margin: 0 auto 24px;
        `;

        const message = document.createElement('p');
        message.style.cssText = `
            margin: 0;
            font-size: 18px;
            font-weight: 500;
            color: rgba(255, 255, 255, 0.9);
        `;
        message.textContent = 'Signing out...';

        content.appendChild(spinner);
        content.appendChild(message);
        overlay.appendChild(content);
        document.body.appendChild(overlay);

        // Add keyframes for spinner if not already added
        if (!document.querySelector('#logout-spinner-styles')) {
            const style = document.createElement('style');
            style.id = 'logout-spinner-styles';
            style.textContent = `
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Show logout loading overlay
     */
    showLogoutLoading(message) {
        const overlay = document.querySelector('.logout-loading-overlay');
        if (overlay) {
            const messageEl = overlay.querySelector('p');
            const contentEl = overlay.querySelector('div');
            if (messageEl) messageEl.textContent = message;

            // Add small delay for smooth transition
            setTimeout(() => {
                overlay.style.opacity = '1';
                if (contentEl) contentEl.style.transform = 'translateY(0)';
            }, 50);
        }
    }

    // ===========================
    // ADVANCED LOADING HELPERS (STEP 5)
    // ===========================

    /**
     * Show contextual loading for data operations
     */
    showDataLoading(container, context = 'data-fetch', message = 'Loading...') {
        if (!this.advancedLoadingEnabled || !this.loadingManager?.advancedLoading) {
            return this.loadingManager?.show(message);
        }

        return this.loadingManager.startContextualLoading(context, {
            element: container,
            message: message
        });
    }

    /**
     * Show smart skeleton for content areas
     */
    showSmartSkeleton(element, options = {}) {
        if (!this.advancedLoadingEnabled || !this.loadingManager?.advancedLoading) {
            return this.loadingManager?.showTableSkeleton?.();
        }

        return this.loadingManager.showSmartSkeleton(element, options);
    }

    /**
     * Show AI processing indicator
     */
    showAIProcessing(element, operation = 'analyzing') {
        if (!this.advancedLoadingEnabled || !this.loadingManager?.advancedLoading) {
            return this.loadingManager?.show(`AI is ${operation}...`);
        }

        return this.loadingManager.showAIProcessing(element, operation);
    }

    /**
     * Show search loading
     */
    showSearchLoading(element, query = '') {
        if (!this.advancedLoadingEnabled || !this.loadingManager?.advancedLoading) {
            return this.loadingManager?.show('Searching...');
        }

        return this.loadingManager.showSearchLoading(element, query);
    }

    /**
     * Show save operation loading
     */
    showSaveLoading(buttonElement, action = 'Saving') {
        if (!this.advancedLoadingEnabled || !this.loadingManager?.advancedLoading) {
            return this.loadingManager?.show(`${action}...`);
        }

        return this.loadingManager.showSaveOperation(buttonElement, action);
    }

    /**
     * Stop advanced loading
     */
    stopAdvancedLoading(loadingId) {
        if (this.advancedLoadingEnabled && this.loadingManager?.advancedLoading) {
            return this.loadingManager.stopAdvancedLoading(loadingId);
        }

        return this.loadingManager?.hide();
    }

    /**
     * Get loading analytics
     */
    getLoadingAnalytics() {
        if (this.advancedLoadingEnabled && this.loadingManager?.advancedLoading) {
            return this.loadingManager.getLoadingAnalytics();
        }

        return { message: 'Advanced loading not available' };
    }

    /**
     * Setup predictive loading for navigation
     */
    setupPredictiveLoading() {
        if (!this.advancedLoadingEnabled || !this.loadingManager?.advancedLoading) {
            return;
        }

        // Setup predictive loading for navigation items
        const navItems = document.querySelectorAll('[data-page]');
        navItems.forEach(item => {
            const page = item.getAttribute('data-page');
            this.loadingManager.setupPredictiveLoading(item, `page-${page}`, (e) => {
                console.log(`[PREDICTIVE] Pre-loading page: ${page}`);
                // Could pre-load page resources here
            });
        });

        // Setup predictive loading for action buttons
        const actionButtons = document.querySelectorAll('.btn[data-action]');
        actionButtons.forEach(button => {
            const action = button.getAttribute('data-action');
            this.loadingManager.setupPredictiveLoading(button, `action-${action}`, (e) => {
                console.log(`[PREDICTIVE] Pre-loading action: ${action}`);
                // Could pre-load action resources here
            });
        });
    }
}

// Initialize application when DOM is ready
function initializeApp() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            const app = new TenderPipelineApp();
            app.initialize();

            // Make app instance available globally for debugging
            window.app = app;
            window.tenderPipelineApp = app;
        });
    } else {
        const app = new TenderPipelineApp();
        app.initialize();

        // Make app instance available globally for debugging
        window.app = app;
        window.tenderPipelineApp = app;

        // Initialize Feather icons
        if (typeof feather !== 'undefined') {
            feather.replace();
            console.log('[UI] Feather icons initialized');
        }
    }
}

// Start the application
initializeApp();

export { TenderPipelineApp };
