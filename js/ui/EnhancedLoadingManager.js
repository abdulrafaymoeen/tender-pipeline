/**
 * Enhanced Loading Manager
 * Comprehensive loading states with skeleton loading, progressive indicators, and animations
 */

export class EnhancedLoadingManager {
    constructor(options = {}) {
        this.container = options.container || document.body;
        this.defaultDuration = options.defaultDuration || 3000;
        this.enableSkeletons = options.enableSkeletons !== false;
        this.enableProgressiveLoading = options.enableProgressiveLoading !== false;

        this.activeLoaders = new Map();
        this.loadingQueue = [];
        this.globalLoadingState = false;

        this.init();
    }

    /**
     * Initialize the enhanced loading manager
     */
    init() {
        console.log('[LOADING] Initializing Enhanced Loading Manager...');

        // Create loading templates
        this.createLoadingTemplates();

        // Setup intersection observer for progressive loading
        if (this.enableProgressiveLoading) {
            this.setupProgressiveLoading();
        }

        console.log('[SUCCESS] Enhanced Loading Manager initialized');
    }

    /**
     * Create loading templates and styles
     */
    createLoadingTemplates() {
        // Create loading stylesheet if it doesn't exist
        if (!document.getElementById('enhanced-loading-styles')) {
            const style = document.createElement('style');
            style.id = 'enhanced-loading-styles';
            style.textContent = this.getLoadingStyles();
            document.head.appendChild(style);
        }
    }

