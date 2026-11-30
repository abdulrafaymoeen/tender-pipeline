/**
 * Toast Manager - Handles toast notifications and status messages
 */

export class ToastManager {
    constructor() {
        this.container = null;
        this.toasts = new Map();
        this.defaultDuration = 5000;
        this.maxToasts = 5;
        this.toastId = 0;
    }

    /**
     * Initialize toast manager
     */
    initialize() {
        this.createContainer();
        console.log('[UI] Toast Manager initialized');
    }

    /**
     * Create toast container
     */
    createContainer() {
        this.container = document.getElementById('toast-container');

        if (!this.container) {
            this.container = document.createElement('div');
            this.container.id = 'toast-container';
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        }
    }

    /**
     * Show success toast
     */
    success(message, options = {}) {
        return this.show(message, 'success', options);
    }

    /**
     * Show error toast
     */
    error(message, options = {}) {
        return this.show(message, 'error', { ...options, duration: options.duration || 7000 });
    }

    /**
     * Show warning toast
     */
    warning(message, options = {}) {
        return this.show(message, 'warning', options);
    }

    /**
     * Show info toast
     */
    info(message, options = {}) {
        return this.show(message, 'info', options);
    }

    /**
     * Show toast notification
     */
    show(message, type = 'info', options = {}) {
        if (!this.container) {
            this.initialize();
        }

        const toastId = this.generateToastId();
        const duration = options.duration !== undefined ? options.duration : this.defaultDuration;
        const persistent = options.persistent || false;
        const actions = options.actions || [];

        // Create toast element
        const toastElement = this.createToastElement(toastId, message, type, actions, persistent);

        // Add to container
        this.container.appendChild(toastElement);

        // Store toast reference
        this.toasts.set(toastId, {
            element: toastElement,
            type,
            message,
            createdAt: Date.now(),
            duration,
            persistent
        });

        // Animate in
        requestAnimationFrame(() => {
            toastElement.classList.add('show');
        });

        // Auto-hide if not persistent
        if (!persistent && duration > 0) {
            setTimeout(() => {
                this.hide(toastId);
            }, duration);
        }

        // Limit number of toasts
        this.enforceMaxToasts();

        return toastId;
    }

    /**
     * Hide toast by ID
     */
    hide(toastId) {
        const toast = this.toasts.get(toastId);
        if (!toast) return;

        // Animate out
        toast.element.classList.remove('show');

        // Remove from DOM after animation
        setTimeout(() => {
            if (toast.element.parentNode) {
                toast.element.parentNode.removeChild(toast.element);
            }
            this.toasts.delete(toastId);
        }, 300);
    }

    /**
     * Hide all toasts
     */
    hideAll() {
        this.toasts.forEach((_, toastId) => {
            this.hide(toastId);
        });
    }

    /**
     * Update existing toast
     */
    update(toastId, message, type = null) {
        const toast = this.toasts.get(toastId);
        if (!toast) return;

        const messageElement = toast.element.querySelector('.toast-message');
        if (messageElement) {
            messageElement.textContent = message;
        }

        if (type && type !== toast.type) {
            toast.element.className = `toast ${type} show`;
            toast.type = type;
        }

        toast.message = message;
    }

    /**
     * Create toast element
     */
    createToastElement(toastId, message, type, actions, persistent) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.dataset.toastId = toastId;

        // Get icon for toast type
        const icon = this.getToastIcon(type);

        toast.innerHTML = `
            <div class="toast-content">
                <div class="toast-icon">${icon}</div>
                <div class="toast-message"></div>
                ${actions.length > 0 ? this.createActionsHTML(actions, toastId) : ''}
                ${!persistent ? '<button class="toast-close" aria-label="Close">&times;</button>' : ''}
            </div>
        `;
        toast.querySelector('.toast-message').textContent = message;

        // Bind close event
        const closeButton = toast.querySelector('.toast-close');
        if (closeButton) {
            closeButton.addEventListener('click', () => this.hide(toastId));
        }

        // Bind action events
        actions.forEach((action, index) => {
            const actionButton = toast.querySelector(`[data-action-index="${index}"]`);
            if (actionButton) {
                actionButton.addEventListener('click', () => {
                    if (action.callback) {
                        action.callback();
                    }
                    if (action.dismissOnClick !== false) {
                        this.hide(toastId);
                    }
                });
            }
        });

