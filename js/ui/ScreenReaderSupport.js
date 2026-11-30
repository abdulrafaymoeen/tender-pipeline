/**
 * Screen Reader Support Module
 * Advanced screen reader support and ARIA enhancements
 */

export class ScreenReaderSupport {
    constructor(accessibilityManager) {
        this.accessibilityManager = accessibilityManager;
        this.liveRegions = new Map();
        this.ariaDescriptions = new Map();
        this.dynamicContent = new Map();
        this.announcements = [];
        this.lastFocusedElement = null;

        this.init();
    }

    /**
     * Initialize screen reader support
     */
    init() {
        console.log('[ACCESSIBILITY] Initializing Screen Reader Support');

        this.createLiveRegions();
        this.enhanceARIALabels();
        this.setupDynamicContentSupport();
        this.setupFormSupport();
        this.setupNavigationSupport();
        this.setupModalSupport();
        this.setupTableSupport();
        this.setupListSupport();
        this.setupButtonSupport();
        this.setupLinkSupport();
        this.observeContentChanges();

        console.log('[ACCESSIBILITY] Screen Reader Support initialized');
    }

    /**
     * Create comprehensive live regions
     */
    createLiveRegions() {
        const regions = [
            { id: 'sr-main-announcements', politeness: 'polite', atomic: true },
            { id: 'sr-urgent-announcements', politeness: 'assertive', atomic: true },
            { id: 'sr-status-updates', politeness: 'polite', atomic: false },
            { id: 'sr-navigation-updates', politeness: 'polite', atomic: true },
            { id: 'sr-form-feedback', politeness: 'assertive', atomic: true },
            { id: 'sr-loading-updates', politeness: 'polite', atomic: false },
            { id: 'sr-error-announcements', politeness: 'assertive', atomic: true },
            { id: 'sr-success-announcements', politeness: 'polite', atomic: true }
        ];

        regions.forEach(region => {
            this.createLiveRegion(region.id, region.politeness, region.atomic);
        });
    }

