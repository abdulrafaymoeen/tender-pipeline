/**
 * Enhanced Accessibility Manager
 * Step 6: Comprehensive accessibility features, keyboard navigation, and screen reader support
 */

export class AccessibilityManager {
    constructor(options = {}) {
        this.options = {
            enableKeyboardNavigation: true,
            enableScreenReaderSupport: true,
            enableFocusManagement: true,
            enableAriaLive: true,
            enableSkipLinks: true,
            enableHighContrast: true,
            enableReducedMotion: true,
            announcePageChanges: true,
            keyboardShortcuts: true,
            focusVisible: true,
            ...options
        };

        // State tracking
        this.focusHistory = [];
        this.currentFocusedElement = null;
        this.keyboardNavigationActive = false;
        this.screenReaderActive = false;
        this.announcements = [];
        this.focusTrap = null;
        this.skipLinks = [];

        // Keyboard navigation state
        this.navigationIndex = 0;
        this.navigableElements = [];
        this.currentGroup = null;

        // Screen reader support
        this.liveRegions = new Map();
        this.lastAnnouncement = '';

        // High contrast and motion preferences
        this.highContrastMode = false;
        this.reducedMotionMode = false;

        this.init();
    }

    /**
     * Initialize accessibility manager
     */
    init() {
        console.log('[ACCESSIBILITY] Initializing Enhanced Accessibility Manager');

        this.detectAccessibilityPreferences();
        this.createSkipLinks();
        this.setupKeyboardNavigation();
        this.setupScreenReaderSupport();
        this.setupFocusManagement();
        this.setupAriaLiveRegions();
        this.setupHighContrastSupport();
        this.setupReducedMotionSupport();
        this.enhanceExistingElements();
        this.initializeAccessibilityShortcuts();

        // Monitor for dynamic content changes
        this.observeContentChanges();

        console.log('[ACCESSIBILITY] Enhanced Accessibility Manager initialized');
    }

    /**
     * Detect user accessibility preferences
     */
    detectAccessibilityPreferences() {
        // Check for high contrast preference
        if (window.matchMedia('(prefers-contrast: high)').matches) {
            this.highContrastMode = true;
            document.body.classList.add('high-contrast');
        }

        // Check for reduced motion preference
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            this.reducedMotionMode = true;
            document.body.classList.add('reduced-motion');
        }

        // Detect screen reader usage
        this.detectScreenReader();

        // Listen for preference changes
        window.matchMedia('(prefers-contrast: high)').addEventListener('change', (e) => {
            this.highContrastMode = e.matches;
            document.body.classList.toggle('high-contrast', e.matches);
            this.announce('High contrast mode ' + (e.matches ? 'enabled' : 'disabled'));
        });

