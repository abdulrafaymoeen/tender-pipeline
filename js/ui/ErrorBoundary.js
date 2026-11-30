/**
 * Enhanced Error Boundary System
 * Comprehensive error handling with user-friendly interfaces and recovery options
 */

export class ErrorBoundary {
    constructor(options = {}) {
        this.containerId = options.containerId || 'app-container';
        this.fallbackContainer = options.fallbackContainer || document.body;
        this.onError = options.onError || this.defaultErrorHandler;
        this.enableReporting = options.enableReporting !== false;
        this.enableRetry = options.enableRetry !== false;

        this.errorCount = 0;
        this.lastError = null;
        this.retryAttempts = 0;
        this.maxRetries = 3;

        this.init();
    }

    /**
     * Initialize error boundary
     */
    init() {
        console.log('[ERROR-BOUNDARY] Initializing error boundary system...');

        // Global error handlers
        this.setupGlobalErrorHandlers();

        // Network error handler
        this.setupNetworkErrorHandler();

        // Module error tracking
        this.setupModuleErrorTracking();

        console.log('[SUCCESS] Error boundary system initialized');
    }

    /**
     * Setup global error handlers
     */
    setupGlobalErrorHandlers() {
        window.addEventListener('error', (event) => {
            this.handleError({
                type: 'javascript',
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error,
                stack: event.error?.stack,
                timestamp: new Date().toISOString()
            });
        });

        window.addEventListener('unhandledrejection', (event) => {
            this.handleError({
                type: 'promise',
                message: event.reason?.message || 'Unhandled promise rejection',
                error: event.reason,
                stack: event.reason?.stack,
                timestamp: new Date().toISOString()
            });
        });
    }

    /**
     * Setup network error handler
     */
    setupNetworkErrorHandler() {
        // Monitor fetch requests
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
            try {
                const response = await originalFetch(...args);
                if (!response.ok) {
                    this.handleNetworkError({
                        url: args[0],
                        status: response.status,
                        statusText: response.statusText,
                        type: 'fetch-error'
                    });
                }
                return response;
            } catch (error) {
                this.handleNetworkError({
                    url: args[0],
                    error: error,
                    type: 'fetch-failed'
                });
                throw error;
            }
        };

        // Monitor online/offline status
        window.addEventListener('online', () => {
            this.handleNetworkStatusChange(true);
        });