    /**
     * Get CSS styles for loading components
     */
    getLoadingStyles() {
        return `
            /* Enhanced Loading Animations */
            @keyframes shimmer {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(100%); }
            }
            
            @keyframes pulse {
                0%, 100% { opacity: 1; }
                50% { opacity: 0.4; }
            }
            
            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
            
            @keyframes bounce {
                0%, 20%, 53%, 80%, 100% { transform: translateY(0); }
                40%, 43% { transform: translateY(-8px); }
                70% { transform: translateY(-4px); }
                90% { transform: translateY(-2px); }
            }
            
            @keyframes wave {
                0%, 60%, 100% { transform: initial; }
                30% { transform: translateY(-8px); }
            }
            
            @keyframes fadeIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            @keyframes progressFill {
                from { width: 0%; }
                to { width: 100%; }
            }
            
            /* Skeleton Loading */
            .skeleton {
                background: linear-gradient(90deg, 
                    var(--gray-200) 25%, 
                    var(--gray-100) 50%, 
                    var(--gray-200) 75%);
                background-size: 200% 100%;
                animation: shimmer 1.5s infinite;
                border-radius: var(--radius-md);
                position: relative;
                overflow: hidden;
            }
            
            .skeleton::after {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(90deg, 
                    transparent, 
                    rgba(255, 255, 255, 0.4), 
                    transparent);
                transform: translateX(-100%);
                animation: shimmer 2s infinite;
            }
            
            /* Skeleton Variants */
            .skeleton-text {
                height: 1rem;
                margin-bottom: 0.5rem;
            }
            
            .skeleton-text.large {
                height: 1.5rem;
            }
            
            .skeleton-text.small {
                height: 0.75rem;
            }
            
            .skeleton-avatar {
                width: 3rem;
                height: 3rem;
                border-radius: 50%;
            }
            
            .skeleton-button {
                height: 2.5rem;
                width: 6rem;
                border-radius: var(--radius-md);
            }
            
            .skeleton-card {
                height: 12rem;
                border-radius: var(--radius-lg);
            }
            
            .skeleton-table-row {
                height: 3rem;
                margin-bottom: 0.25rem;
            }
            
            /* Progressive Loading */
            .progressive-loader {
                position: relative;
                overflow: hidden;
                border-radius: var(--radius-md);
            }
            
            .progressive-loader.loading {
                background: var(--gray-100);
            }
            
            .progressive-loader.loading::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(90deg, 
                    transparent, 
                    var(--primary-100), 
                    transparent);
                animation: shimmer 2s infinite;
            }
            
            /* Enhanced Loading Overlay */
            .enhanced-loading-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(255, 255, 255, 0.95);
                backdrop-filter: blur(8px);
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                animation: fadeIn 0.3s ease-out;
            }
            
            .enhanced-loading-content {
                text-align: center;
                padding: var(--space-8);
                background: var(--bg-primary);
                border-radius: var(--radius-xl);
                box-shadow: var(--shadow-xl);
                max-width: 400px;
                width: 90%;
                animation: fadeIn 0.5s ease-out;
            }
            
            /* Loading Spinner Variants */
            .spinner-modern {
                width: 3rem;
                height: 3rem;
                border: 3px solid var(--gray-200);
                border-top: 3px solid var(--primary-500);
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin: 0 auto var(--space-4) auto;
            }
            
            .spinner-dots {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 0.5rem;
                margin: 0 auto var(--space-4) auto;
            }
            
            .spinner-dots .dot {
                width: 0.75rem;
                height: 0.75rem;
                background: var(--primary-500);
                border-radius: 50%;
                animation: bounce 1.4s infinite ease-in-out;
            }
            
            .spinner-dots .dot:nth-child(1) { animation-delay: -0.32s; }
            .spinner-dots .dot:nth-child(2) { animation-delay: -0.16s; }
            .spinner-dots .dot:nth-child(3) { animation-delay: 0s; }
            
            .spinner-wave {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 0.25rem;
                margin: 0 auto var(--space-4) auto;
                height: 2rem;
            }
            
            .spinner-wave .bar {
                width: 0.25rem;
                height: 1rem;
                background: var(--primary-500);
                border-radius: 0.125rem;
                animation: wave 1.2s infinite ease-in-out;
            }
            
            .spinner-wave .bar:nth-child(1) { animation-delay: 0s; }
            .spinner-wave .bar:nth-child(2) { animation-delay: 0.1s; }
            .spinner-wave .bar:nth-child(3) { animation-delay: 0.2s; }
            .spinner-wave .bar:nth-child(4) { animation-delay: 0.3s; }
            .spinner-wave .bar:nth-child(5) { animation-delay: 0.4s; }
            
            /* Progress Bar */
            .enhanced-progress {
                width: 100%;
                height: 0.5rem;
                background: var(--gray-200);
                border-radius: var(--radius-full);
                overflow: hidden;
                margin: var(--space-4) 0;
            }
            
            .enhanced-progress-bar {
                height: 100%;
                background: linear-gradient(90deg, 
                    var(--primary-400), 
                    var(--primary-600), 
                    var(--primary-400));
                background-size: 200% 100%;
                border-radius: var(--radius-full);
                transition: width 0.3s ease;
                animation: shimmer 2s infinite;
            }
            
            /* Loading Steps */
            .loading-steps {
                display: flex;
                flex-direction: column;
                gap: var(--space-3);
                margin-top: var(--space-6);
            }
            
            .loading-step {
                display: flex;
                align-items: center;
                gap: var(--space-3);
                padding: var(--space-3);
                border-radius: var(--radius-md);
                transition: all var(--transition-fast);
            }
            
            .loading-step.active {
                background: var(--primary-50);
                border: 1px solid var(--primary-200);
            }
            
            .loading-step.completed {
                background: var(--success-50);
                border: 1px solid var(--success-200);
            }
            
            .loading-step-icon {
                width: 1.5rem;
                height: 1.5rem;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 0.75rem;
                font-weight: 600;
                flex-shrink: 0;
            }
            
            .loading-step.pending .loading-step-icon {
                background: var(--gray-200);
                color: var(--gray-500);
            }
            
            .loading-step.active .loading-step-icon {
                background: var(--primary-500);
                color: white;
                animation: pulse 2s infinite;
            }
            
            .loading-step.completed .loading-step-icon {
                background: var(--success-500);
                color: white;
            }
            
            .loading-step-text {
                font-size: var(--text-sm);
                font-weight: 500;
                color: var(--text-primary);
            }
            
            .loading-step.pending .loading-step-text {
                color: var(--text-secondary);
            }
            
            /* Inline Loading */
            .inline-loader {
                display: inline-flex;
                align-items: center;
                gap: var(--space-2);
                font-size: var(--text-sm);
                color: var(--text-secondary);
            }
            
            .inline-spinner {
                width: 1rem;
                height: 1rem;
                border: 2px solid var(--gray-300);
                border-top: 2px solid var(--primary-500);
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }
            
            /* Button Loading States */
            .btn-loading {
                position: relative;
                color: transparent !important;
                pointer-events: none;
            }
            
            .btn-loading::after {
                content: '';
                position: absolute;
                top: 50%;
                left: 50%;
                width: 1rem;
                height: 1rem;
                margin: -0.5rem 0 0 -0.5rem;
                border: 2px solid currentColor;
                border-top: 2px solid transparent;
                border-radius: 50%;
                animation: spin 1s linear infinite;
                color: white;
            }
            
            /* Content Loading */
            .content-loading {
                min-height: 200px;
                display: flex;
                align-items: center;
                justify-content: center;
                flex-direction: column;
                gap: var(--space-4);
                color: var(--text-secondary);
            }
            
            /* Progressive Image Loading */
            .progressive-image {
                position: relative;
                overflow: hidden;
                background: var(--gray-100);
            }
            
            .progressive-image.loading::before {
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(90deg, 
                    var(--gray-200), 
                    var(--gray-100), 
                    var(--gray-200));
                background-size: 200% 100%;
                animation: shimmer 1.5s infinite;
            }
            
            .progressive-image img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                transition: opacity 0.3s ease;
            }
            
            .progressive-image.loading img {
                opacity: 0;
            }
            
            /* Responsive Design */
            @media (max-width: 768px) {
                .enhanced-loading-content {
                    padding: var(--space-6);
                }
                
                .loading-steps {
                    gap: var(--space-2);
                }
                
                .loading-step {
                    padding: var(--space-2);
                }
                
                .spinner-modern {
                    width: 2rem;
                    height: 2rem;
                }
            }
        `;
    }