        window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (e) => {
            this.reducedMotionMode = e.matches;
            document.body.classList.toggle('reduced-motion', e.matches);
            this.announce('Reduced motion ' + (e.matches ? 'enabled' : 'disabled'));
        });
    }

    /**
     * Detect screen reader usage
     */
    detectScreenReader() {
        // Create a test element for screen reader detection
        const testElement = document.createElement('div');
        testElement.setAttribute('aria-hidden', 'true');
        testElement.style.position = 'absolute';
        testElement.style.left = '-10000px';
        testElement.textContent = 'Screen reader test';
        document.body.appendChild(testElement);

        // Check if screen reader focuses on the element
        testElement.focus();
        if (document.activeElement === testElement) {
            this.screenReaderActive = true;
            document.body.classList.add('screen-reader-active');
        }

        document.body.removeChild(testElement);

        // Also check for common screen reader user agents
        const userAgent = navigator.userAgent.toLowerCase();
        if (userAgent.includes('nvda') || userAgent.includes('jaws') || userAgent.includes('dragon')) {
            this.screenReaderActive = true;
            document.body.classList.add('screen-reader-active');
        }
    }

    /**
     * Create skip links for easy navigation
     */
    createSkipLinks() {
        if (!this.options.enableSkipLinks) return;

        const skipLinksContainer = document.createElement('div');
        skipLinksContainer.className = 'skip-links';
        skipLinksContainer.setAttribute('aria-label', 'Skip navigation links');

        const skipLinks = [
            { href: '#main-content', text: 'Skip to main content' },
            { href: '#navigation', text: 'Skip to navigation' },
            { href: '#search', text: 'Skip to search' },
            { href: '#footer', text: 'Skip to footer' }
        ];

        skipLinks.forEach(link => {
            const skipLink = document.createElement('a');
            skipLink.href = link.href;
            skipLink.className = 'skip-link';
            skipLink.textContent = link.text;
            skipLink.addEventListener('click', (e) => {
                e.preventDefault();
                this.focusTarget(link.href.substring(1));
            });
            skipLinksContainer.appendChild(skipLink);
            this.skipLinks.push(skipLink);
        });

        document.body.insertBefore(skipLinksContainer, document.body.firstChild);
    }

    /**
     * Setup comprehensive keyboard navigation
     */
    setupKeyboardNavigation() {
        if (!this.options.enableKeyboardNavigation) return;

        document.addEventListener('keydown', (e) => {
            this.handleKeyboardNavigation(e);
        });

        // Track keyboard usage
        document.addEventListener('keydown', () => {
            this.keyboardNavigationActive = true;
            document.body.classList.add('keyboard-navigation');
        });

        document.addEventListener('mousedown', () => {
            this.keyboardNavigationActive = false;
            document.body.classList.remove('keyboard-navigation');
        });

        // Enhanced Tab navigation
        this.setupTabNavigation();

        // Arrow key navigation for groups
        this.setupArrowKeyNavigation();

        // Spatial navigation
        this.setupSpatialNavigation();
    }

    /**
     * Handle keyboard navigation events
     */
    handleKeyboardNavigation(e) {
        const { key, ctrlKey, metaKey, altKey, shiftKey } = e;

        // Application shortcuts
        if (this.options.keyboardShortcuts) {
            this.handleApplicationShortcuts(e);
        }

        // Navigation shortcuts
        switch (key) {
            case 'Tab':
                if (shiftKey) {
                    this.handleShiftTab(e);
                } else {
                    this.handleTab(e);
                }
                break;

            case 'ArrowUp':
            case 'ArrowDown':
            case 'ArrowLeft':
            case 'ArrowRight':
                this.handleArrowNavigation(e);
                break;

            case 'Enter':
            case ' ':
                this.handleActivation(e);
                break;

            case 'Escape':
                this.handleEscape(e);
                break;

            case 'Home':
                this.handleHome(e);
                break;

            case 'End':
                this.handleEnd(e);
                break;

            case 'PageUp':
            case 'PageDown':
                this.handlePageNavigation(e);
                break;
        }
    }

    /**
     * Handle application keyboard shortcuts
     */
    handleApplicationShortcuts(e) {
        const { key, ctrlKey, metaKey, altKey } = e;
        const isModifier = ctrlKey || metaKey;

        // Global shortcuts
        if (isModifier) {
            switch (key) {
                case 'k':
                    e.preventDefault();
                    this.focusSearch();
                    this.announce('Search focused');
                    break;

                case '/':
                    e.preventDefault();
                    this.focusSearch();
                    this.announce('Search focused');
                    break;

                case 'h':
                    e.preventDefault();
                    this.showKeyboardShortcuts();
                    break;

                case 'm':
                    e.preventDefault();
                    this.toggleMainMenu();
                    break;

                case 'b':
                    e.preventDefault();
                    this.toggleSidebar();
                    break;

                case ',':
                    e.preventDefault();
                    this.openSettings();
                    break;

                case '?':
                    e.preventDefault();
                    this.showHelp();
                    break;
            }
        }

        // Alt + number shortcuts for quick navigation
        if (altKey && !ctrlKey && !metaKey) {
            const num = parseInt(key);
            if (num >= 1 && num <= 9) {
                e.preventDefault();
                this.navigateToSection(num);
            }
        }

        // Function key shortcuts
        switch (key) {
            case 'F1':
                e.preventDefault();
                this.showHelp();
                break;

            case 'F2':
                e.preventDefault();
                this.enterEditMode();
                break;

            case 'F5':
                e.preventDefault();
                this.refreshContent();
                break;

            case 'F6':
                e.preventDefault();
                this.cycleRegions();
                break;
        }
    }

    /**
     * Setup enhanced tab navigation
     */
    setupTabNavigation() {
        this.updateNavigableElements();

        // Custom tab behavior for complex components
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Tab' && this.isInComplexComponent(e.target)) {
                this.handleComplexComponentTab(e);
            }
        });
    }

    /**
     * Setup arrow key navigation for grouped elements
     */
    setupArrowKeyNavigation() {
        document.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                const currentElement = document.activeElement;
                const group = this.getNavigationGroup(currentElement);

                if (group) {
                    e.preventDefault();
                    this.navigateWithinGroup(e.key, group);
                }
            }
        });
    }

    /**
     * Setup spatial navigation for grid layouts
     */
    setupSpatialNavigation() {
        this.gridElements = new Map();
        this.updateGridElements();
    }

    /**
     * Setup screen reader support
     */
    setupScreenReaderSupport() {
        if (!this.options.enableScreenReaderSupport) return;

        // Create main live region
        this.createLiveRegion('main-announcements', 'polite');
        this.createLiveRegion('urgent-announcements', 'assertive');
        this.createLiveRegion('status-updates', 'polite');

        // Enhance existing elements with better labels
        this.enhanceLabels();

        // Setup dynamic content announcements
        this.setupDynamicContentAnnouncements();

        // Setup form assistance
        this.setupFormAssistance();
    }

    /**
     * Create ARIA live region
     */
    createLiveRegion(id, politeness = 'polite') {
        let liveRegion = document.getElementById(id);

        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.id = id;
            liveRegion.setAttribute('aria-live', politeness);
            liveRegion.setAttribute('aria-atomic', 'true');
            liveRegion.className = 'sr-only live-region';
            liveRegion.style.cssText = `
                position: absolute !important;
                width: 1px !important;
                height: 1px !important;
                padding: 0 !important;
                margin: -1px !important;
                overflow: hidden !important;
                clip: rect(0, 0, 0, 0) !important;
                white-space: nowrap !important;
                border: 0 !important;
            `;
            document.body.appendChild(liveRegion);
        }

        this.liveRegions.set(id, liveRegion);
        return liveRegion;
    }

    /**
     * Setup focus management
     */
    setupFocusManagement() {
        if (!this.options.enableFocusManagement) return;

        // Track focus changes
        document.addEventListener('focusin', (e) => {
            this.handleFocusIn(e);
        });

        document.addEventListener('focusout', (e) => {
            this.handleFocusOut(e);
        });

        // Setup focus trapping for modals
        this.setupFocusTrapping();

        // Setup focus restoration
        this.setupFocusRestoration();
    }

    /**
     * Handle focus in events
     */
    handleFocusIn(e) {
        const element = e.target;

        // Update focus history
        this.focusHistory.push({
            element: element,
            timestamp: Date.now(),
            position: this.getElementPosition(element)
        });

        // Keep history manageable
        if (this.focusHistory.length > 10) {
            this.focusHistory.shift();
        }

        this.currentFocusedElement = element;

        // Announce focus changes for screen readers
        if (this.screenReaderActive) {
            this.announceFocusChange(element);
        }

        // Add visual focus indicator
        if (this.keyboardNavigationActive) {
            element.classList.add('keyboard-focused');
        }

        // Scroll element into view if needed
        this.ensureElementVisible(element);
    }

    /**
     * Handle focus out events
     */
    handleFocusOut(e) {
        const element = e.target;
        element.classList.remove('keyboard-focused');
    }

    /**
     * Setup focus trapping for modals and dialogs
     */
    setupFocusTrapping() {
        this.observeModals();
    }

    /**
     * Create focus trap for element
     */
    createFocusTrap(container) {
        const focusableElements = this.getFocusableElements(container);

        if (focusableElements.length === 0) return null;

        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        const focusTrap = {
            container,
            firstElement,
            lastElement,
            previousFocus: document.activeElement,

            activate: () => {
                // Focus first element
                firstElement.focus();

                // Setup tab trapping
                container.addEventListener('keydown', this.handleTrapTab);
            },

            deactivate: () => {
                container.removeEventListener('keydown', this.handleTrapTab);

                // Restore previous focus
                if (focusTrap.previousFocus && focusTrap.previousFocus.focus) {
                    focusTrap.previousFocus.focus();
                }
            }
        };

        return focusTrap;
    }

    /**
     * Handle tab within focus trap
     */
    handleTrapTab = (e) => {
        if (e.key !== 'Tab') return;

        const trap = this.focusTrap;
        if (!trap) return;

        if (e.shiftKey) {
            // Shift + Tab
            if (document.activeElement === trap.firstElement) {
                e.preventDefault();
                trap.lastElement.focus();
            }
        } else {
            // Tab
            if (document.activeElement === trap.lastElement) {
                e.preventDefault();
                trap.firstElement.focus();
            }
        }
    }

    /**
     * Announce content for screen readers
     */
    announce(message, priority = 'polite', clear = false) {
        if (!this.options.enableScreenReaderSupport || !message) return;

        // Prevent duplicate announcements
        if (message === this.lastAnnouncement && !clear) return;
        this.lastAnnouncement = message;

        const regionId = priority === 'assertive' ? 'urgent-announcements' : 'main-announcements';
        const liveRegion = this.liveRegions.get(regionId);

        if (liveRegion) {
            if (clear) {
                liveRegion.textContent = '';
                setTimeout(() => {
                    liveRegion.textContent = message;
                }, 100);
            } else {
                liveRegion.textContent = message;
            }
        }

        // Store announcement
        this.announcements.push({
            message,
            priority,
            timestamp: Date.now()
        });

        // Keep announcements manageable
        if (this.announcements.length > 50) {
            this.announcements.shift();
        }
    }

    /**
     * Announce status updates
     */
    announceStatus(message) {
        const statusRegion = this.liveRegions.get('status-updates');
        if (statusRegion) {
            statusRegion.textContent = message;
        }
    }

    /**
     * Enhance existing elements with accessibility features
     */
    enhanceExistingElements() {
        this.enhanceButtons();
        this.enhanceLinks();
        this.enhanceFormControls();
        this.enhanceImages();
        this.enhanceTables();
        this.enhanceNavigation();
        this.enhanceModals();
        this.enhanceTooltips();
    }

    /**
     * Enhance buttons with accessibility features
     */
    enhanceButtons() {
        const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');

        buttons.forEach(button => {
            // Add role if missing
            if (!button.getAttribute('role') && button.type !== 'submit' && button.type !== 'reset') {
                button.setAttribute('role', 'button');
            }

            // Add aria-label for icon buttons
            if (this.isIconButton(button) && !button.getAttribute('aria-label')) {
                const iconClass = button.querySelector('[class*="icon"]');
                if (iconClass) {
                    const label = this.generateLabelFromIcon(iconClass);
                    if (label) {
                        button.setAttribute('aria-label', label);
                    }
                }
            }

            // Add loading state support
            this.enhanceButtonLoadingStates(button);
        });
    }

    /**
     * Enhance links with accessibility features
     */
    enhanceLinks() {
        const links = document.querySelectorAll('a');

        links.forEach(link => {
            // Add context for external links
            if (this.isExternalLink(link)) {
                this.addExternalLinkContext(link);
            }

            // Add context for file downloads
            if (this.isFileDownload(link)) {
                this.addDownloadContext(link);
            }

            // Enhance navigation links
            if (link.hasAttribute('data-page')) {
                this.enhanceNavigationLink(link);
            }
        });
    }

    /**
     * Enhance form controls
     */
    enhanceFormControls() {
        const formControls = document.querySelectorAll('input, select, textarea');

        formControls.forEach(control => {
            this.enhanceFormControl(control);
        });

        // Enhance form groups
        const formGroups = document.querySelectorAll('.form-group, .field-group');
        formGroups.forEach(group => {
            this.enhanceFormGroup(group);
        });
    }

    /**
     * Enhance individual form control
     */
    enhanceFormControl(control) {
        // Associate with label if not already
        if (!control.getAttribute('aria-labelledby') && !control.getAttribute('aria-label')) {
            const label = this.findLabelForControl(control);
            if (label && label.id) {
                control.setAttribute('aria-labelledby', label.id);
            }
        }

        // Add required indicator
        if (control.required && !control.getAttribute('aria-required')) {
            control.setAttribute('aria-required', 'true');
        }

        // Add invalid state handling
        if (control.hasAttribute('aria-invalid')) {
            this.enhanceInvalidControl(control);
        }

        // Add autocomplete enhancement
        this.enhanceAutocomplete(control);
    }

    /**
     * Setup high contrast support
     */
    setupHighContrastSupport() {
        if (!this.options.enableHighContrast) return;

        // Create high contrast toggle
        this.createHighContrastToggle();

        // Apply high contrast styles
        if (this.highContrastMode) {
            this.applyHighContrastStyles();
        }
    }

    /**
     * Setup reduced motion support
     */
    setupReducedMotionSupport() {
        if (!this.options.enableReducedMotion) return;

        if (this.reducedMotionMode) {
            this.applyReducedMotionStyles();
        }
    }

    /**
     * Create high contrast toggle
     */
    createHighContrastToggle() {
        const toggle = document.createElement('button');
        toggle.className = 'accessibility-toggle high-contrast-toggle';
        toggle.setAttribute('aria-label', 'Toggle high contrast mode');
        toggle.innerHTML = `
            <span class="toggle-icon">🎨</span>
            <span class="toggle-text">High Contrast</span>
        `;

        toggle.addEventListener('click', () => {
            this.toggleHighContrast();
        });

        this.addToAccessibilityToolbar(toggle);
    }

    /**
     * Toggle high contrast mode
     */
    toggleHighContrast() {
        this.highContrastMode = !this.highContrastMode;
        document.body.classList.toggle('high-contrast', this.highContrastMode);

        if (this.highContrastMode) {
            this.applyHighContrastStyles();
            this.announce('High contrast mode enabled');
        } else {
            this.removeHighContrastStyles();
            this.announce('High contrast mode disabled');
        }

        // Save preference
        localStorage.setItem('accessibility-high-contrast', this.highContrastMode);
    }

    /**
     * Apply high contrast styles
     */
    applyHighContrastStyles() {
        const style = document.createElement('style');
        style.id = 'high-contrast-styles';
        style.textContent = `
            .high-contrast {
                --primary-500: #0000ff;
                --primary-600: #0000cc;
                --success-500: #008000;
                --error-500: #ff0000;
                --warning-500: #ffaa00;
                --neutral-900: #000000;
                --neutral-100: #ffffff;
                --neutral-200: #cccccc;
                --neutral-300: #999999;
                --neutral-600: #666666;
                --neutral-700: #333333;
            }
            
            .high-contrast * {
                border-color: currentColor !important;
                outline: 2px solid transparent !important;
            }
            
            .high-contrast *:focus {
                outline: 3px solid #ff0000 !important;
                outline-offset: 2px !important;
            }
            
            .high-contrast button,
            .high-contrast .btn {
                border: 2px solid currentColor !important;
            }
            
            .high-contrast a {
                text-decoration: underline !important;
            }
        `;

        document.head.appendChild(style);
    }

    /**
     * Apply reduced motion styles
     */
    applyReducedMotionStyles() {
        const style = document.createElement('style');
        style.id = 'reduced-motion-styles';
        style.textContent = `
            .reduced-motion *,
            .reduced-motion *::before,
            .reduced-motion *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
                scroll-behavior: auto !important;
            }
        `;

        document.head.appendChild(style);
    }

    /**
     * Create accessibility toolbar
     */
    createAccessibilityToolbar() {
        const toolbar = document.createElement('div');
        toolbar.className = 'accessibility-toolbar';
        toolbar.setAttribute('role', 'toolbar');
        toolbar.setAttribute('aria-label', 'Accessibility options');

        document.body.appendChild(toolbar);
        return toolbar;
    }

    /**
     * Add element to accessibility toolbar
     */
    addToAccessibilityToolbar(element) {
        let toolbar = document.querySelector('.accessibility-toolbar');
        if (!toolbar) {
            toolbar = this.createAccessibilityToolbar();
        }

        toolbar.appendChild(element);
    }

    /**
     * Show keyboard shortcuts help
     */
    showKeyboardShortcuts() {
        const modal = document.createElement('div');
        modal.className = 'keyboard-shortcuts-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-labelledby', 'shortcuts-title');
        modal.setAttribute('aria-modal', 'true');

        modal.innerHTML = `
            <div class="modal-backdrop"></div>
            <div class="modal-content">
                <div class="modal-header">
                    <h2 id="shortcuts-title">Keyboard Shortcuts</h2>
                    <button class="modal-close" aria-label="Close keyboard shortcuts">×</button>
                </div>
                <div class="modal-body">
                    <div class="shortcuts-section">
                        <h3>Navigation</h3>
                        <ul class="shortcuts-list">
                            <li><kbd>Ctrl</kbd> + <kbd>K</kbd> - Focus search</li>
                            <li><kbd>Ctrl</kbd> + <kbd>B</kbd> - Toggle sidebar</li>
                            <li><kbd>Ctrl</kbd> + <kbd>M</kbd> - Toggle main menu</li>
                            <li><kbd>Alt</kbd> + <kbd>1-9</kbd> - Navigate to sections</li>
                            <li><kbd>F6</kbd> - Cycle between regions</li>
                        </ul>
                    </div>
                    <div class="shortcuts-section">
                        <h3>Actions</h3>
                        <ul class="shortcuts-list">
                            <li><kbd>Enter</kbd> / <kbd>Space</kbd> - Activate button/link</li>
                            <li><kbd>Escape</kbd> - Close modal/dropdown</li>
                            <li><kbd>F2</kbd> - Enter edit mode</li>
                            <li><kbd>F5</kbd> - Refresh content</li>
                        </ul>
                    </div>
                    <div class="shortcuts-section">
                        <h3>Help</h3>
                        <ul class="shortcuts-list">
                            <li><kbd>F1</kbd> / <kbd>Ctrl</kbd> + <kbd>?</kbd> - Show help</li>
                            <li><kbd>Ctrl</kbd> + <kbd>H</kbd> - Show shortcuts</li>
                            <li><kbd>Ctrl</kbd> + <kbd>,</kbd> - Open settings</li>
                        </ul>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary modal-close">Close</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        // Setup focus trap
        this.focusTrap = this.createFocusTrap(modal);
        this.focusTrap.activate();

        // Close handlers
        const closeButtons = modal.querySelectorAll('.modal-close');
        closeButtons.forEach(button => {
            button.addEventListener('click', () => {
                this.closeKeyboardShortcuts(modal);
            });
        });

        modal.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeKeyboardShortcuts(modal);
            }
        });

        this.announce('Keyboard shortcuts dialog opened');
    }

    /**
     * Close keyboard shortcuts modal
     */
    closeKeyboardShortcuts(modal) {
        if (this.focusTrap) {
            this.focusTrap.deactivate();
            this.focusTrap = null;
        }

        modal.remove();
        this.announce('Keyboard shortcuts dialog closed');
    }

    /**
     * Update navigable elements list
     */
    updateNavigableElements() {
        this.navigableElements = this.getFocusableElements(document.body);
    }

    /**
     * Get all focusable elements in container
     */
    getFocusableElements(container) {
        const selector = [
            'a[href]',
            'button:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            'textarea:not([disabled])',
            '[tabindex]:not([tabindex="-1"])',
            '[contenteditable="true"]'
        ].join(', ');

        return Array.from(container.querySelectorAll(selector))
            .filter(element => this.isVisible(element) && !element.hasAttribute('disabled'));
    }

    /**
     * Check if element is visible
     */
    isVisible(element) {
        const style = window.getComputedStyle(element);
        return style.display !== 'none' &&
            style.visibility !== 'hidden' &&
            style.opacity !== '0' &&
            element.offsetParent !== null;
    }

    /**
     * Observe content changes for accessibility updates
     */
    observeContentChanges() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                if (mutation.type === 'childList') {
                    mutation.addedNodes.forEach(node => {
                        if (node.nodeType === Node.ELEMENT_NODE) {
                            this.enhanceNewElement(node);
                        }
                    });
                }
            });
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
    }

    /**
     * Enhance newly added elements
     */
    enhanceNewElement(element) {
        // Update navigable elements
        this.updateNavigableElements();

        // Enhance the new element
        if (element.matches('button')) {
            this.enhanceButtons();
        } else if (element.matches('a')) {
            this.enhanceLinks();
        } else if (element.matches('input, select, textarea')) {
            this.enhanceFormControls();
        }

        // Check for modal
        if (element.matches('.modal, [role="dialog"]')) {
            this.enhanceModal(element);
        }
    }

    /**
     * Focus target element by ID
     */
    focusTarget(targetId) {
        const target = document.getElementById(targetId);
        if (target) {
            target.focus();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            this.announce(`Navigated to ${this.getElementDescription(target)}`);
        }
    }

    /**
     * Focus search input
     */
    focusSearch() {
        const searchInput = document.getElementById('global-search') ||
            document.querySelector('input[type="search"]') ||
            document.querySelector('.search-input');

        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }

    /**
     * Get element description for announcements
     */
    getElementDescription(element) {
        const tagName = element.tagName.toLowerCase();
        const role = element.getAttribute('role');
        const label = element.getAttribute('aria-label') ||
            element.getAttribute('alt') ||
            element.textContent?.trim() ||
            element.getAttribute('title');

        if (label) {
            return `${role || tagName}: ${label}`;
        }

        return role || tagName;
    }

    /**
     * Get accessibility metrics
     */
    getAccessibilityMetrics() {
        return {
            screenReaderActive: this.screenReaderActive,
            keyboardNavigationActive: this.keyboardNavigationActive,
            highContrastMode: this.highContrastMode,
            reducedMotionMode: this.reducedMotionMode,
            focusHistoryLength: this.focusHistory.length,
            announcementsCount: this.announcements.length,
            navigableElementsCount: this.navigableElements.length,
            liveRegionsCount: this.liveRegions.size,
            skipLinksCount: this.skipLinks.length
        };
    }

    /**
     * Generate accessibility report
     */
    generateAccessibilityReport() {
        const issues = [];

        // Check for missing alt text
        const images = document.querySelectorAll('img:not([alt])');
        if (images.length > 0) {
            issues.push(`${images.length} images missing alt text`);
        }

        // Check for missing form labels
        const unlabeledInputs = document.querySelectorAll('input:not([aria-label]):not([aria-labelledby])');
        if (unlabeledInputs.length > 0) {
            issues.push(`${unlabeledInputs.length} form controls missing labels`);
        }

        // Check for missing heading structure
        const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
        if (headings.length === 0) {
            issues.push('No heading structure found');
        }

        // Check for missing landmarks
        const landmarks = document.querySelectorAll('main, nav, aside, header, footer, [role="main"], [role="navigation"], [role="complementary"], [role="banner"], [role="contentinfo"]');
        if (landmarks.length === 0) {
            issues.push('No ARIA landmarks found');
        }

        return {
            issues,
            metrics: this.getAccessibilityMetrics(),
            timestamp: new Date().toISOString()
        };
    }

    /**
     * Helper methods for element classification
     */
    isIconButton(button) {
        return button.querySelector('svg, [class*="icon"], i[class*="fa"]') &&
            !button.textContent.trim();
    }

    isExternalLink(link) {
        return link.hostname && link.hostname !== window.location.hostname;
    }

    isFileDownload(link) {
        const href = link.getAttribute('href') || '';
        const downloadExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip', '.csv'];
        return downloadExtensions.some(ext => href.toLowerCase().includes(ext)) ||
            link.hasAttribute('download');
    }

    getElementPosition(element) {
        const rect = element.getBoundingClientRect();
        return {
            x: rect.left + window.scrollX,
            y: rect.top + window.scrollY,
            width: rect.width,
            height: rect.height
        };
    }

    ensureElementVisible(element) {
        const rect = element.getBoundingClientRect();
        const isVisible = rect.top >= 0 && rect.left >= 0 &&
            rect.bottom <= window.innerHeight &&
            rect.right <= window.innerWidth;

        if (!isVisible) {
            element.scrollIntoView({
                behavior: this.reducedMotionMode ? 'auto' : 'smooth',
                block: 'nearest',
                inline: 'nearest'
            });
        }
    }

    /**
     * Destroy accessibility manager
     */
    destroy() {
        // Remove event listeners
        // Clean up live regions
        this.liveRegions.forEach(region => {
            if (region.parentNode) {
                region.parentNode.removeChild(region);
            }
        });

        // Remove skip links
        const skipLinksContainer = document.querySelector('.skip-links');
        if (skipLinksContainer) {
            skipLinksContainer.remove();
        }

        // Remove accessibility toolbar
        const toolbar = document.querySelector('.accessibility-toolbar');
        if (toolbar) {
            toolbar.remove();
        }

        // Deactivate focus trap
        if (this.focusTrap) {
            this.focusTrap.deactivate();
        }

        console.log('[ACCESSIBILITY] Enhanced Accessibility Manager destroyed');
    }
}

// Export for use in other modules
export default AccessibilityManager;
