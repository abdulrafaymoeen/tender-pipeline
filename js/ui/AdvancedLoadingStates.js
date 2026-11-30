/**
 * Advanced Loading States Manager
 * Step 5: Contextual loading indicators, smart prediction, and enhanced UX patterns
 */

export class AdvancedLoadingStates {
    constructor(options = {}) {
        this.options = {
            enableSmartPrediction: true,
            enableContextualLoading: true,
            enableBatchLoading: true,
            enableLoadingAnalytics: true,
            minLoadingTime: 200, // Minimum time to show loading (prevents flashing)
            maxLoadingTime: 30000, // Maximum time before timeout
            predictiveThreshold: 100, // Time in ms to start predictive loading
            ...options
        };

        // State management
        this.loadingContexts = new Map();
        this.loadingHistory = new Map();
        this.predictiveLoaders = new Map();
        this.batchOperations = new Map();
        this.loadingAnalytics = {
            totalOperations: 0,
            averageLoadingTime: 0,
            failureRate: 0,
            userInterruptions: 0
        };

        // Performance tracking
        this.performanceMarks = new Map();
        this.loadingTimeouts = new Map();

        this.init();
    }

    /**
     * Initialize advanced loading states
     */
    init() {
        console.log('[ADVANCED-LOADING] Initializing Advanced Loading States Manager');

        this.setupLoadingContexts();
        this.setupPredictiveLoading();
        this.setupBatchLoadingSystem();
        this.setupLoadingAnalytics();

        console.log('[ADVANCED-LOADING] Advanced Loading States Manager initialized');
    }

    /**
     * Setup contextual loading patterns
     */
    setupLoadingContexts() {
        this.contexts = {
            'data-fetch': {
                type: 'skeleton',
                message: 'Loading data...',
                expectedDuration: 1500,
                retryable: true,
                criticalAction: false
            },
            'search': {
                type: 'inline-spinner',
                message: 'Searching...',
                expectedDuration: 800,
                retryable: true,
                criticalAction: false
            },
            'authentication': {
                type: 'modal',
                message: 'Signing you in...',
                expectedDuration: 2000,
                retryable: false,
                criticalAction: true
            },
            'file-upload': {
                type: 'progress',
                message: 'Uploading file...',
                expectedDuration: 5000,
                retryable: true,
                criticalAction: true
            },
            'save-operation': {
                type: 'button-spinner',
                message: 'Saving...',
                expectedDuration: 1200,
                retryable: true,
                criticalAction: true
            },
            'page-navigation': {
                type: 'page-transition',
                message: 'Loading page...',
                expectedDuration: 1000,
                retryable: false,
                criticalAction: false
            },
            'ai-processing': {
                type: 'animated-dots',
                message: 'AI is analyzing...',
                expectedDuration: 3000,
                retryable: true,
                criticalAction: false
            }
        };
    }

    /**
     * Start contextual loading with intelligent selection
     */
    startContextualLoading(context, options = {}) {
        const contextConfig = this.contexts[context] || this.contexts['data-fetch'];
        const loadingId = this.generateLoadingId(context);

        const config = {
            id: loadingId,
            context,
            type: contextConfig.type,
            message: options.message || contextConfig.message,
            expectedDuration: options.duration || contextConfig.expectedDuration,
            criticalAction: contextConfig.criticalAction,
            retryable: contextConfig.retryable,
            element: options.element || null,
            onTimeout: options.onTimeout || null,
            onCancel: options.onCancel || null,
            startTime: performance.now(),
            ...options
        };

        // Start performance tracking
        this.trackLoadingStart(loadingId, config);

        // Show appropriate loading indicator
        this.showContextualLoader(config);

        // Setup timeout if specified
        if (config.expectedDuration && config.onTimeout) {
            this.setupLoadingTimeout(loadingId, config);
        }

        // Store loading context
        this.loadingContexts.set(loadingId, config);

        return loadingId;
    }

    /**
     * Show contextual loader based on type
     */
    showContextualLoader(config) {
        const { type, element, message, id } = config;

        switch (type) {
            case 'skeleton':
                this.showSkeletonLoader(element, config);
                break;
            case 'inline-spinner':
                this.showInlineSpinner(element, message, id);
                break;
            case 'modal':
                this.showModalLoader(config);
                break;
            case 'progress':
                this.showProgressLoader(element, config);
                break;
            case 'button-spinner':
                this.showButtonSpinner(element, message, id);
                break;
            case 'page-transition':
                this.showPageTransition(config);
                break;
            case 'animated-dots':
                this.showAnimatedDots(element, message, id);
                break;
            default:
                this.showDefaultLoader(element, message, id);
        }
    }