    /**
     * Show enhanced loading overlay
     */
    show(config = {}) {
        const {
            message = 'Loading...',
            type = 'spinner', // 'spinner', 'dots', 'wave', 'progress'
            steps = null,
            showProgress = false,
            duration = this.defaultDuration
        } = config;

        // Remove existing overlay
        this.hide();

        const overlay = document.createElement('div');
        overlay.className = 'enhanced-loading-overlay';
        overlay.id = 'enhanced-loading-overlay';

        const content = document.createElement('div');
        content.className = 'enhanced-loading-content';

        // Add spinner based on type
        const spinner = this.createSpinner(type);
        content.appendChild(spinner);

        // Add message
        const messageEl = document.createElement('p');
        messageEl.textContent = message;
        messageEl.style.cssText = `
            font-size: var(--text-lg);
            font-weight: 600;
            color: var(--text-primary);
            margin: 0 0 var(--space-4) 0;
        `;
        content.appendChild(messageEl);

        // Add progress bar if requested
        if (showProgress) {
            const progressContainer = this.createProgressBar();
            content.appendChild(progressContainer);
        }

        // Add steps if provided
        if (steps && Array.isArray(steps)) {
            const stepsContainer = this.createStepsIndicator(steps);
            content.appendChild(stepsContainer);
        }

        overlay.appendChild(content);
        this.container.appendChild(overlay);

        // Store reference
        this.activeLoaders.set('global', {
            element: overlay,
            startTime: Date.now(),
            duration: duration
        });

        this.globalLoadingState = true;

        // Auto-hide after duration (if specified)
        if (duration > 0) {
            setTimeout(() => {
                this.hide();
            }, duration);
        }

        return overlay;
    }

