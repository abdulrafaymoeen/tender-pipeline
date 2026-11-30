/**
 * Loading Manager - Handles application loading states and progress
 * Enhanced with modern loading patterns and animations
 */

import { EnhancedLoadingManager } from './EnhancedLoadingManager.js';
import AdvancedLoadingStates from './AdvancedLoadingStates.js';

export class LoadingManager {
    constructor() {
        this.loadingOverlay = null;
        this.progressBar = null;
        this.loadingMessage = null;
        this.loadingSteps = null;
        this.isVisible = false;
        this.currentStep = 0;
        this.steps = [
            { id: 'step-core', name: 'Core modules', duration: 1000 },
            { id: 'step-ai', name: 'AI services', duration: 1500 },
            { id: 'step-data', name: 'Data connections', duration: 1200 },
            { id: 'step-ui', name: 'Interface', duration: 800 }
        ];

        // Initialize enhanced loading manager
        this.enhancedLoader = new EnhancedLoadingManager({
            container: document.body,
            enableSkeletons: true,
            enableProgressiveLoading: true
        });

        // Initialize advanced loading states (Step 5)
        this.advancedLoading = new AdvancedLoadingStates({
            enableSmartPrediction: true,
            enableContextualLoading: true,
            enableBatchLoading: true,
            enableLoadingAnalytics: true,
            minLoadingTime: 200,
            maxLoadingTime: 30000,
            predictiveThreshold: 100
        });

        console.log('[LOADING] Enhanced Loading Manager with Advanced Loading States integrated');
    }

    /**
     * Initialize loading manager
     */
    initialize() {
        this.loadingOverlay = document.getElementById('app-loading');
        this.progressBar = document.getElementById('loading-progress-bar');
        this.loadingMessage = document.getElementById('loading-message');
        this.loadingSteps = {
            core: document.getElementById('step-core'),
            ai: document.getElementById('step-ai'),
            modules: document.getElementById('step-modules'),
            ui: document.getElementById('step-ui')
        };

        if (!this.loadingOverlay) {
            console.warn('[WARNING] Loading overlay not found');
            return;
        }

        console.log('[LOAD] Loading Manager initialized');
    }

    /**
     * Show loading screen
     */
    show(message = 'Loading...') {
        if (!this.loadingOverlay) {
            this.initialize();
        }

        this.isVisible = true;
        this.loadingOverlay.classList.remove('hidden');

        if (this.loadingMessage) {
            this.loadingMessage.textContent = message;
        }

        this.updateProgress(0);
        this.resetSteps();
    }

    /**
     * Hide loading screen
     */
    hide() {
        if (!this.loadingOverlay) {
            console.warn('[WARNING] Cannot hide loading - overlay not found');
            return;
        }

        console.log('[PROCESS] Hiding loading screen...');
        this.isVisible = false;
        this.loadingOverlay.classList.add('hidden');

        // Add a slight delay to ensure the app is visible
        setTimeout(() => {
            console.log('[SUCCESS] Loading screen hidden');
        }, 500);
    }

    /**
     * Update loading progress
     */
    updateProgress(percentage, message = null) {
        if (!this.progressBar) return;

        // Clamp percentage between 0 and 100
        percentage = Math.max(0, Math.min(100, percentage));

        this.progressBar.style.width = `${percentage}%`;

        if (message && this.loadingMessage) {
            this.loadingMessage.textContent = message;
        }

        // Auto-hide when complete
        if (percentage >= 100) {
            setTimeout(() => {
                this.hide();
            }, 500);
        }
    }