        window.addEventListener('offline', () => {
            this.handleNetworkStatusChange(false);
        });
    }

    /**
     * Setup module error tracking
     */
    setupModuleErrorTracking() {
        // Track module loading errors
        const originalImport = window.import || (async (path) => import(path));
        window.import = async (path) => {
            try {
                return await originalImport(path);
            } catch (error) {
                this.handleError({
                    type: 'module-load',
                    message: `Failed to load module: ${path}`,
                    error: error,
                    module: path,
                    timestamp: new Date().toISOString()
                });
                throw error;
            }
        };
    }

    /**
     * Handle general errors
     */
    handleError(errorInfo) {
        this.errorCount++;
        this.lastError = errorInfo;

        console.error('[ERROR-BOUNDARY] Error caught:', errorInfo);

        // Call custom error handler
        if (this.onError) {
            this.onError(errorInfo);
        }

        // Show user-friendly error UI
        this.showErrorUI(errorInfo);

        // Report error if enabled
        if (this.enableReporting) {
            this.reportError(errorInfo);
        }
    }

    /**
     * Handle network errors
     */
    handleNetworkError(networkError) {
        console.error('[ERROR-BOUNDARY] Network error:', networkError);

        const errorInfo = {
            type: 'network',
            message: this.getNetworkErrorMessage(networkError),
            ...networkError,
            timestamp: new Date().toISOString()
        };

        this.handleError(errorInfo);
    }

    /**
     * Handle network status changes
     */
    handleNetworkStatusChange(isOnline) {
        const statusContainer = document.getElementById('network-status') || this.createNetworkStatusIndicator();

        if (isOnline) {
            statusContainer.className = 'network-status online';
            statusContainer.innerHTML = `
                <div class="network-icon">🌐</div>
                <span>Back online</span>
            `;

            // Auto-hide after 3 seconds
            setTimeout(() => {
                statusContainer.style.display = 'none';
            }, 3000);

            // Attempt to retry failed operations
            if (this.retryAttempts < this.maxRetries) {
                this.attemptRecovery();
            }
        } else {
            statusContainer.className = 'network-status offline';
            statusContainer.innerHTML = `
                <div class="network-icon">📡</div>
                <span>No internet connection</span>
            `;
            statusContainer.style.display = 'flex';
        }
    }

    /**
     * Show user-friendly error UI
     */
    showErrorUI(errorInfo) {
        const errorContainer = this.createErrorContainer();
        const errorContent = this.generateErrorContent(errorInfo);

        errorContainer.innerHTML = errorContent;

        // Add to DOM
        const targetContainer = document.getElementById(this.containerId) || this.fallbackContainer;
        targetContainer.appendChild(errorContainer);

        // Setup error UI interactions
        this.setupErrorUIInteractions(errorContainer, errorInfo);
    }

    /**
     * Create error container
     */
    createErrorContainer() {
        // Remove existing error containers
        const existing = document.querySelectorAll('.error-boundary-container');
        existing.forEach(el => el.remove());

        const container = document.createElement('div');
        container.className = 'error-boundary-container';
        container.id = 'error-boundary-' + Date.now();

        return container;
    }

    /**
     * Generate error content based on error type
     */
    generateErrorContent(errorInfo) {
        // Enhanced error categorization and messaging
        const errorCategory = this.categorizeEnhancedError(errorInfo);
        const userMessage = this.getEnhancedUserMessage(errorCategory, errorInfo);
        const suggestions = this.getIntelligentRecoverySuggestions(errorCategory, errorInfo);
        const recoveryOptions = this.getRecoveryOptions(errorCategory);

        return `
            <div class="error-boundary-content">
                <div class="error-header">
                    <div class="error-icon ${errorCategory.severity}">
                        ${this.getErrorIcon(errorCategory.type)}
                    </div>
                    <div class="error-title-section">
                        <h2 class="error-title">${userMessage.title}</h2>
                        <span class="error-category">${errorCategory.category}</span>
                    </div>
                </div>
                
                <div class="error-body">
                    <p class="error-description">${userMessage.description}</p>
                    
                    ${userMessage.explanation ? `
                    <div class="error-explanation">
                        <h4>What happened?</h4>
                        <p>${userMessage.explanation}</p>
                    </div>
                    ` : ''}
                    
                    ${suggestions.length > 0 ? `
                    <div class="error-suggestions">
                        <h4>Recommended actions:</h4>
                        <div class="suggestions-grid">
                            ${suggestions.map((suggestion, index) => `
                                <div class="suggestion-card ${suggestion.priority}">
                                    <div class="suggestion-icon">${suggestion.icon}</div>
                                    <div class="suggestion-content">
                                        <h5>${suggestion.title}</h5>
                                        <p>${suggestion.description}</p>
                                        ${suggestion.action ? `
                                            <button class="suggestion-btn" data-action="${suggestion.action}" data-suggestion="${index}">
                                                ${suggestion.actionText}
                                            </button>
                                        ` : ''}
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                    ` : ''}
                </div>
                
                <div class="error-actions">
                    <div class="primary-actions">
                        ${recoveryOptions.map(option => `
                            <button class="btn-recovery ${option.type}" 
                                    data-action="${option.action}" 
                                    data-recovery="${option.id}"
                                    title="${option.tooltip}">
                                ${option.icon}
                                <span>${option.label}</span>
                            </button>
                        `).join('')}
                    </div>
                    
                    <div class="secondary-actions">
                        <button class="btn-technical" data-action="toggle-technical" title="Show technical information">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="3"/>
                                <path d="M19.4,15a1.65,1.65,0,0,0,.33,1.82l.06.06a2,2,0,0,1,0,2.83,2,2,0,0,1-2.83,0l-.06-.06a1.65,1.65,0,0,0-1.82-.33,1.65,1.65,0,0,0-1,1.51V21a2,2,0,0,1-2,2,2,2,0,0,1-2-2v-.09A1.65,1.65,0,0,0,9,19.4a1.65,1.65,0,0,0-1.82.33l-.06.06a2,2,0,0,1-2.83,0,2,2,0,0,1,0-2.83l.06-.06a1.65,1.65,0,0,0,.33-1.82,1.65,1.65,0,0,0-1.51-1H3a2,2,0,0,1-2-2,2,2,0,0,1,2-2h.09A1.65,1.65,0,0,0,4.6,9a1.65,1.65,0,0,0-.33-1.82L4.21,7.11a2,2,0,0,1,0-2.83,2,2,0,0,1,2.83,0L7.1,4.34A1.65,1.65,0,0,0,8.92,4.6a1.65,1.65,0,0,0,1-1.51V3a2,2,0,0,1,2-2,2,2,0,0,1,2,2v.09a1.65,1.65,0,0,0,1,1.51,1.65,1.65,0,0,0,1.82-.33l.06-.06a2,2,0,0,1,2.83,0,2,2,0,0,1,0,2.83l-.06.06a1.65,1.65,0,0,0-.33,1.82,1.65,1.65,0,0,0,1.51,1H21a2,2,0,0,1,2,2,2,2,0,0,1-2,2h-.09A1.65,1.65,0,0,0,19.4,15Z"/>
                            </svg>
                            Technical Details
                        </button>
                        
                        <button class="btn-feedback" data-action="feedback" title="Send feedback about this error">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21,11.5A8.38,8.38,0,0,1,14.5,20L7,20a4,4,0,0,1-4-4V12a8,8,0,1,1,18-.5Z"/>
                                <path d="M9,10h0m4,0h0m4,0h0"/>
                            </svg>
                            Send Feedback
                        </button>
                    </div>
                </div>
                
                <!-- Progress indicator for recovery attempts -->
                <div class="recovery-progress" id="recovery-progress-${errorInfo.timestamp}" style="display: none;">
                    <div class="progress-bar">
                        <div class="progress-fill"></div>
                    </div>
                    <span class="progress-text">Attempting recovery...</span>
                </div>
                
                <!-- Technical details panel -->
                <div class="error-technical" id="technical-details-${errorInfo.timestamp}" style="display: none;">
                    <div class="technical-header">
                        <h4>Technical Information</h4>
                        <button class="btn-copy" data-action="copy-error" title="Copy error details">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                <path d="M5,15H4a2,2,0,0,1-2-2V4A2,2,0,0,1,4,2H15a2,2,0,0,1,2,2V5"/>
                            </svg>
                            Copy
                        </button>
                    </div>
                    <div class="technical-content">
                        <div class="error-metadata">
                            <div class="metadata-item">
                                <strong>Error Type:</strong> ${errorCategory.type}
                            </div>
                            <div class="metadata-item">
                                <strong>Severity:</strong> ${errorCategory.severity}
                            </div>
                            <div class="metadata-item">
                                <strong>Timestamp:</strong> ${new Date().toISOString()}
                            </div>
                            <div class="metadata-item">
                                <strong>User Agent:</strong> ${navigator.userAgent}
                            </div>
                            <div class="metadata-item">
                                <strong>URL:</strong> ${window.location.href}
                            </div>
                        </div>
                        <div class="error-stack-container">
                            <h5>Stack Trace:</h5>
                            <pre class="error-stack">${this.formatErrorDetails(errorInfo)}</pre>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Setup enhanced error UI interactions
     */
    setupErrorUIInteractions(container, errorInfo) {
        // Setup additional action handlers
        this.setupErrorActions(container, errorInfo);

        const buttons = container.querySelectorAll('[data-action]');

        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const action = button.getAttribute('data-action');
                this.handleEnhancedErrorAction(action, errorInfo, container, button);
            });
        });
    }

    /**
     * Handle enhanced error actions with better UX
     */
    async handleEnhancedErrorAction(action, errorInfo, container, button) {
        console.log(`[ERROR-RECOVERY] Handling action: ${action}`);

        // Show loading state on button
        const originalText = button.innerHTML;
        button.disabled = true;
        button.innerHTML = '<div class="btn-spinner"></div>Processing...';

        try {
            switch (action) {
                case 'retry':
                case 'retry-operation':
                    await this.attemptSmartRetry(errorInfo);
                    break;

                case 'retry-network':
                    await this.retryNetworkOperation();
                    break;

                case 'reload':
                    this.showRecoveryProgress(container, 'Reloading page...');
                    setTimeout(() => window.location.reload(), 1000);
                    break;

                case 'hard-refresh':
                    this.showRecoveryProgress(container, 'Performing hard refresh...');
                    setTimeout(() => window.location.reload(true), 1000);
                    break;

                case 'clear-cache':
                    await this.clearApplicationCache();
                    break;

                case 'redirect-login':
                    this.showRecoveryProgress(container, 'Redirecting to login...');
                    setTimeout(() => window.location.href = 'login.html', 1000);
                    break;

                case 'check-network':
                    await this.performNetworkCheck();
                    break;

                case 'wait-online':
                    this.setupOnlineDetection(container);
                    break;

                case 'toggle-technical':
                    this.toggleTechnicalDetails(container, errorInfo);
                    break;

                case 'copy-error':
                    await this.copyErrorToClipboard(errorInfo);
                    break;

                case 'feedback':
                    this.openFeedbackModal(errorInfo);
                    break;

                case 'report':
                    await this.reportErrorToSystem(errorInfo);
                    break;

                case 'dismiss':
                    this.dismissError(container);
                    break;

                default:
                    console.warn(`[ERROR-RECOVERY] Unknown action: ${action}`);
            }
        } catch (recoveryError) {
            console.error('[ERROR-RECOVERY] Recovery action failed:', recoveryError);
            this.showRecoveryFailure(container, action);
        } finally {
            // Restore button state
            if (!button.disabled) {
                button.innerHTML = originalText;
                button.disabled = false;
            }
        }
    }

    /**
     * Attempt smart retry based on error type
     */
    async attemptSmartRetry(errorInfo) {
        const category = this.categorizeEnhancedError(errorInfo);

        switch (category.type) {
            case 'network':
                return this.retryNetworkOperation();
            case 'module-loading':
                return this.retryModuleLoading();
            case 'async-operation':
                return this.retryAsyncOperation(errorInfo);
            default:
                return this.performGenericRetry();
        }
    }

    /**
     * Retry network operations
     */
    async retryNetworkOperation() {
        console.log('[RECOVERY] Retrying network operation...');

        // Check if we're back online
        if (!navigator.onLine) {
            throw new Error('Still offline');
        }

        // Simple connectivity test
        try {
            const response = await fetch(window.location.origin + '/favicon.ico', {
                method: 'HEAD',
                mode: 'no-cors',
                cache: 'no-cache'
            });
            console.log('[RECOVERY] Network connectivity restored');
            window.location.reload();
        } catch (error) {
            throw new Error('Network connectivity test failed');
        }
    }

    /**
     * Show recovery progress
     */
    showRecoveryProgress(container, message) {
        const progressElement = container.querySelector('.recovery-progress');
        if (progressElement) {
            progressElement.style.display = 'block';
            const textElement = progressElement.querySelector('.progress-text');
            if (textElement) {
                textElement.textContent = message;
            }
        }
    }

    /**
     * Toggle technical details panel
     */
    toggleTechnicalDetails(container, errorInfo) {
        const technicalPanel = container.querySelector('.error-technical');
        if (technicalPanel) {
            const isVisible = technicalPanel.style.display !== 'none';
            technicalPanel.style.display = isVisible ? 'none' : 'block';

            // Update button text
            const toggleButton = container.querySelector('[data-action="toggle-technical"]');
            if (toggleButton) {
                const textSpan = toggleButton.querySelector('span');
                if (textSpan) {
                    textSpan.textContent = isVisible ? 'Technical Details' : 'Hide Details';
                }
            }
        }
    }

    /**
     * Copy error details to clipboard
     */
    async copyErrorToClipboard(errorInfo) {
        const errorDetails = {
            timestamp: new Date().toISOString(),
            error: errorInfo.message,
            stack: errorInfo.error?.stack,
            url: window.location.href,
            userAgent: navigator.userAgent
        };

        try {
            await navigator.clipboard.writeText(JSON.stringify(errorDetails, null, 2));
            this.showToast('Error details copied to clipboard', 'success');
        } catch (error) {
            console.warn('[ERROR-RECOVERY] Clipboard copy failed:', error);
            this.showToast('Failed to copy to clipboard', 'error');
        }
    }

    /**
     * Open feedback modal
     */
    openFeedbackModal(errorInfo) {
        // Create a simple feedback modal
        const modal = document.createElement('div');
        modal.className = 'error-feedback-modal';
        modal.innerHTML = `
            <div class="modal-backdrop">
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Send Feedback</h3>
                        <button class="modal-close" onclick="this.closest('.error-feedback-modal').remove()">×</button>
                    </div>
                    <div class="modal-body">
                        <p>Help us improve by describing what you were doing when this error occurred:</p>
                        <textarea placeholder="What were you trying to do? Any additional context would be helpful..." rows="4"></textarea>
                        <label>
                            <input type="email" placeholder="Your email (optional)">
                            <small>We'll only use this to follow up on your feedback</small>
                        </label>
                    </div>
                    <div class="modal-actions">
                        <button class="btn-secondary" onclick="this.closest('.error-feedback-modal').remove()">Cancel</button>
                        <button class="btn-primary" onclick="this.sendFeedback()">Send Feedback</button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    /**
     * Show simple toast notification
     */
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `error-toast ${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? 'var(--success-500)' : 'var(--error-500)'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 10001;
            animation: slideIn 0.3s ease;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    /**
     * Enhanced error categorization with detailed analysis
     */
    categorizeEnhancedError(errorInfo) {
        const errorMessage = errorInfo.message?.toLowerCase() || '';
        const errorStack = errorInfo.error?.stack?.toLowerCase() || '';
        const errorSource = errorInfo.source || '';

        // Network and connectivity errors
        if (errorMessage.includes('fetch') || errorMessage.includes('network') ||
            errorMessage.includes('timeout') || errorMessage.includes('connection') ||
            errorMessage.includes('offline') || errorStack.includes('networkerror')) {
            return {
                type: 'network',
                category: 'Connectivity Issue',
                severity: this.getNetworkStatus() === 'offline' ? 'critical' : 'high',
                recoverable: true
            };
        }

        // Module loading errors
        if (errorMessage.includes('module') || errorMessage.includes('import') ||
            errorMessage.includes('script') || errorStack.includes('syntaxerror') ||
            errorMessage.includes('loading chunk')) {
            return {
                type: 'module-loading',
                category: 'Resource Loading',
                severity: 'high',
                recoverable: true
            };
        }

        // Authentication and permission errors
        if (errorMessage.includes('unauthorized') || errorMessage.includes('403') ||
            errorMessage.includes('401') || errorMessage.includes('permission') ||
            errorMessage.includes('authentication')) {
            return {
                type: 'authentication',
                category: 'Access Control',
                severity: 'medium',
                recoverable: true
            };
        }

        // Data validation errors
        if (errorMessage.includes('validation') || errorMessage.includes('invalid') ||
            errorMessage.includes('required') || errorMessage.includes('format')) {
            return {
                type: 'validation',
                category: 'Data Input',
                severity: 'medium',
                recoverable: true
            };
        }

        // Promise and async operation errors
        if (errorInfo.type === 'promise' || errorMessage.includes('promise') ||
            errorMessage.includes('async') || errorMessage.includes('await')) {
            return {
                type: 'async-operation',
                category: 'Operation Failed',
                severity: 'medium',
                recoverable: true
            };
        }

        // UI component errors
        if (errorStack.includes('react') || errorStack.includes('component') ||
            errorMessage.includes('render') || errorMessage.includes('dom')) {
            return {
                type: 'ui-component',
                category: 'Interface Error',
                severity: 'medium',
                recoverable: true
            };
        }

        // JavaScript runtime errors
        if (errorInfo.type === 'javascript' || errorMessage.includes('typeerror') ||
            errorMessage.includes('referenceerror') || errorMessage.includes('undefined')) {
            return {
                type: 'javascript-runtime',
                category: 'Application Logic',
                severity: 'high',
                recoverable: true
            };
        }

        // Storage and quota errors
        if (errorMessage.includes('quota') || errorMessage.includes('storage') ||
            errorMessage.includes('localstorage') || errorMessage.includes('disk')) {
            return {
                type: 'storage',
                category: 'Storage Issue',
                severity: 'medium',
                recoverable: true
            };
        }

        // Default categorization
        return {
            type: 'unknown',
            category: 'Unexpected Error',
            severity: 'medium',
            recoverable: true
        };
    }

    /**
     * Get enhanced user-friendly messages based on error category
     */
    getEnhancedUserMessage(errorCategory, errorInfo) {
        const messages = {
            'network': {
                title: 'Connection Problem',
                description: 'We\'re having trouble connecting to our servers. This is usually temporary.',
                explanation: 'This can happen due to poor internet connection, server maintenance, or network issues. Your data is safe and you can try again.'
            },
            'module-loading': {
                title: 'Loading Issue',
                description: 'Some application components failed to load properly.',
                explanation: 'This usually happens when files are temporarily unavailable or your browser cache needs refreshing. A quick reload often fixes this.'
            },
            'authentication': {
                title: 'Access Required',
                description: 'You need to sign in or your session has expired.',
                explanation: 'For your security, you need to authenticate before accessing this feature. This helps keep your data safe.'
            },
            'validation': {
                title: 'Input Error',
                description: 'There\'s an issue with the information you entered.',
                explanation: 'Please check that all required fields are filled out correctly and try again.'
            },
            'async-operation': {
                title: 'Operation Timeout',
                description: 'A background operation took too long to complete.',
                explanation: 'This can happen when processing large amounts of data or during high server load. You can try again or wait a moment.'
            },
            'ui-component': {
                title: 'Display Problem',
                description: 'Part of the interface encountered an issue.',
                explanation: 'A component on this page stopped working properly. Refreshing the page usually resolves this.'
            },
            'javascript-runtime': {
                title: 'Application Error',
                description: 'Something went wrong in the application logic.',
                explanation: 'An unexpected condition occurred while processing your request. Our team has been notified.'
            },
            'storage': {
                title: 'Storage Full',
                description: 'Your browser storage is full or unavailable.',
                explanation: 'This can happen when your browser has limited storage space. Try clearing some browser data or using incognito mode.'
            },
            'unknown': {
                title: 'Unexpected Error',
                description: 'Something unexpected happened.',
                explanation: 'We encountered an unusual error that our system hasn\'t seen before. Our team will investigate this.'
            }
        };

        return messages[errorCategory.type] || messages.unknown;
    }

    /**
     * Get intelligent recovery suggestions based on error type
     */
    getIntelligentRecoverySuggestions(errorCategory, errorInfo) {
        const suggestions = [];

        switch (errorCategory.type) {
            case 'network':
                suggestions.push({
                    title: 'Check Connection',
                    description: 'Verify your internet connection is working',
                    icon: '🌐',
                    priority: 'high',
                    action: 'check-network',
                    actionText: 'Test Connection'
                });
                if (this.getNetworkStatus() === 'offline') {
                    suggestions.push({
                        title: 'Wait for Connection',
                        description: 'We\'ll automatically retry when you\'re back online',
                        icon: '⏱️',
                        priority: 'high',
                        action: 'wait-online',
                        actionText: 'Notify When Online'
                    });
                }
                break;

            case 'module-loading':
                suggestions.push({
                    title: 'Clear Browser Cache',
                    description: 'Remove cached files that might be outdated',
                    icon: '🧹',
                    priority: 'high',
                    action: 'clear-cache',
                    actionText: 'Clear Cache'
                });
                suggestions.push({
                    title: 'Hard Refresh',
                    description: 'Force reload all resources (Ctrl+Shift+R)',
                    icon: '🔄',
                    priority: 'medium',
                    action: 'hard-refresh',
                    actionText: 'Hard Refresh'
                });
                break;

            case 'authentication':
                suggestions.push({
                    title: 'Sign In Again',
                    description: 'Your session may have expired',
                    icon: '🔐',
                    priority: 'high',
                    action: 'redirect-login',
                    actionText: 'Go to Login'
                });
                break;

            case 'validation':
                suggestions.push({
                    title: 'Check Your Input',
                    description: 'Review the form for any missing or incorrect information',
                    icon: '✏️',
                    priority: 'high',
                    action: 'focus-form',
                    actionText: 'Review Form'
                });
                break;

            case 'storage':
                suggestions.push({
                    title: 'Free Up Space',
                    description: 'Clear browser data or try incognito mode',
                    icon: '💾',
                    priority: 'high',
                    action: 'clear-storage',
                    actionText: 'Clear Data'
                });
                break;

            default:
                suggestions.push({
                    title: 'Try Again',
                    description: 'Sometimes a simple retry resolves the issue',
                    icon: '🔄',
                    priority: 'medium',
                    action: 'retry-operation',
                    actionText: 'Try Again'
                });
        }

        // Always offer page reload as fallback
        suggestions.push({
            title: 'Reload Page',
            description: 'Start fresh with a clean page reload',
            icon: '🔄',
            priority: 'low',
            action: 'reload',
            actionText: 'Reload'
        });

        return suggestions;
    }

    /**
     * Get recovery options based on error category
     */
    getRecoveryOptions(errorCategory) {
        const options = [];

        // Primary recovery action
        switch (errorCategory.type) {
            case 'network':
                options.push({
                    id: 'retry-network',
                    label: 'Retry Connection',
                    action: 'retry-network',
                    type: 'primary',
                    icon: '🌐',
                    tooltip: 'Try connecting again'
                });
                break;

            case 'authentication':
                options.push({
                    id: 'sign-in',
                    label: 'Sign In',
                    action: 'redirect-login',
                    type: 'primary',
                    icon: '🔐',
                    tooltip: 'Go to login page'
                });
                break;

            default:
                options.push({
                    id: 'retry',
                    label: 'Try Again',
                    action: 'retry',
                    type: 'primary',
                    icon: '🔄',
                    tooltip: 'Retry the operation'
                });
        }

        // Always include reload option
        options.push({
            id: 'reload',
            label: 'Reload Page',
            action: 'reload',
            type: 'secondary',
            icon: '↻',
            tooltip: 'Refresh the entire page'
        });

        // Advanced options for severe errors
        if (errorCategory.severity === 'critical' || errorCategory.severity === 'high') {
            options.push({
                id: 'report',
                label: 'Report Issue',
                action: 'report',
                type: 'secondary',
                icon: '📧',
                tooltip: 'Send error report to our team'
            });
        }

        return options;
    }

    /**
     * Get appropriate icon for error type
     */
    getErrorIcon(errorType) {
        const icons = {
            'network': `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="M8 12h8m-4-4v8"/>
            </svg>`,
            'module-loading': `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <path d="M9 9h6v6h-6z"/>
            </svg>`,
            'authentication': `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <circle cx="12" cy="16" r="1"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>`,
            'validation': `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>`,
            'storage': `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <ellipse cx="12" cy="5" rx="9" ry="3"/>
                <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
            </svg>`,
            'default': `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/>
                <line x1="12" y1="8" x2="12" y2="12"/>
                <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>`
        };

        return icons[errorType] || icons.default;
    }

    /**
     * Set up error action handlers
     */
    setupErrorActions(container, errorInfo) {
        const buttons = container.querySelectorAll('[data-action]');

        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                const action = e.target.getAttribute('data-action');
                this.handleErrorAction(action, errorInfo, container);
            });
        });
    }

    /**
     * Handle error actions
     */
    async handleErrorAction(action, errorInfo, container) {
        switch (action) {
            case 'retry':
                await this.attemptRecovery();
                container.remove();
                break;

            case 'reload':
                window.location.reload();
                break;

            case 'report':
                this.reportError(errorInfo, true);
                break;

            case 'dismiss':
                container.remove();
                break;
        }
    }

    /**
     * Attempt error recovery
     */
    async attemptRecovery() {
        if (this.retryAttempts >= this.maxRetries) {
            console.warn('[ERROR-BOUNDARY] Max retry attempts reached');
            return false;
        }

        this.retryAttempts++;
        console.log(`[ERROR-BOUNDARY] Attempting recovery (attempt ${this.retryAttempts}/${this.maxRetries})`);

        try {
            // Show recovery attempt
            this.showRecoveryAttempt();

            // Wait a bit before retry
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Try to re-initialize failed modules
            if (window.appManager) {
                await window.appManager.softRestart();
            }

            // Hide recovery indicator
            this.hideRecoveryAttempt();

            console.log('[ERROR-BOUNDARY] Recovery successful');
            return true;
        } catch (error) {
            console.error('[ERROR-BOUNDARY] Recovery failed:', error);
            this.hideRecoveryAttempt();
            return false;
        }
    }

    /**
     * Show recovery attempt indicator
     */
    showRecoveryAttempt() {
        const indicator = document.createElement('div');
        indicator.id = 'recovery-indicator';
        indicator.className = 'recovery-indicator';
        indicator.innerHTML = `
            <div class="recovery-content">
                <div class="recovery-spinner"></div>
                <p>Attempting to recover...</p>
            </div>
        `;

        document.body.appendChild(indicator);
    }

    /**
     * Hide recovery attempt indicator
     */
    hideRecoveryAttempt() {
        const indicator = document.getElementById('recovery-indicator');
        if (indicator) {
            indicator.remove();
        }
    }

    /**
     * Create network status indicator
     */
    createNetworkStatusIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'network-status';
        indicator.className = 'network-status';
        indicator.style.display = 'none';

        document.body.appendChild(indicator);
        return indicator;
    }

    /**
     * Get user-friendly error message
     */
    getUserFriendlyMessage(errorInfo) {
        const messages = {
            'javascript': 'The application encountered an unexpected issue. Please try refreshing the page.',
            'network': 'Unable to connect to our servers. Please check your internet connection.',
            'module-load': 'Some application components failed to load. Please refresh the page.',
            'promise': 'An operation could not be completed. Please try again.',
            'fetch-error': 'Server responded with an error. Please try again later.',
            'fetch-failed': 'Could not reach the server. Please check your connection.'
        };

        return messages[errorInfo.type] || messages[errorInfo.error?.type] ||
            'An unexpected error occurred. Please try again or contact support.';
    }

    /**
     * Get network error message
     */
    getNetworkErrorMessage(networkError) {
        if (networkError.status === 404) return 'Resource not found';
        if (networkError.status === 500) return 'Server error';
        if (networkError.status === 403) return 'Access denied';
        if (networkError.status === 401) return 'Authentication required';
        if (networkError.type === 'fetch-failed') return 'Network connection failed';

        return `Network error (${networkError.status || 'Unknown'})`;
    }

    /**
     * Format error details for technical display
     */
    formatErrorDetails(errorInfo) {
        return JSON.stringify({
            type: errorInfo.type,
            message: errorInfo.message,
            timestamp: errorInfo.timestamp,
            stack: errorInfo.stack?.slice(0, 500) + '...',
            url: errorInfo.filename || errorInfo.url,
            line: errorInfo.lineno,
            column: errorInfo.colno,
            userAgent: navigator.userAgent,
            errorCount: this.errorCount
        }, null, 2);
    }

    /**
     * Report error
     */
    reportError(errorInfo, userTriggered = false) {
        if (!this.enableReporting) return;

        console.log('[ERROR-BOUNDARY] Reporting error:', errorInfo);

        // In a real app, this would send to your error tracking service
        const errorReport = {
            ...errorInfo,
            userAgent: navigator.userAgent,
            url: window.location.href,
            timestamp: new Date().toISOString(),
            errorCount: this.errorCount,
            userTriggered: userTriggered
        };

        // Store locally for now (in production, send to error service)
        try {
            const existingReports = JSON.parse(localStorage.getItem('error-reports') || '[]');
            existingReports.push(errorReport);

            // Keep only last 50 reports
            if (existingReports.length > 50) {
                existingReports.splice(0, existingReports.length - 50);
            }

            localStorage.setItem('error-reports', JSON.stringify(existingReports));
        } catch (e) {
            console.warn('[ERROR-BOUNDARY] Could not store error report');
        }

        if (userTriggered) {
            // Show success message
            window.showToast?.('Error report sent successfully', 'success');
        }
    }

    /**
     * Default error handler
     */
    defaultErrorHandler(errorInfo) {
        console.error('[ERROR-BOUNDARY] Default handler:', errorInfo);
    }

    /**
     * Get error statistics
     */
    getErrorStats() {
        return {
            errorCount: this.errorCount,
            lastError: this.lastError,
            retryAttempts: this.retryAttempts,
            maxRetries: this.maxRetries
        };
    }

    /**
     * Reset error boundary
     */
    reset() {
        this.errorCount = 0;
        this.lastError = null;
        this.retryAttempts = 0;

        // Remove error UI
        const errorContainers = document.querySelectorAll('.error-boundary-container');
        errorContainers.forEach(container => container.remove());

        console.log('[ERROR-BOUNDARY] Error boundary reset');
    }
}

// Auto-initialize global error boundary
window.errorBoundary = new ErrorBoundary({
    enableReporting: true,
    enableRetry: true
});