        return toast;
    }

    /**
     * Create actions HTML
     */
    createActionsHTML(actions, toastId) {
        if (actions.length === 0) return '';

        const actionsHTML = actions.map((action, index) => `
            <button class="toast-action" data-action-index="${index}">
                ${action.label}
            </button>
        `).join('');

        return `<div class="toast-actions">${actionsHTML}</div>`;
    }

    /**
     * Get icon for toast type
     */
    getToastIcon(type) {
        const icons = {
            success: '[SUCCESS]',
            error: '[ERROR]',
            warning: '[WARNING]',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    }

    /**
     * Generate unique toast ID
     */
    generateToastId() {
        return `toast-${++this.toastId}-${Date.now()}`;
    }

    /**
     * Enforce maximum number of toasts
     */
    enforceMaxToasts() {
        const toastArray = Array.from(this.toasts.entries());

        if (toastArray.length > this.maxToasts) {
            // Remove oldest non-persistent toasts
            const sortedToasts = toastArray
                .filter(([_, toast]) => !toast.persistent)
                .sort(([_, a], [__, b]) => a.createdAt - b.createdAt);

            const toastsToRemove = sortedToasts.slice(0, toastArray.length - this.maxToasts);
            toastsToRemove.forEach(([toastId]) => {
                this.hide(toastId);
            });
        }
    }

    /**
     * Show loading toast
     */
    showLoading(message = 'Loading...', options = {}) {
        const loadingToast = this.show(message, 'info', {
            ...options,
            persistent: true,
            duration: 0
        });

        // Add loading spinner
        const toast = this.toasts.get(loadingToast);
        if (toast) {
            const icon = toast.element.querySelector('.toast-icon');
            if (icon) {
                icon.innerHTML = '<div class="loading-spinner-small"></div>';
            }
        }

        return loadingToast;
    }

    /**
     * Hide loading toast and optionally show result
     */
    hideLoading(loadingToastId, resultMessage = null, resultType = 'success') {
        if (resultMessage) {
            // Update the loading toast to show result
            this.update(loadingToastId, resultMessage, resultType);

            // Remove spinner and add result icon
            const toast = this.toasts.get(loadingToastId);
            if (toast) {
                const icon = toast.element.querySelector('.toast-icon');
                if (icon) {
                    icon.innerHTML = this.getToastIcon(resultType);
                }

                // Make it auto-hide
                toast.persistent = false;
                setTimeout(() => {
                    this.hide(loadingToastId);
                }, 3000);
            }
        } else {
            this.hide(loadingToastId);
        }
    }

    /**
     * Show confirmation toast with actions
     */
    showConfirmation(message, onConfirm, onCancel = null, options = {}) {
        const actions = [
            {
                label: options.confirmLabel || 'Confirm',
                callback: onConfirm,
                dismissOnClick: true
            }
        ];

        if (onCancel) {
            actions.push({
                label: options.cancelLabel || 'Cancel',
                callback: onCancel,
                dismissOnClick: true
            });
        }

        return this.show(message, options.type || 'warning', {
            ...options,
            persistent: true,
            actions
        });
    }

    /**
     * Show progress toast
     */
    showProgress(message = 'Processing...', options = {}) {
        const progressToastId = this.show(message, 'info', {
            ...options,
            persistent: true,
            duration: 0
        });

        // Add progress bar
        const toast = this.toasts.get(progressToastId);
        if (toast) {
            const content = toast.element.querySelector('.toast-content');
            const progressBar = document.createElement('div');
            progressBar.className = 'toast-progress';
            progressBar.innerHTML = '<div class="toast-progress-bar" style="width: 0%"></div>';
            content.appendChild(progressBar);
        }

        return progressToastId;
    }

    /**
     * Update progress toast
     */
    updateProgress(progressToastId, percentage, message = null) {
        const toast = this.toasts.get(progressToastId);
        if (!toast) return;

        const progressBar = toast.element.querySelector('.toast-progress-bar');
        if (progressBar) {
            progressBar.style.width = `${Math.max(0, Math.min(100, percentage))}%`;
        }

        if (message) {
            this.update(progressToastId, message);
        }

        // Auto-hide when complete
        if (percentage >= 100) {
            setTimeout(() => {
                this.hide(progressToastId);
            }, 1000);
        }
    }

    /**
     * Show system notification
     */
    showSystemNotification(title, message, options = {}) {
        // Check if browser supports notifications
        if ('Notification' in window) {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    const notification = new Notification(title, {
                        body: message,
                        icon: options.icon || '/favicon.png',
                        tag: options.tag || 'tenderpipeline',
                        ...options
                    });

                    if (options.onClick) {
                        notification.onclick = options.onClick;
                    }

                    // Auto-close after duration
                    if (options.duration) {
                        setTimeout(() => {
                            notification.close();
                        }, options.duration);
                    }
                }
            });
        }

        // Also show toast as fallback
        return this.show(`${title}: ${message}`, options.type || 'info', options);
    }

    /**
     * Get all active toasts
     */
    getActiveToasts() {
        return Array.from(this.toasts.entries()).map(([id, toast]) => ({
            id,
            type: toast.type,
            message: toast.message,
            createdAt: toast.createdAt,
            persistent: toast.persistent
        }));
    }

    /**
     * Clear all toasts of a specific type
     */
    clearType(type) {
        this.toasts.forEach((toast, toastId) => {
            if (toast.type === type) {
                this.hide(toastId);
            }
        });
    }

    /**
     * Set default duration for all toasts
     */
    setDefaultDuration(duration) {
        this.defaultDuration = duration;
    }

    /**
     * Set maximum number of toasts
     */
    setMaxToasts(maxToasts) {
        this.maxToasts = maxToasts;
        this.enforceMaxToasts();
    }

    /**
     * Cleanup resources
     */
    cleanup() {
        this.hideAll();

        if (this.container && this.container.parentNode) {
            this.container.parentNode.removeChild(this.container);
        }

        this.toasts.clear();

        console.log('🧹 Toast Manager cleanup completed');
    }
}