    /**
     * Update step indicator
     */
    updateStep(stepName, message = null) {
        console.log(`[LOADING] Updating step: ${stepName}`);

        // Mark previous steps as completed
        const stepOrder = ['core', 'ai', 'modules', 'ui'];
        const currentIndex = stepOrder.indexOf(stepName);

        Object.keys(this.loadingSteps).forEach((key, index) => {
            const step = this.loadingSteps[key];
            if (step) {
                step.classList.remove('active');

                // Mark as completed if it's before current step
                if (stepOrder.indexOf(key) < currentIndex) {
                    step.classList.add('completed');
                } else {
                    step.classList.remove('completed');
                }
            }
        });

        // Add active class to current step
        const currentStep = this.loadingSteps[stepName];
        if (currentStep) {
            currentStep.classList.add('active');
            console.log(`[LOADING] Step ${stepName} activated`);
        } else {
            console.warn(`[WARNING] Step ${stepName} not found in loadingSteps`);
        }

        if (message && this.loadingMessage) {
            this.loadingMessage.textContent = message;
        }
    }

    /**
     * Update only the loading message without changing steps
     */
    updateMessage(message) {
        if (message && this.loadingMessage) {
            this.loadingMessage.textContent = message;
        }
    }

    /**
     * Reset all steps
     */
    resetSteps() {
        Object.values(this.loadingSteps).forEach(step => {
            if (step) {
                step.classList.remove('active');
                step.classList.remove('completed');
            }
        });

        // Activate first step
        if (this.loadingSteps.core) {
            this.loadingSteps.core.classList.add('active');
        }
    }

    /**
     * Simulate progressive loading for demo purposes
     */
    simulateLoading(duration = 4000) {
        return new Promise(resolve => {
            this.show('Initializing application...');

            // Add 2-second delay before starting the loading simulation
            setTimeout(() => {
                let progress = 0;
                const interval = 50; // Update every 50ms
                const increment = 100 / (duration / interval);

                const timer = setInterval(() => {
                    progress += increment;

                    if (progress >= 100) {
                        progress = 100;
                        clearInterval(timer);

                        setTimeout(() => {
                            this.hide();
                            resolve();
                        }, 300);
                    }

                    this.updateProgress(progress, this.getLoadingMessage(progress));
                }, interval);
            }, 2000); // 2-second delay
        });
    }

    /**
     * Get contextual loading message based on progress
     */
    getLoadingMessage(percentage) {
        if (percentage < 25) {
            return 'Starting core systems...';
        } else if (percentage < 50) {
            return 'Connecting to AI services...';
        } else if (percentage < 75) {
            return 'Loading data connections...';
        } else if (percentage < 95) {
            return 'Building user interface...';
        } else {
            return 'Finalizing initialization...';
        }
    }

    /**
     * Show loading for a specific operation
     */
    showOperation(operation, estimatedDuration = 2000) {
        return new Promise((resolve, reject) => {
            this.show(`Processing ${operation}...`);

            // Simulate progress for the operation
            let progress = 0;
            const interval = 100;
            const increment = 100 / (estimatedDuration / interval);

            const timer = setInterval(() => {
                progress += increment;
                this.updateProgress(progress);

                if (progress >= 100) {
                    clearInterval(timer);
                    setTimeout(() => {
                        this.hide();
                        resolve();
                    }, 200);
                }
            }, interval);
        });
    }

    /**
     * Create inline loading spinner
     */
    createSpinner(size = 'medium') {
        const spinner = document.createElement('div');
        spinner.className = `loading-spinner-${size}`;
        return spinner;
    }

    /**
     * Show loading spinner in a specific element
     */
    showSpinnerInElement(element, message = null) {
        if (!element) return;

        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'inline-loading';
        loadingDiv.innerHTML = `
            <div class="loading-spinner-small"></div>
            ${message ? `<span class="loading-text">${message}</span>` : ''}
        `;

        element.appendChild(loadingDiv);
        return loadingDiv;
    }

    /**
     * Remove loading spinner from element
     */
    removeSpinnerFromElement(element) {
        if (!element) return;

        const loadingDiv = element.querySelector('.inline-loading');
        if (loadingDiv) {
            loadingDiv.remove();
        }
    }