    /**
     * Show skeleton loader with content-aware structure
     */
    showSkeletonLoader(element, config) {
        if (!element) return;

        // Analyze element content to generate appropriate skeleton
        const skeletonStructure = this.analyzeElementStructure(element);
        const skeleton = this.generateSmartSkeleton(skeletonStructure);

        // Store original content
        element.setAttribute('data-original-content', element.innerHTML);
        element.setAttribute('data-loading-id', config.id);

        // Apply skeleton
        element.innerHTML = skeleton;
        element.classList.add('skeleton-loading', 'advanced-skeleton');

        // Add shimmer effect
        this.addShimmerEffect(element);
    }

    /**
     * Analyze element structure for smart skeleton generation
     */
    analyzeElementStructure(element) {
        const structure = {
            type: 'generic',
            components: [],
            layout: 'vertical'
        };

        // Detect common patterns
        if (element.querySelector('table')) {
            structure.type = 'table';
            structure.rows = element.querySelectorAll('tr').length || 5;
            structure.columns = element.querySelectorAll('th, td').length || 4;
        } else if (element.classList.contains('card') || element.querySelector('.card')) {
            structure.type = 'card';
            structure.components = ['title', 'content', 'actions'];
        } else if (element.querySelector('ul, ol')) {
            structure.type = 'list';
            structure.items = element.querySelectorAll('li').length || 3;
        } else if (element.querySelector('img')) {
            structure.type = 'media';
            structure.components = ['image', 'caption'];
        } else {
            // Analyze text content
            const textElements = element.querySelectorAll('p, h1, h2, h3, h4, h5, h6, span, div');
            structure.type = 'text';
            structure.lines = Math.min(textElements.length || 3, 6);
        }

        return structure;
    }

    /**
     * Generate smart skeleton based on structure analysis
     */
    generateSmartSkeleton(structure) {
        switch (structure.type) {
            case 'table':
                return this.generateTableSkeleton(structure.rows, structure.columns);
            case 'card':
                return this.generateCardSkeleton(structure.components);
            case 'list':
                return this.generateListSkeleton(structure.items);
            case 'media':
                return this.generateMediaSkeleton();
            case 'text':
            default:
                return this.generateTextSkeleton(structure.lines);
        }
    }

    /**
     * Generate table skeleton
     */
    generateTableSkeleton(rows, columns) {
        let html = '<div class="skeleton-table">';

        // Header
        html += '<div class="skeleton-table-header">';
        for (let c = 0; c < columns; c++) {
            html += '<div class="skeleton skeleton-table-cell skeleton-header"></div>';
        }
        html += '</div>';

        // Rows
        for (let r = 0; r < rows; r++) {
            html += '<div class="skeleton-table-row">';
            for (let c = 0; c < columns; c++) {
                const width = this.getRandomSkeletonWidth();
                html += `<div class="skeleton skeleton-table-cell" style="width: ${width}%"></div>`;
            }
            html += '</div>';
        }

        html += '</div>';
        return html;
    }

    /**
     * Generate card skeleton
     */
    generateCardSkeleton(components) {
        let html = '<div class="skeleton-card">';

        components.forEach(component => {
            switch (component) {
                case 'title':
                    html += '<div class="skeleton skeleton-title"></div>';
                    break;
                case 'content':
                    html += '<div class="skeleton-content">';
                    html += '<div class="skeleton skeleton-text" style="width: 100%"></div>';
                    html += '<div class="skeleton skeleton-text" style="width: 85%"></div>';
                    html += '<div class="skeleton skeleton-text" style="width: 60%"></div>';
                    html += '</div>';
                    break;
                case 'actions':
                    html += '<div class="skeleton-actions">';
                    html += '<div class="skeleton skeleton-button"></div>';
                    html += '<div class="skeleton skeleton-button"></div>';
                    html += '</div>';
                    break;
            }
        });

        html += '</div>';
        return html;
    }