    /**
     * Hide loading overlay
     */
    hide() {
        const overlay = document.getElementById('enhanced-loading-overlay');
        if (overlay) {
            overlay.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                if (overlay.parentNode) {
                    overlay.parentNode.removeChild(overlay);
                }
            }, 300);
        }

        this.activeLoaders.delete('global');
        this.globalLoadingState = false;
    }

    /**
     * Create spinner element
     */
    createSpinner(type) {
        const spinner = document.createElement('div');

        switch (type) {
            case 'dots':
                spinner.className = 'spinner-dots';
                for (let i = 0; i < 3; i++) {
                    const dot = document.createElement('div');
                    dot.className = 'dot';
                    spinner.appendChild(dot);
                }
                break;

            case 'wave':
                spinner.className = 'spinner-wave';
                for (let i = 0; i < 5; i++) {
                    const bar = document.createElement('div');
                    bar.className = 'bar';
                    spinner.appendChild(bar);
                }
                break;

            case 'spinner':
            default:
                spinner.className = 'spinner-modern';
                break;
        }

        return spinner;
    }

    /**
     * Create progress bar
     */
    createProgressBar() {
        const container = document.createElement('div');
        container.className = 'enhanced-progress';

        const bar = document.createElement('div');
        bar.className = 'enhanced-progress-bar';
        bar.id = 'enhanced-progress-bar';
        bar.style.width = '0%';

        container.appendChild(bar);
        return container;
    }

    /**
     * Update progress bar
     */
    updateProgress(percentage) {
        const bar = document.getElementById('enhanced-progress-bar');
        if (bar) {
            bar.style.width = `${Math.min(100, Math.max(0, percentage))}%`;
        }
    }

    /**
     * Create steps indicator
     */
    createStepsIndicator(steps) {
        const container = document.createElement('div');
        container.className = 'loading-steps';
        container.id = 'loading-steps';

        steps.forEach((step, index) => {
            const stepEl = document.createElement('div');
            stepEl.className = 'loading-step pending';
            stepEl.id = `loading-step-${index}`;

            const icon = document.createElement('div');
            icon.className = 'loading-step-icon';
            icon.textContent = (index + 1).toString();

            const text = document.createElement('div');
            text.className = 'loading-step-text';
            text.textContent = step;

            stepEl.appendChild(icon);
            stepEl.appendChild(text);
            container.appendChild(stepEl);
        });

        return container;
    }

    /**
     * Update loading step
     */
    updateStep(stepIndex, status = 'active') {
        const step = document.getElementById(`loading-step-${stepIndex}`);
        if (step) {
            step.className = `loading-step ${status}`;

            if (status === 'completed') {
                const icon = step.querySelector('.loading-step-icon');
                icon.textContent = '✓';
            }
        }
    }

    /**
     * Show skeleton loading for specific container
     */
    showSkeleton(container, config = {}) {
        if (!this.enableSkeletons) return;

        const {
            type = 'auto', // 'auto', 'text', 'card', 'table', 'custom'
            count = 3,
            template = null
        } = config;

        // Clear existing content
        const originalContent = container.innerHTML;
        container.setAttribute('data-original-content', originalContent);

        // Generate skeleton based on type
        let skeletonHTML = '';

        switch (type) {
            case 'text':
                skeletonHTML = this.generateTextSkeleton(count);
                break;
            case 'card':
                skeletonHTML = this.generateCardSkeleton(count);
                break;
            case 'table':
                skeletonHTML = this.generateTableSkeleton(count);
                break;
            case 'custom':
                skeletonHTML = template || this.generateAutoSkeleton(container);
                break;
            case 'auto':
            default:
                skeletonHTML = this.generateAutoSkeleton(container);
                break;
        }

        container.innerHTML = skeletonHTML;
        container.classList.add('skeleton-container');

        // Store reference
        this.activeLoaders.set(container, {
            element: container,
            originalContent: originalContent,
            startTime: Date.now()
        });
    }

    /**
     * Hide skeleton loading
     */
    hideSkeleton(container) {
        const loader = this.activeLoaders.get(container);
        if (loader) {
            container.innerHTML = loader.originalContent;
            container.classList.remove('skeleton-container');
            container.removeAttribute('data-original-content');
            this.activeLoaders.delete(container);
        }
    }

    /**
     * Generate text skeleton
     */
    generateTextSkeleton(count) {
        let html = '';
        for (let i = 0; i < count; i++) {
            const width = Math.floor(Math.random() * 40) + 60; // 60-100%
            html += `<div class="skeleton skeleton-text" style="width: ${width}%;"></div>`;
        }
        return html;
    }

    /**
     * Generate card skeleton
     */
    generateCardSkeleton(count) {
        let html = '';
        for (let i = 0; i < count; i++) {
            html += `
                <div class="skeleton-card-container" style="margin-bottom: var(--space-4);">
                    <div class="skeleton skeleton-card"></div>
                    <div style="padding: var(--space-4);">
                        <div class="skeleton skeleton-text large" style="width: 80%;"></div>
                        <div class="skeleton skeleton-text" style="width: 60%;"></div>
                        <div class="skeleton skeleton-text small" style="width: 40%;"></div>
                    </div>
                </div>
            `;
        }
        return html;
    }

    /**
     * Generate table skeleton
     */
    generateTableSkeleton(count) {
        let html = '<div style="display: flex; flex-direction: column; gap: var(--space-2);">';
        for (let i = 0; i < count; i++) {
            html += '<div class="skeleton skeleton-table-row"></div>';
        }
        html += '</div>';
        return html;
    }

    /**
     * Generate automatic skeleton based on container content
     */
    generateAutoSkeleton(container) {
        // Simple auto-detection based on container class or content
        if (container.classList.contains('table') || container.querySelector('table')) {
            return this.generateTableSkeleton(5);
        } else if (container.classList.contains('card') || container.querySelector('.card')) {
            return this.generateCardSkeleton(3);
        } else {
            return this.generateTextSkeleton(4);
        }
    }

    /**
     * Show inline loading
     */
    showInlineLoading(element, text = 'Loading...') {
        const loader = document.createElement('span');
        loader.className = 'inline-loader';
        loader.innerHTML = `
            <div class="inline-spinner"></div>
            <span>${text}</span>
        `;

        element.style.position = 'relative';
        element.appendChild(loader);

        return loader;
    }

    /**
     * Show button loading state
     */
    showButtonLoading(button) {
        button.classList.add('btn-loading');
        button.disabled = true;

        // Store original text
        button.setAttribute('data-original-text', button.textContent);
    }

    /**
     * Hide button loading state
     */
    hideButtonLoading(button) {
        button.classList.remove('btn-loading');
        button.disabled = false;

        // Restore original text
        const originalText = button.getAttribute('data-original-text');
        if (originalText) {
            button.textContent = originalText;
            button.removeAttribute('data-original-text');
        }
    }

    /**
     * Setup progressive loading for images and content
     */
    setupProgressiveLoading() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.loadProgressiveContent(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '50px'
        });

        // Observe progressive elements
        document.querySelectorAll('.progressive-loader').forEach(el => {
            observer.observe(el);
        });

        this.progressiveObserver = observer;
    }

    /**
     * Load progressive content
     */
    loadProgressiveContent(element) {
        element.classList.add('loading');

        // Simulate loading delay
        setTimeout(() => {
            element.classList.remove('loading');
            element.classList.add('loaded');

            // Trigger custom event
            element.dispatchEvent(new CustomEvent('progressiveLoaded', {
                detail: { element }
            }));
        }, Math.random() * 1000 + 500);
    }

    /**
     * Show content loading placeholder
     */
    showContentLoading(container, message = 'Loading content...') {
        container.innerHTML = `
            <div class="content-loading">
                <div class="spinner-modern"></div>
                <p style="margin: 0; font-weight: 500; color: var(--text-secondary);">${message}</p>
            </div>
        `;
    }

    /**
     * Create loading sequence
     */
    async createLoadingSequence(steps, onStepComplete = null) {
        return new Promise((resolve) => {
            let currentStep = 0;

            const processStep = () => {
                if (currentStep < steps.length) {
                    this.updateStep(currentStep, 'active');

                    if (onStepComplete) {
                        onStepComplete(currentStep, steps[currentStep]);
                    }

                    setTimeout(() => {
                        this.updateStep(currentStep, 'completed');
                        currentStep++;
                        processStep();
                    }, steps[currentStep]?.duration || 1000);
                } else {
                    resolve();
                }
            };

            processStep();
        });
    }

    /**
     * Get loading statistics
     */
    getLoadingStats() {
        return {
            activeLoaders: this.activeLoaders.size,
            globalLoadingState: this.globalLoadingState,
            loadingQueue: this.loadingQueue.length
        };
    }

    /**
     * Cleanup and destroy
     */
    destroy() {
        // Hide all active loaders
        this.activeLoaders.forEach((loader, key) => {
            if (key === 'global') {
                this.hide();
            } else {
                this.hideSkeleton(key);
            }
        });

        // Disconnect progressive observer
        if (this.progressiveObserver) {
            this.progressiveObserver.disconnect();
        }

        // Remove loading styles
        const styles = document.getElementById('enhanced-loading-styles');
        if (styles) {
            styles.remove();
        }

        console.log('[LOADING] Enhanced Loading Manager destroyed');
    }
}

// Export for use in other modules
export default EnhancedLoadingManager;