    /**
     * Show skeleton loading for table
     */
    showTableSkeleton(tableBody, rows = 5) {
        if (!tableBody) return;

        tableBody.innerHTML = '';

        for (let i = 0; i < rows; i++) {
            const row = document.createElement('tr');
            row.className = 'skeleton-row';

            // Create skeleton cells based on table structure
            const cellCount = tableBody.closest('table')?.querySelector('thead tr')?.children.length || 11;

            for (let j = 0; j < cellCount; j++) {
                const cell = document.createElement('td');
                const skeleton = document.createElement('div');
                skeleton.className = `skeleton skeleton-text ${this.getSkeletonClass(j)}`;
                cell.appendChild(skeleton);
                row.appendChild(cell);
            }

            tableBody.appendChild(row);
        }
    }

    /**
     * Get skeleton class based on column index
     */
    getSkeletonClass(columnIndex) {
        // Vary skeleton widths to make it look more realistic
        const classes = ['short', 'medium', 'long', 'short', 'medium'];
        return classes[columnIndex % classes.length];
    }

    /**
     * Remove table skeleton
     */
    removeTableSkeleton(tableBody) {
        if (!tableBody) return;

        const skeletonRows = tableBody.querySelectorAll('.skeleton-row');
        skeletonRows.forEach(row => row.remove());
    }

    /**
     * Show loading state for button
     */
    showButtonLoading(button, originalText = null) {
        if (!button) return;

        if (!originalText) {
            originalText = button.textContent || button.innerHTML;
        }

        button.disabled = true;
        button.dataset.originalContent = originalText;

        button.innerHTML = `
            <div class="loading-spinner-small"></div>
            <span>Loading...</span>
        `;

        return originalText;
    }

    /**
     * Remove loading state from button
     */
    removeButtonLoading(button) {
        if (!button) return;

        button.disabled = false;

        const originalContent = button.dataset.originalContent;
        if (originalContent) {
            button.innerHTML = originalContent;
            delete button.dataset.originalContent;
        }
    }

    /**
     * Show loading modal
     */
    showLoadingModal(title = 'Processing...', message = 'Please wait while we process your request.') {
        // Create modal if it doesn't exist
        let modal = document.getElementById('loading-modal');
        if (!modal) {
            modal = this.createLoadingModal();
            document.body.appendChild(modal);
        }

        // Update content
        const modalTitle = modal.querySelector('.modal-title');
        const modalMessage = modal.querySelector('.loading-text');

        if (modalTitle) modalTitle.textContent = title;
        if (modalMessage) modalMessage.textContent = message;

        // Show modal
        modal.classList.add('show');
        modal.setAttribute('aria-hidden', 'false');
    }

    /**
     * Hide loading modal
     */
    hideLoadingModal() {
        const modal = document.getElementById('loading-modal');
        if (modal) {
            modal.classList.remove('show');
            modal.setAttribute('aria-hidden', 'true');
        }
    }

    /**
     * Create loading modal element
     */
    createLoadingModal() {
        const modal = document.createElement('div');
        modal.id = 'loading-modal';
        modal.className = 'modal loading-modal';
        modal.setAttribute('aria-hidden', 'true');

        modal.innerHTML = `
            <div class="modal-content small">
                <div class="modal-header">
                    <h2 class="modal-title">Processing...</h2>
                </div>
                <div class="modal-body">
                    <div class="loading-spinner"></div>
                    <div class="loading-text">Please wait while we process your request.</div>
                    <div class="loading-progress">
                        <div class="loading-progress-bar" style="width: 0%"></div>
                    </div>
                </div>
            </div>
        `;

        return modal;
    }