    /**
     * Generate list skeleton
     */
    generateListSkeleton(items) {
        let html = '<div class="skeleton-list">';

        for (let i = 0; i < items; i++) {
            const width = this.getRandomSkeletonWidth();
            html += `<div class="skeleton-list-item">
                <div class="skeleton skeleton-avatar"></div>
                <div class="skeleton-list-content">
                    <div class="skeleton skeleton-text" style="width: ${width}%"></div>
                    <div class="skeleton skeleton-text-small" style="width: ${width - 20}%"></div>
                </div>
            </div>`;
        }

        html += '</div>';
        return html;
    }

    /**
     * Generate media skeleton
     */
    generateMediaSkeleton() {
        return `
            <div class="skeleton-media">
                <div class="skeleton skeleton-image"></div>
                <div class="skeleton skeleton-text" style="width: 80%"></div>
                <div class="skeleton skeleton-text" style="width: 60%"></div>
            </div>
        `;
    }

    /**
     * Generate text skeleton
     */
    generateTextSkeleton(lines) {
        let html = '<div class="skeleton-text-block">';

        for (let i = 0; i < lines; i++) {
            const width = this.getRandomSkeletonWidth();
            html += `<div class="skeleton skeleton-text" style="width: ${width}%"></div>`;
        }

        html += '</div>';
        return html;
    }

    /**
     * Get random width for skeleton elements
     */
    getRandomSkeletonWidth() {
        return Math.floor(Math.random() * 30) + 60; // 60-90%
    }

    /**
     * Add shimmer effect to skeleton
     */
    addShimmerEffect(element) {
        element.classList.add('shimmer-effect');

        // Add shimmer animation
        const shimmer = document.createElement('div');
        shimmer.className = 'skeleton-shimmer';
        element.appendChild(shimmer);
    }

    /**
     * Show inline spinner
     */
    showInlineSpinner(element, message, id) {
        if (!element) return;

        const spinner = document.createElement('div');
        spinner.className = 'inline-loading-container';
        spinner.setAttribute('data-loading-id', id);
        spinner.innerHTML = `
            <div class="inline-spinner-wrapper">
                <div class="inline-spinner"></div>
                <span class="inline-loading-text">${message}</span>
            </div>
        `;

        element.appendChild(spinner);
    }

    /**
     * Show modal loader
     */
    showModalLoader(config) {
        const modal = document.createElement('div');
        modal.className = 'advanced-loading-modal';
        modal.setAttribute('data-loading-id', config.id);
        modal.innerHTML = `
            <div class="modal-backdrop"></div>
            <div class="modal-content">
                <div class="modal-loading-icon">
                    <div class="modal-spinner"></div>
                </div>
                <h3 class="modal-loading-title">${config.message}</h3>
                <div class="modal-loading-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 0%"></div>
                    </div>
                    <div class="progress-text">Starting...</div>
                </div>
                ${config.retryable ? '<button class="modal-cancel-btn" type="button">Cancel</button>' : ''}
            </div>
        `;

        document.body.appendChild(modal);

        // Add cancel functionality
        if (config.retryable && config.onCancel) {
            const cancelBtn = modal.querySelector('.modal-cancel-btn');
            cancelBtn.addEventListener('click', () => {
                config.onCancel(config.id);
                this.stopLoading(config.id);
            });
        }

        // Animate progress
        this.animateModalProgress(modal, config);
    }

    /**
     * Animate modal progress
     */
    animateModalProgress(modal, config) {
        const progressFill = modal.querySelector('.progress-fill');
        const progressText = modal.querySelector('.progress-text');

        let progress = 0;
        const interval = 100;
        const increment = 100 / (config.expectedDuration / interval);

        const timer = setInterval(() => {
            progress += increment;
            progress = Math.min(progress, 95); // Don't reach 100% automatically

            progressFill.style.width = `${progress}%`;
            progressText.textContent = this.getProgressMessage(progress, config.context);

            if (progress >= 95) {
                clearInterval(timer);
            }
        }, interval);

        // Store timer for cleanup
        this.loadingTimeouts.set(config.id, timer);
    }