    /**
     * Create individual live region
     */
    createLiveRegion(id, politeness = 'polite', atomic = true) {
        let region = document.getElementById(id);

        if (!region) {
            region = document.createElement('div');
            region.id = id;
            region.setAttribute('aria-live', politeness);
            region.setAttribute('aria-atomic', atomic.toString());
            region.setAttribute('aria-relevant', 'additions text');
            region.className = 'sr-only live-region';

            // Screen reader only styles
            region.style.cssText = `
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

            document.body.appendChild(region);
        }

        this.liveRegions.set(id, region);
        return region;
    }

    /**
     * Enhance ARIA labels throughout the application
     */
    enhanceARIALabels() {
        this.enhanceButtons();
        this.enhanceLinks();
        this.enhanceImages();
        this.enhanceFormControls();
        this.enhanceHeadings();
        this.enhanceLandmarks();
        this.enhanceInteractiveElements();
    }

    /**
     * Enhance buttons with comprehensive ARIA support
     */
    enhanceButtons() {
        const buttons = document.querySelectorAll('button, [role="button"]');

        buttons.forEach(button => {
            // Add role if missing
            if (!button.getAttribute('role') && button.tagName !== 'BUTTON') {
                button.setAttribute('role', 'button');
            }

            // Enhance icon buttons
            if (this.isIconOnlyButton(button)) {
                this.enhanceIconButton(button);
            }

            // Add expanded state for dropdown buttons
            if (this.isDropdownButton(button)) {
                this.enhanceDropdownButton(button);
            }

            // Add pressed state for toggle buttons
            if (this.isToggleButton(button)) {
                this.enhanceToggleButton(button);
            }

            // Add loading state support
            this.enhanceButtonLoadingState(button);

            // Add description for complex buttons
            this.addButtonDescription(button);
        });
    }

    /**
     * Enhance icon-only buttons
     */
    enhanceIconButton(button) {
        if (!button.getAttribute('aria-label') && !button.getAttribute('aria-labelledby')) {
            const icon = button.querySelector('[class*="icon"], svg, i[class*="fa"]');

            if (icon) {
                const label = this.generateIconLabel(icon);
                if (label) {
                    button.setAttribute('aria-label', label);
                }
            }

            // Fallback based on button context
            if (!button.getAttribute('aria-label')) {
                const contextLabel = this.getButtonContextLabel(button);
                if (contextLabel) {
                    button.setAttribute('aria-label', contextLabel);
                }
            }
        }
    }

    /**
     * Generate label from icon
     */
    generateIconLabel(icon) {
        const iconMap = {
            'search': 'Search',
            'close': 'Close',
            'menu': 'Menu',
            'hamburger': 'Menu',
            'edit': 'Edit',
            'delete': 'Delete',
            'trash': 'Delete',
            'save': 'Save',
            'download': 'Download',
            'upload': 'Upload',
            'refresh': 'Refresh',
            'reload': 'Reload',
            'settings': 'Settings',
            'config': 'Settings',
            'user': 'User profile',
            'profile': 'User profile',
            'logout': 'Logout',
            'login': 'Login',
            'home': 'Home',
            'back': 'Go back',
            'forward': 'Go forward',
            'next': 'Next',
            'previous': 'Previous',
            'prev': 'Previous',
            'up': 'Move up',
            'down': 'Move down',
            'left': 'Move left',
            'right': 'Move right',
            'expand': 'Expand',
            'collapse': 'Collapse',
            'minimize': 'Minimize',
            'maximize': 'Maximize',
            'play': 'Play',
            'pause': 'Pause',
            'stop': 'Stop',
            'mute': 'Mute',
            'unmute': 'Unmute',
            'volume': 'Volume',
            'fullscreen': 'Fullscreen',
            'info': 'Information',
            'help': 'Help',
            'question': 'Help',
            'warning': 'Warning',
            'error': 'Error',
            'success': 'Success',
            'check': 'Success',
            'cross': 'Error',
            'x': 'Close',
            'plus': 'Add',
            'add': 'Add',
            'minus': 'Remove',
            'remove': 'Remove',
            'filter': 'Filter',
            'sort': 'Sort',
            'calendar': 'Calendar',
            'clock': 'Time',
            'time': 'Time',
            'date': 'Date',
            'location': 'Location',
            'map': 'Map',
            'phone': 'Phone',
            'email': 'Email',
            'mail': 'Email',
            'link': 'Link',
            'share': 'Share',
            'print': 'Print',
            'copy': 'Copy',
            'paste': 'Paste',
            'cut': 'Cut',
            'undo': 'Undo',
            'redo': 'Redo',
            'bold': 'Bold',
            'italic': 'Italic',
            'underline': 'Underline',
            'align': 'Align',
            'justify': 'Justify',
            'list': 'List',
            'bullet': 'Bullet list',
            'number': 'Numbered list',
            'quote': 'Quote',
            'code': 'Code',
            'image': 'Image',
            'video': 'Video',
            'audio': 'Audio',
            'file': 'File',
            'folder': 'Folder',
            'document': 'Document',
            'pdf': 'PDF document',
            'excel': 'Excel document',
            'word': 'Word document',
            'powerpoint': 'PowerPoint document',
            'zip': 'Archive file',
            'star': 'Favorite',
            'heart': 'Like',
            'bookmark': 'Bookmark',
            'flag': 'Flag',
            'tag': 'Tag',
            'category': 'Category',
            'archive': 'Archive',
            'dashboard': 'Dashboard',
            'analytics': 'Analytics',
            'chart': 'Chart',
            'graph': 'Graph',
            'table': 'Table',
            'grid': 'Grid view',
            'list-view': 'List view',
            'card': 'Card view',
            'view': 'View',
            'eye': 'View',
            'hide': 'Hide',
            'show': 'Show',
            'visible': 'Show',
            'invisible': 'Hide'
        };

        // Check class names for icon matches
        const classList = Array.from(icon.classList);
        for (const className of classList) {
            const lowerClass = className.toLowerCase();
            for (const [key, label] of Object.entries(iconMap)) {
                if (lowerClass.includes(key)) {
                    return label;
                }
            }
        }

        // Check SVG title or aria-label
        if (icon.tagName === 'SVG') {
            const title = icon.querySelector('title');
            if (title) return title.textContent;

            const ariaLabel = icon.getAttribute('aria-label');
            if (ariaLabel) return ariaLabel;
        }

        return null;
    }

    /**
     * Get button context label
     */
    getButtonContextLabel(button) {
        // Check nearby text
        const parent = button.parentElement;
        const siblings = Array.from(parent.children);

        // Look for adjacent text
        const buttonIndex = siblings.indexOf(button);

        // Check previous sibling
        if (buttonIndex > 0) {
            const prevSibling = siblings[buttonIndex - 1];
            if (prevSibling.textContent?.trim()) {
                return prevSibling.textContent.trim();
            }
        }

        // Check next sibling
        if (buttonIndex < siblings.length - 1) {
            const nextSibling = siblings[buttonIndex + 1];
            if (nextSibling.textContent?.trim()) {
                return nextSibling.textContent.trim();
            }
        }

        // Check parent context
        const parentText = parent.textContent?.trim();
        if (parentText && parentText.length < 50) {
            return parentText;
        }

        // Check data attributes
        const dataLabel = button.getAttribute('data-label') ||
            button.getAttribute('data-title') ||
            button.getAttribute('title');

        if (dataLabel) return dataLabel;

        return null;
    }

    /**
     * Enhance dropdown buttons
     */
    enhanceDropdownButton(button) {
        if (!button.hasAttribute('aria-expanded')) {
            button.setAttribute('aria-expanded', 'false');
        }

        if (!button.hasAttribute('aria-haspopup')) {
            button.setAttribute('aria-haspopup', 'true');
        }

        // Add controls relationship
        const dropdown = this.findDropdownForButton(button);
        if (dropdown && !button.hasAttribute('aria-controls')) {
            if (!dropdown.id) {
                dropdown.id = `dropdown-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            }
            button.setAttribute('aria-controls', dropdown.id);
        }
    }

    /**
     * Enhance toggle buttons
     */
    enhanceToggleButton(button) {
        if (!button.hasAttribute('aria-pressed')) {
            button.setAttribute('aria-pressed', 'false');
        }

        // Add toggle description
        const description = this.getToggleDescription(button);
        if (description) {
            this.addElementDescription(button, description);
        }
    }

    /**
     * Enhance button loading states
     */
    enhanceButtonLoadingState(button) {
        // Monitor for loading states
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                if (mutation.type === 'attributes' &&
                    (mutation.attributeName === 'disabled' ||
                        mutation.attributeName === 'aria-busy' ||
                        mutation.attributeName === 'data-loading')) {

                    this.updateButtonLoadingAnnouncement(button);
                }
            });
        });

        observer.observe(button, {
            attributes: true,
            attributeFilter: ['disabled', 'aria-busy', 'data-loading']
        });
    }

    /**
     * Add button description
     */
    addButtonDescription(button) {
        // Skip if already has description
        if (button.hasAttribute('aria-describedby')) return;

        const description = this.generateButtonDescription(button);
        if (description) {
            this.addElementDescription(button, description);
        }
    }

    /**
     * Generate button description
     */
    generateButtonDescription(button) {
        const descriptions = [];

        // Add keyboard shortcut if available
        const shortcut = this.getButtonShortcut(button);
        if (shortcut) {
            descriptions.push(`Keyboard shortcut: ${shortcut}`);
        }

        // Add context information
        const context = this.getButtonContext(button);
        if (context) {
            descriptions.push(context);
        }

        // Add state information
        const state = this.getButtonState(button);
        if (state) {
            descriptions.push(state);
        }

        return descriptions.length > 0 ? descriptions.join('. ') : null;
    }

    /**
     * Enhance links with ARIA support
     */
    enhanceLinks() {
        const links = document.querySelectorAll('a');

        links.forEach(link => {
            // Enhance external links
            if (this.isExternalLink(link)) {
                this.enhanceExternalLink(link);
            }

            // Enhance download links
            if (this.isDownloadLink(link)) {
                this.enhanceDownloadLink(link);
            }

            // Enhance navigation links
            if (this.isNavigationLink(link)) {
                this.enhanceNavigationLink(link);
            }

            // Add description for complex links
            this.addLinkDescription(link);
        });
    }

    /**
     * Enhance external links
     */
    enhanceExternalLink(link) {
        const currentLabel = link.getAttribute('aria-label') || link.textContent?.trim();
        if (currentLabel && !currentLabel.includes('external')) {
            link.setAttribute('aria-label', `${currentLabel} (opens in new tab)`);
        }

        // Add description
        this.addElementDescription(link, 'External link, opens in new tab');
    }

    /**
     * Enhance download links
     */
    enhanceDownloadLink(link) {
        const href = link.getAttribute('href') || '';
        const filename = href.split('/').pop();
        const extension = filename.split('.').pop()?.toUpperCase();

        if (extension) {
            const currentLabel = link.getAttribute('aria-label') || link.textContent?.trim();
            if (currentLabel && !currentLabel.includes('download')) {
                link.setAttribute('aria-label', `${currentLabel} (download ${extension} file)`);
            }
        }
    }

    /**
     * Setup dynamic content support
     */
    setupDynamicContentSupport() {
        // Monitor for content changes
        this.observeContentChanges();

        // Setup loading state announcements
        this.setupLoadingAnnouncements();

        // Setup error announcements
        this.setupErrorAnnouncements();

        // Setup success announcements
        this.setupSuccessAnnouncements();
    }

    /**
     * Setup loading announcements
     */
    setupLoadingAnnouncements() {
        document.addEventListener('loadingstart', (e) => {
            this.announceLoading(e.detail);
        });

        document.addEventListener('loadingend', (e) => {
            this.announceLoadingComplete(e.detail);
        });
    }

    /**
     * Announce loading state
     */
    announceLoading(details) {
        const { context, message } = details || {};
        const announcement = message || `Loading ${context || 'content'}...`;

        this.announce(announcement, 'polite', 'sr-loading-updates');
    }

    /**
     * Announce loading complete
     */
    announceLoadingComplete(details) {
        const { context, message, count } = details || {};

        let announcement = message;
        if (!announcement) {
            if (count !== undefined) {
                announcement = `Loaded ${count} ${context || 'items'}`;
            } else {
                announcement = `${context || 'Content'} loaded successfully`;
            }
        }

        this.announce(announcement, 'polite', 'sr-loading-updates');
    }

    /**
     * Setup form support
     */
    setupFormSupport() {
        this.enhanceFormControls();
        this.setupFormValidation();
        this.setupFormSubmission();
    }

    /**
     * Enhance form controls
     */
    enhanceFormControls() {
        const controls = document.querySelectorAll('input, select, textarea');

        controls.forEach(control => {
            this.enhanceFormControl(control);
        });
    }

    /**
     * Enhance individual form control
     */
    enhanceFormControl(control) {
        // Ensure proper labeling
        this.ensureFormControlLabel(control);

        // Add descriptions
        this.addFormControlDescription(control);

        // Setup validation support
        this.setupControlValidation(control);

        // Add autocomplete enhancement
        this.enhanceControlAutocomplete(control);
    }

    /**
     * Ensure form control has proper label
     */
    ensureFormControlLabel(control) {
        if (control.hasAttribute('aria-label') || control.hasAttribute('aria-labelledby')) {
            return;
        }

        // Find associated label
        const label = this.findLabelForControl(control);
        if (label) {
            if (!label.id) {
                label.id = `label-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            }
            control.setAttribute('aria-labelledby', label.id);
            return;
        }

        // Generate label from context
        const contextLabel = this.generateControlLabel(control);
        if (contextLabel) {
            control.setAttribute('aria-label', contextLabel);
        }
    }

    /**
     * Find label for form control
     */
    findLabelForControl(control) {
        // Check for explicit label association
        if (control.id) {
            const label = document.querySelector(`label[for="${control.id}"]`);
            if (label) return label;
        }

        // Check for implicit label association
        const label = control.closest('label');
        if (label) return label;

        // Check for adjacent label
        const parent = control.parentElement;
        const label2 = parent.querySelector('label');
        if (label2) return label2;

        return null;
    }

    /**
     * Generate control label from context
     */
    generateControlLabel(control) {
        const name = control.getAttribute('name');
        const placeholder = control.getAttribute('placeholder');
        const title = control.getAttribute('title');

        // Use name attribute as fallback
        if (name) {
            return this.humanizeString(name);
        }

        // Use placeholder if appropriate
        if (placeholder && placeholder.length < 50) {
            return placeholder;
        }

        // Use title
        if (title) {
            return title;
        }

        return null;
    }

    /**
     * Humanize string (convert camelCase, snake_case to readable text)
     */
    humanizeString(str) {
        return str
            .replace(/([A-Z])/g, ' $1') // camelCase
            .replace(/[_-]/g, ' ') // snake_case, kebab-case
            .replace(/\b\w/g, l => l.toUpperCase()) // capitalize
            .trim();
    }

    /**
     * Setup navigation support
     */
    setupNavigationSupport() {
        // Announce page navigation
        this.setupPageNavigation();

        // Announce section navigation
        this.setupSectionNavigation();

        // Enhance navigation landmarks
        this.enhanceNavigationLandmarks();
    }

    /**
     * Setup page navigation announcements
     */
    setupPageNavigation() {
        // Listen for page changes
        document.addEventListener('pagechange', (e) => {
            this.announcePageChange(e.detail);
        });

        // Monitor URL changes
        let currentPath = window.location.pathname;
        setInterval(() => {
            if (window.location.pathname !== currentPath) {
                currentPath = window.location.pathname;
                this.announcePageChange({ path: currentPath });
            }
        }, 1000);
    }

    /**
     * Announce page change
     */
    announcePageChange(details) {
        const { title, path, section } = details || {};

        const pageTitle = title || document.title || 'New page';
        const announcement = `Navigated to ${pageTitle}`;

        this.announce(announcement, 'polite', 'sr-navigation-updates');

        // Also announce main heading
        setTimeout(() => {
            const mainHeading = document.querySelector('h1');
            if (mainHeading) {
                this.announce(`Page heading: ${mainHeading.textContent}`, 'polite', 'sr-navigation-updates');
            }
        }, 500);
    }

    /**
     * Enhance navigation landmarks
     */
    enhanceNavigationLandmarks() {
        // Enhance main content area
        let main = document.querySelector('main');
        if (!main) {
            main = document.getElementById('main-content');
        }
        if (main && !main.getAttribute('aria-label')) {
            main.setAttribute('aria-label', 'Main content');
        }

        // Enhance navigation areas
        const navs = document.querySelectorAll('nav');
        navs.forEach((nav, index) => {
            if (!nav.getAttribute('aria-label') && !nav.getAttribute('aria-labelledby')) {
                const contextLabel = this.getNavigationLabel(nav, index);
                if (contextLabel) {
                    nav.setAttribute('aria-label', contextLabel);
                }
            }
        });

        // Enhance complementary areas
        const asides = document.querySelectorAll('aside');
        asides.forEach((aside, index) => {
            if (!aside.getAttribute('aria-label') && !aside.getAttribute('aria-labelledby')) {
                aside.setAttribute('aria-label', `Sidebar ${index + 1}`);
            }
        });
    }

    /**
     * Get navigation label
     */
    getNavigationLabel(nav, index) {
        // Check for common navigation types
        if (nav.classList.contains('breadcrumb')) return 'Breadcrumb navigation';
        if (nav.classList.contains('pagination')) return 'Pagination navigation';
        if (nav.classList.contains('tabs')) return 'Tab navigation';
        if (nav.classList.contains('sidebar')) return 'Sidebar navigation';
        if (nav.classList.contains('header')) return 'Header navigation';
        if (nav.classList.contains('footer')) return 'Footer navigation';
        if (nav.classList.contains('main')) return 'Main navigation';
        if (nav.classList.contains('primary')) return 'Primary navigation';
        if (nav.classList.contains('secondary')) return 'Secondary navigation';

        // Check parent context
        const parent = nav.parentElement;
        if (parent.classList.contains('header')) return 'Header navigation';
        if (parent.classList.contains('footer')) return 'Footer navigation';
        if (parent.classList.contains('sidebar')) return 'Sidebar navigation';

        // Default
        return index === 0 ? 'Main navigation' : `Navigation ${index + 1}`;
    }

    /**
     * Announce content to screen readers
     */
    announce(message, priority = 'polite', regionId = 'sr-main-announcements') {
        if (!message) return;

        const region = this.liveRegions.get(regionId);
        if (!region) return;

        // Clear and set message
        region.textContent = '';
        setTimeout(() => {
            region.textContent = message;
        }, 100);

        // Store announcement
        this.announcements.push({
            message,
            priority,
            regionId,
            timestamp: Date.now()
        });

        // Keep announcements manageable
        if (this.announcements.length > 100) {
            this.announcements.shift();
        }

        console.log(`[SCREEN READER] ${priority.toUpperCase()}: ${message}`);
    }

    /**
     * Add element description
     */
    addElementDescription(element, description) {
        if (!description) return;

        const descId = `desc-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

        const descElement = document.createElement('div');
        descElement.id = descId;
        descElement.className = 'sr-only';
        descElement.textContent = description;
        descElement.style.cssText = `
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

        element.parentNode.insertBefore(descElement, element.nextSibling);

        const existingDescribedBy = element.getAttribute('aria-describedby');
        const newDescribedBy = existingDescribedBy ?
            `${existingDescribedBy} ${descId}` : descId;

        element.setAttribute('aria-describedby', newDescribedBy);

        this.ariaDescriptions.set(element, descElement);
    }

    /**
     * Observe content changes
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
     * Enhance newly added element
     */
    enhanceNewElement(element) {
        // Enhance based on element type
        if (element.matches('button, [role="button"]')) {
            this.enhanceButtons();
        } else if (element.matches('a')) {
            this.enhanceLinks();
        } else if (element.matches('input, select, textarea')) {
            this.enhanceFormControls();
        } else if (element.matches('img')) {
            this.enhanceImages();
        }

        // Check for complex components
        if (element.matches('.modal, [role="dialog"]')) {
            this.enhanceModal(element);
        } else if (element.matches('table')) {
            this.enhanceTable(element);
        } else if (element.matches('[role="list"], ol, ul')) {
            this.enhanceList(element);
        }
    }

    /**
     * Helper methods for element classification
     */
    isIconOnlyButton(button) {
        const hasIcon = button.querySelector('svg, [class*="icon"], i[class*="fa"]');
        const hasText = button.textContent?.trim().length > 0;
        return hasIcon && !hasText;
    }

    isDropdownButton(button) {
        return button.hasAttribute('data-dropdown') ||
            button.classList.contains('dropdown-toggle') ||
            button.nextElementSibling?.classList.contains('dropdown-menu');
    }

    isToggleButton(button) {
        return button.hasAttribute('data-toggle') ||
            button.classList.contains('toggle') ||
            button.type === 'checkbox';
    }

    isExternalLink(link) {
        return link.hostname && link.hostname !== window.location.hostname;
    }

    isDownloadLink(link) {
        const href = link.getAttribute('href') || '';
        const downloadExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.zip', '.csv'];
        return downloadExtensions.some(ext => href.toLowerCase().includes(ext)) ||
            link.hasAttribute('download');
    }

    isNavigationLink(link) {
        return link.hasAttribute('data-page') ||
            link.closest('nav') ||
            link.classList.contains('nav-link');
    }

    /**
     * Get screen reader metrics
     */
    getScreenReaderMetrics() {
        return {
            liveRegionsCount: this.liveRegions.size,
            ariaDescriptionsCount: this.ariaDescriptions.size,
            announcementsCount: this.announcements.length,
            enhancedElementsCount: this.getEnhancedElementsCount()
        };
    }

    /**
     * Get count of enhanced elements
     */
    getEnhancedElementsCount() {
        const selectors = [
            'button[aria-label]',
            'a[aria-label]',
            'img[alt]',
            'input[aria-labelledby]',
            '[aria-describedby]',
            '[role]'
        ];

        return selectors.reduce((count, selector) => {
            return count + document.querySelectorAll(selector).length;
        }, 0);
    }

    /**
     * Destroy screen reader support
     */
    destroy() {
        // Remove live regions
        this.liveRegions.forEach(region => {
            if (region.parentNode) {
                region.parentNode.removeChild(region);
            }
        });

        // Remove aria descriptions
        this.ariaDescriptions.forEach(desc => {
            if (desc.parentNode) {
                desc.parentNode.removeChild(desc);
            }
        });

        this.liveRegions.clear();
        this.ariaDescriptions.clear();
        this.announcements = [];

        console.log('[ACCESSIBILITY] Screen Reader Support destroyed');
    }
}

export default ScreenReaderSupport;