    /**
     * Update loading modal progress
     */
    updateLoadingModalProgress(percentage, message = null) {
        const modal = document.getElementById('loading-modal');
        if (!modal) return;

        const progressBar = modal.querySelector('.loading-progress-bar');
        const messageElement = modal.querySelector('.loading-text');

        if (progressBar) {
            progressBar.style.width = `${Math.max(0, Math.min(100, percentage))}%`;
        }

        if (message && messageElement) {
            messageElement.textContent = message;
        }
    }

    /**
     * Check if loading is currently visible
     */
    isLoading() {
        return this.isVisible;
    }

    /**
     * Get current progress
     */
    getCurrentProgress() {
        if (!this.progressBar) return 0;

        const width = this.progressBar.style.width;
        return parseInt(width) || 0;
    }

    /**
     * Cleanup resources
     */
    cleanup() {
        this.hide();

        // Remove loading modal if it exists
        const loadingModal = document.getElementById('loading-modal');
        if (loadingModal) {
            loadingModal.remove();
        }

        // Cleanup enhanced loader
        if (this.enhancedLoader) {
            this.enhancedLoader.destroy();
        }

        console.log('[CLEANUP] Loading Manager cleanup completed');
    }

    // Enhanced Loading Methods

    /**
     * Show enhanced loading with modern animations
     */
    showEnhanced(config = {}) {
        const {
            message = 'Loading...',
            type = 'spinner', // 'spinner', 'dots', 'wave'
            steps = null,
            showProgress = false,
            duration = 0 // 0 = manual control
        } = config;

        return this.enhancedLoader.show({
            message,
            type,
            steps: steps || this.steps.map(s => s.name),
            showProgress,
            duration
        });
    }

    /**
     * Hide enhanced loading
     */
    hideEnhanced() {
        this.enhancedLoader.hide();
    }

    /**
     * Update enhanced loading progress
     */
    updateEnhancedProgress(percentage) {
        this.enhancedLoader.updateProgress(percentage);
    }

    /**
     * Update enhanced loading step
     */
    updateEnhancedStep(stepIndex, status = 'active') {
        this.enhancedLoader.updateStep(stepIndex, status);
    }

    /**
     * Show skeleton loading for container
     */
    showSkeleton(container, config = {}) {
        return this.enhancedLoader.showSkeleton(container, config);
    }

    /**
     * Hide skeleton loading
     */
    hideSkeleton(container) {
        this.enhancedLoader.hideSkeleton(container);
    }

    /**
     * Show button loading state
     */
    showButtonLoading(button) {
        this.enhancedLoader.showButtonLoading(button);
    }

    /**
     * Hide button loading state
     */
    hideButtonLoading(button) {
        this.enhancedLoader.hideButtonLoading(button);
    }

    /**
     * Show content loading placeholder
     */
    showContentLoading(container, message = 'Loading content...') {
        this.enhancedLoader.showContentLoading(container, message);
    }

    /**
     * Create loading sequence with steps
     */
    async createLoadingSequence(steps, onStepComplete = null) {
        return this.enhancedLoader.createLoadingSequence(steps, onStepComplete);
    }

    /**
     * Show authentication loading sequence
     */
    async showAuthLoadingSequence() {
        const authSteps = [
            { name: 'Validating credentials', duration: 1200 },
            { name: 'Establishing secure connection', duration: 1500 },
            { name: 'Loading user profile', duration: 800 },
            { name: 'Initializing workspace', duration: 1000 }
        ];

        this.showEnhanced({
            message: 'Signing you in...',
            type: 'dots',
            steps: authSteps.map(s => s.name),
            showProgress: true
        });

        return this.createLoadingSequence(authSteps, (index, step) => {
            this.updateEnhancedProgress((index + 1) / authSteps.length * 100);
        });
    }