    /**
     * Get contextual progress message
     */
    getProgressMessage(progress, context) {
        const messages = {
            'authentication': [
                'Verifying credentials...',
                'Establishing secure connection...',
                'Loading your profile...',
                'Almost ready...'
            ],
            'file-upload': [
                'Preparing upload...',
                'Uploading file...',
                'Processing...',
                'Finalizing...'
            ],
            'ai-processing': [
                'Analyzing data...',
                'Running AI algorithms...',
                'Generating insights...',
                'Preparing results...'
            ],
            'data-fetch': [
                'Connecting to server...',
                'Fetching data...',
                'Processing results...',
                'Almost done...'
            ]
        };

        const contextMessages = messages[context] || messages['data-fetch'];
        const index = Math.floor((progress / 100) * contextMessages.length);
        return contextMessages[Math.min(index, contextMessages.length - 1)];
    }

    /**
     * Show progress loader
     */
    showProgressLoader(element, config) {
        if (!element) return;

        const progressContainer = document.createElement('div');
        progressContainer.className = 'progress-loading-container';
        progressContainer.setAttribute('data-loading-id', config.id);
        progressContainer.innerHTML = `
            <div class="progress-loading-header">
                <span class="progress-loading-title">${config.message}</span>
                <span class="progress-percentage">0%</span>
            </div>
            <div class="progress-bar-container">
                <div class="progress-bar">
                    <div class="progress-fill"></div>
                </div>
            </div>
            <div class="progress-details">
                <span class="progress-status">Starting...</span>
                <span class="progress-time">--:--</span>
            </div>
        `;

        element.appendChild(progressContainer);
    }

    /**
     * Show button spinner
     */
    showButtonSpinner(element, message, id) {
        if (!element || element.tagName !== 'BUTTON') return;

        // Store original content
        element.setAttribute('data-original-content', element.innerHTML);
        element.setAttribute('data-loading-id', id);
        element.disabled = true;
        element.classList.add('btn-loading');

        element.innerHTML = `
            <div class="btn-loading-content">
                <div class="btn-spinner"></div>
                <span>${message}</span>
            </div>
        `;
    }

    /**
     * Show page transition loader
     */
    showPageTransition(config) {
        const transition = document.createElement('div');
        transition.className = 'page-transition-loader';
        transition.setAttribute('data-loading-id', config.id);
        transition.innerHTML = `
            <div class="transition-background"></div>
            <div class="transition-content">
                <div class="transition-icon"></div>
                <div class="transition-message">${config.message}</div>
            </div>
        `;

        document.body.appendChild(transition);

        // Animate transition
        setTimeout(() => {
            transition.classList.add('active');
        }, 10);
    }

    /**
     * Show animated dots loader
     */
    showAnimatedDots(element, message, id) {
        if (!element) return;

        const dotsContainer = document.createElement('div');
        dotsContainer.className = 'animated-dots-container';
        dotsContainer.setAttribute('data-loading-id', id);
        dotsContainer.innerHTML = `
            <div class="dots-message">${message}</div>
            <div class="animated-dots">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        `;

        element.appendChild(dotsContainer);
    }

    /**
     * Show default loader
     */
    showDefaultLoader(element, message, id) {
        if (!element) return;

        const loader = document.createElement('div');
        loader.className = 'default-loading-container';
        loader.setAttribute('data-loading-id', id);
        loader.innerHTML = `
            <div class="default-spinner"></div>
            <div class="default-loading-message">${message}</div>
        `;

        element.appendChild(loader);
    }

    /**
     * Setup predictive loading
     */
    setupPredictiveLoading() {
        if (!this.options.enableSmartPrediction) return;

        // Track user interactions for prediction
        this.setupInteractionTracking();
    }

    /**
     * Setup interaction tracking for predictive loading
     */
    setupInteractionTracking() {
        // Track hover events for predictive loading
        document.addEventListener('mouseenter', (e) => {
            const target = e.target instanceof Element && e.target.closest('[data-predictive-load]');
            if (target) {
                this.startPredictiveLoading(target);
            }
        }, true);

        // Track focus events
        document.addEventListener('focusin', (e) => {
            const target = e.target instanceof Element && e.target.closest('[data-predictive-load]');
            if (target) {
                this.startPredictiveLoading(target);
            }
        });
    }

    /**
     * Start predictive loading
     */
    startPredictiveLoading(element) {
        const predictiveId = element.dataset.predictiveLoad;
        if (this.predictiveLoaders.has(predictiveId)) return;

        // Start loading prediction after threshold
        const timeout = setTimeout(() => {
            this.executePredictiveLoad(element, predictiveId);
        }, this.options.predictiveThreshold);

        this.predictiveLoaders.set(predictiveId, {
            element,
            timeout,
            startTime: performance.now()
        });

        // Cancel prediction if user moves away
        const cancelPrediction = () => {
            clearTimeout(timeout);
            this.predictiveLoaders.delete(predictiveId);
            element.removeEventListener('mouseleave', cancelPrediction);
            element.removeEventListener('blur', cancelPrediction);
        };

        element.addEventListener('mouseleave', cancelPrediction, { once: true });
        element.addEventListener('blur', cancelPrediction, { once: true });
    }

    /**
     * Execute predictive loading
     */
    executePredictiveLoad(element, predictiveId) {
        console.log(`[PREDICTIVE-LOADING] Starting predictive load: ${predictiveId}`);

        // Trigger custom event for predictive loading
        element.dispatchEvent(new CustomEvent('predictiveLoad', {
            detail: { predictiveId, element },
            bubbles: true
        }));
    }

    /**
     * Setup batch loading system
     */
    setupBatchLoadingSystem() {
        if (!this.options.enableBatchLoading) return;

        this.batchQueue = [];
        this.batchTimer = null;
    }

    /**
     * Add operation to batch
     */
    addToBatch(operation) {
        this.batchQueue.push(operation);

        // Process batch after delay
        if (this.batchTimer) {
            clearTimeout(this.batchTimer);
        }

        this.batchTimer = setTimeout(() => {
            this.processBatch();
        }, 100); // Batch operations within 100ms
    }

    /**
     * Process batch operations
     */
    processBatch() {
        if (this.batchQueue.length === 0) return;

        const batchId = this.generateLoadingId('batch');
        const operations = [...this.batchQueue];
        this.batchQueue = [];

        console.log(`[BATCH-LOADING] Processing batch of ${operations.length} operations`);

        // Start batch loading indicator
        const batchConfig = {
            id: batchId,
            context: 'batch',
            type: 'modal',
            message: `Processing ${operations.length} operations...`,
            operations: operations
        };

        this.showBatchLoader(batchConfig);
        this.batchOperations.set(batchId, batchConfig);
    }