    /**
     * Show app initialization loading sequence
     */
    async showAppInitSequence() {
        const initSteps = [
            { name: 'Loading core modules', duration: 1000 },
            { name: 'Initializing AI services', duration: 1500 },
            { name: 'Setting up data connections', duration: 1200 },
            { name: 'Preparing interface', duration: 800 }
        ];

        this.showEnhanced({
            message: 'Setting up TenderPipeline...',
            type: 'wave',
            steps: initSteps.map(s => s.name),
            showProgress: true
        });

        return this.createLoadingSequence(initSteps, (index, step) => {
            this.updateEnhancedProgress((index + 1) / initSteps.length * 100);
        });
    }

    // ===========================
    // ADVANCED LOADING STATES (STEP 5)
    // ===========================

    /**
     * Start contextual loading with intelligent selection
     */
    startContextualLoading(context, options = {}) {
        return this.advancedLoading.startContextualLoading(context, options);
    }

    /**
     * Show smart skeleton loading
     */
    showSmartSkeleton(element, options = {}) {
        const config = {
            context: 'data-fetch',
            type: 'skeleton',
            element: element,
            ...options
        };
        return this.advancedLoading.startContextualLoading('data-fetch', config);
    }

    /**
     * Show search loading with inline spinner
     */
    showSearchLoading(element, query = '') {
        return this.advancedLoading.startContextualLoading('search', {
            element: element,
            message: query ? `Searching for "${query}"...` : 'Searching...'
        });
    }

    /**
     * Show AI processing loading
     */
    showAIProcessing(element, operation = 'processing') {
        return this.advancedLoading.startContextualLoading('ai-processing', {
            element: element,
            message: `AI is ${operation}...`
        });
    }

    /**
     * Show file upload progress
     */
    showFileUpload(element, filename = '') {
        return this.advancedLoading.startContextualLoading('file-upload', {
            element: element,
            message: filename ? `Uploading ${filename}...` : 'Uploading file...'
        });
    }

    /**
     * Show save operation loading
     */
    showSaveOperation(buttonElement, action = 'Saving') {
        return this.advancedLoading.startContextualLoading('save-operation', {
            element: buttonElement,
            message: `${action}...`
        });
    }

    /**
     * Show page navigation loading
     */
    showPageTransition(page = '') {
        return this.advancedLoading.startContextualLoading('page-navigation', {
            message: page ? `Loading ${page}...` : 'Loading page...'
        });
    }

    /**
     * Show authentication modal loading
     */
    showAuthModal(message = 'Signing you in...') {
        return this.advancedLoading.startContextualLoading('authentication', {
            message: message
        });
    }

    /**
     * Update loading progress
     */
    updateAdvancedProgress(loadingId, progress, message = null) {
        this.advancedLoading.updateProgress(loadingId, progress, message);
    }

    /**
     * Stop advanced loading
     */
    stopAdvancedLoading(loadingId) {
        this.advancedLoading.stopLoading(loadingId);
    }

    /**
     * Add operation to batch loading
     */
    addToBatch(operation) {
        this.advancedLoading.addToBatch(operation);
    }

    /**
     * Setup predictive loading for element
     */
    setupPredictiveLoading(element, predictiveId, handler) {
        element.setAttribute('data-predictive-load', predictiveId);
        element.addEventListener('predictiveLoad', handler);
    }

    /**
     * Get loading analytics
     */
    getLoadingAnalytics() {
        return this.advancedLoading.getAnalytics();
    }

    /**
     * Show content loading with context awareness
     */
    showContextualContentLoading(container, context = 'data-fetch', options = {}) {
        const loadingId = this.advancedLoading.startContextualLoading(context, {
            element: container,
            ...options
        });
        return loadingId;
    }

    /**
     * Show batch operation loading
     */
    showBatchLoading(operations) {
        operations.forEach(op => this.addToBatch(op));
    }

    /**
     * Destroy advanced loading manager
     */
    destroyAdvanced() {
        if (this.advancedLoading) {
            this.advancedLoading.destroy();
        }
    }

    /**
     * Get enhanced loading statistics
     */
    getEnhancedStats() {
        return this.enhancedLoader.getLoadingStats();
    }
}