    /**
     * Show batch loader
     */
    showBatchLoader(config) {
        const modal = document.createElement('div');
        modal.className = 'batch-loading-modal';
        modal.setAttribute('data-loading-id', config.id);
        modal.innerHTML = `
            <div class="modal-backdrop"></div>
            <div class="modal-content">
                <div class="batch-loading-header">
                    <h3>${config.message}</h3>
                    <div class="batch-progress">0 / ${config.operations.length}</div>
                </div>
                <div class="batch-operations-list">
                    ${config.operations.map((op, index) => `
                        <div class="batch-operation" data-index="${index}">
                            <div class="operation-icon pending"></div>
                            <span class="operation-name">${op.name || `Operation ${index + 1}`}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="batch-overall-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: 0%"></div>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    /**
     * Update batch progress
     */
    updateBatchProgress(batchId, completedIndex) {
        const modal = document.querySelector(`[data-loading-id="${batchId}"]`);
        if (!modal) return;

        const operations = modal.querySelectorAll('.batch-operation');
        const progressFill = modal.querySelector('.progress-fill');
        const progressText = modal.querySelector('.batch-progress');

        // Update completed operation
        if (operations[completedIndex]) {
            const operation = operations[completedIndex];
            operation.querySelector('.operation-icon').className = 'operation-icon completed';
        }

        // Update overall progress
        const progress = ((completedIndex + 1) / operations.length) * 100;
        progressFill.style.width = `${progress}%`;
        progressText.textContent = `${completedIndex + 1} / ${operations.length}`;

        // Complete batch if all done
        if (completedIndex + 1 >= operations.length) {
            setTimeout(() => {
                this.stopLoading(batchId);
            }, 500);
        }
    }

    /**
     * Setup loading analytics
     */
    setupLoadingAnalytics() {
        if (!this.options.enableLoadingAnalytics) return;

        // Track performance marks
        this.performanceMarks.set('session-start', performance.now());
    }

    /**
     * Track loading start
     */
    trackLoadingStart(loadingId, config) {
        this.performanceMarks.set(`${loadingId}-start`, performance.now());
        this.loadingAnalytics.totalOperations++;
    }

    /**
     * Track loading completion
     */
    trackLoadingComplete(loadingId, success = true) {
        const startTime = this.performanceMarks.get(`${loadingId}-start`);
        if (startTime) {
            const duration = performance.now() - startTime;
            this.updateLoadingAnalytics(duration, success);
            this.performanceMarks.delete(`${loadingId}-start`);
        }
    }

    /**
     * Update loading analytics
     */
    updateLoadingAnalytics(duration, success) {
        const { totalOperations, averageLoadingTime, failureRate } = this.loadingAnalytics;

        // Update average loading time
        this.loadingAnalytics.averageLoadingTime =
            (averageLoadingTime * (totalOperations - 1) + duration) / totalOperations;

        // Update failure rate
        if (!success) {
            this.loadingAnalytics.failureRate =
                (failureRate * (totalOperations - 1) + 1) / totalOperations;
        } else {
            this.loadingAnalytics.failureRate =
                (failureRate * (totalOperations - 1)) / totalOperations;
        }
    }

    /**
     * Setup loading timeout
     */
    setupLoadingTimeout(loadingId, config) {
        const timeout = setTimeout(() => {
            console.warn(`[ADVANCED-LOADING] Loading timeout for ${loadingId}`);

            if (config.onTimeout) {
                config.onTimeout(loadingId);
            } else {
                this.handleLoadingTimeout(loadingId);
            }
        }, config.expectedDuration * 3); // 3x expected duration

        this.loadingTimeouts.set(loadingId, timeout);
    }

    /**
     * Handle loading timeout
     */
    handleLoadingTimeout(loadingId) {
        const config = this.loadingContexts.get(loadingId);
        if (!config) return;

        // Show timeout message
        this.showTimeoutMessage(config);

        // Track failure
        this.trackLoadingComplete(loadingId, false);
    }

    /**
     * Show timeout message
     */
    showTimeoutMessage(config) {
        if (config.type === 'modal') {
            const modal = document.querySelector(`[data-loading-id="${config.id}"]`);
            if (modal) {
                const content = modal.querySelector('.modal-content');
                content.innerHTML = `
                    <div class="timeout-message">
                        <div class="timeout-icon">⚠️</div>
                        <h3>Operation is taking longer than expected</h3>
                        <p>This might take a few more moments. You can wait or try again.</p>
                        <div class="timeout-actions">
                            <button class="btn btn-secondary" onclick="this.closest('.advanced-loading-modal').remove()">
                                Cancel
                            </button>
                            <button class="btn btn-primary" onclick="location.reload()">
                                Retry
                            </button>
                        </div>
                    </div>
                `;
            }
        }
    }

    /**
     * Update loading progress
     */
    updateProgress(loadingId, progress, message = null) {
        const config = this.loadingContexts.get(loadingId);
        if (!config) return;

        switch (config.type) {
            case 'modal':
                this.updateModalProgress(loadingId, progress, message);
                break;
            case 'progress':
                this.updateProgressLoader(loadingId, progress, message);
                break;
        }
    }

    /**
     * Update modal progress
     */
    updateModalProgress(loadingId, progress, message) {
        const modal = document.querySelector(`[data-loading-id="${loadingId}"]`);
        if (!modal) return;

        const progressFill = modal.querySelector('.progress-fill');
        const progressText = modal.querySelector('.progress-text');

        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }

        if (progressText && message) {
            progressText.textContent = message;
        }
    }

    /**
     * Update progress loader
     */
    updateProgressLoader(loadingId, progress, message) {
        const container = document.querySelector(`[data-loading-id="${loadingId}"]`);
        if (!container) return;

        const progressFill = container.querySelector('.progress-fill');
        const progressPercentage = container.querySelector('.progress-percentage');
        const progressStatus = container.querySelector('.progress-status');

        if (progressFill) {
            progressFill.style.width = `${progress}%`;
        }

        if (progressPercentage) {
            progressPercentage.textContent = `${Math.round(progress)}%`;
        }

        if (progressStatus && message) {
            progressStatus.textContent = message;
        }
    }

    /**
     * Stop loading
     */
    stopLoading(loadingId) {
        const config = this.loadingContexts.get(loadingId);
        if (!config) return;

        // Track completion
        this.trackLoadingComplete(loadingId, true);

        // Clear timeout
        const timeout = this.loadingTimeouts.get(loadingId);
        if (timeout) {
            clearTimeout(timeout);
            this.loadingTimeouts.delete(loadingId);
        }

        // Hide loader based on type
        this.hideContextualLoader(config);

        // Cleanup
        this.loadingContexts.delete(loadingId);
    }

    /**
     * Hide contextual loader
     */
    hideContextualLoader(config) {
        const { type, element, id } = config;

        switch (type) {
            case 'skeleton':
                this.hideSkeletonLoader(element, id);
                break;
            case 'inline-spinner':
                this.hideInlineSpinner(id);
                break;
            case 'modal':
                this.hideModalLoader(id);
                break;
            case 'progress':
                this.hideProgressLoader(id);
                break;
            case 'button-spinner':
                this.hideButtonSpinner(element, id);
                break;
            case 'page-transition':
                this.hidePageTransition(id);
                break;
            case 'animated-dots':
                this.hideAnimatedDots(id);
                break;
            default:
                this.hideDefaultLoader(id);
        }
    }

    /**
     * Hide skeleton loader
     */
    hideSkeletonLoader(element, id) {
        if (!element) return;

        const originalContent = element.getAttribute('data-original-content');
        if (originalContent) {
            element.innerHTML = originalContent;
            element.removeAttribute('data-original-content');
        }

        element.classList.remove('skeleton-loading', 'advanced-skeleton', 'shimmer-effect');
        element.removeAttribute('data-loading-id');
    }

    /**
     * Hide inline spinner
     */
    hideInlineSpinner(id) {
        const spinner = document.querySelector(`[data-loading-id="${id}"]`);
        if (spinner) {
            spinner.remove();
        }
    }

    /**
     * Hide modal loader
     */
    hideModalLoader(id) {
        const modal = document.querySelector(`[data-loading-id="${id}"]`);
        if (modal) {
            modal.classList.add('closing');
            setTimeout(() => modal.remove(), 300);
        }
    }

    /**
     * Hide progress loader
     */
    hideProgressLoader(id) {
        const container = document.querySelector(`[data-loading-id="${id}"]`);
        if (container) {
            container.remove();
        }
    }

    /**
     * Hide button spinner
     */
    hideButtonSpinner(element, id) {
        if (!element) return;

        const originalContent = element.getAttribute('data-original-content');
        if (originalContent) {
            element.innerHTML = originalContent;
            element.removeAttribute('data-original-content');
        }

        element.disabled = false;
        element.classList.remove('btn-loading');
        element.removeAttribute('data-loading-id');
    }

    /**
     * Hide page transition
     */
    hidePageTransition(id) {
        const transition = document.querySelector(`[data-loading-id="${id}"]`);
        if (transition) {
            transition.classList.add('closing');
            setTimeout(() => transition.remove(), 500);
        }
    }

    /**
     * Hide animated dots
     */
    hideAnimatedDots(id) {
        const container = document.querySelector(`[data-loading-id="${id}"]`);
        if (container) {
            container.remove();
        }
    }

    /**
     * Hide default loader
     */
    hideDefaultLoader(id) {
        const loader = document.querySelector(`[data-loading-id="${id}"]`);
        if (loader) {
            loader.remove();
        }
    }

    /**
     * Generate unique loading ID
     */
    generateLoadingId(context) {
        return `loading-${context}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    /**
     * Get loading analytics
     */
    getAnalytics() {
        return {
            ...this.loadingAnalytics,
            activeLoadings: this.loadingContexts.size,
            predictiveLoaders: this.predictiveLoaders.size,
            batchOperations: this.batchOperations.size
        };
    }

    /**
     * Cleanup and destroy
     */
    destroy() {
        // Clear all active loadings
        for (const [loadingId] of this.loadingContexts) {
            this.stopLoading(loadingId);
        }

        // Clear timeouts
        for (const [, timeout] of this.loadingTimeouts) {
            clearTimeout(timeout);
        }

        // Clear predictive loaders
        for (const [, predictor] of this.predictiveLoaders) {
            clearTimeout(predictor.timeout);
        }

        // Clear batch timer
        if (this.batchTimer) {
            clearTimeout(this.batchTimer);
        }

        console.log('[ADVANCED-LOADING] Advanced Loading States Manager destroyed');
    }
}

// Export for use in other modules
export default AdvancedLoadingStates;
