/**
 * UI Manager - Handles all user interface interactions and state
 */

import AccessibilityManager from './AccessibilityManager.js';
import KeyboardNavigationHelper from './KeyboardNavigationHelper.js';
import ScreenReaderSupport from './ScreenReaderSupport.js';

export class UIManager {
    constructor(options = {}) {
        this.dataManager = options.dataManager;
        this.toastManager = options.toastManager;

        // Initialize accessibility features
        this.accessibilityManager = null;
        this.keyboardNavigation = null;
        this.screenReaderSupport = null;

        this.state = {
            leftSidebarCollapsed: false,
            rightSidebarCollapsed: false,
            currentView: 'table',
            selectedTenders: new Set(),
            filters: {
                search: '',
                stage: 'all',
                sector: [],
                valueMin: null,
                valueMax: null,
                deadlineFrom: null,
                deadlineTo: null
            },
            sorting: {
                field: 'deadline',
                direction: 'asc'
            },
            pagination: {
                page: 1,
                size: 25,
                total: 0
            }
        };

        this.modals = new Map();
        this.eventHandlers = new Map();

        // Initialize accessibility immediately
        this.initializeAccessibility();
    }

    /**
     * Initialize accessibility features
     */
    initializeAccessibility() {
        try {
            // Initialize accessibility manager
            this.accessibilityManager = new AccessibilityManager({
                enableKeyboardNavigation: true,
                enableScreenReaderSupport: true,
                enableFocusManagement: true,
                enableAriaLive: true,
                enableSkipLinks: true,
                enableHighContrast: true,
                enableReducedMotion: true,
                announcePageChanges: true,
                keyboardShortcuts: true,
                focusVisible: true
            });

            // Initialize keyboard navigation helper
            this.keyboardNavigation = new KeyboardNavigationHelper(this.accessibilityManager);

            // Initialize screen reader support
            this.screenReaderSupport = new ScreenReaderSupport(this.accessibilityManager);

            console.log('[UI] Accessibility features initialized');
        } catch (error) {
            console.error('[UI] Failed to initialize accessibility features:', error);
        }
    }

    /**
     * Initialize the UI Manager
     */
    async initialize() {
        console.log('[UI] Initializing UI Manager...');

        // Initialize modal management
        this.initializeModals();

        // Initialize sidebar management
        this.initializeSidebars();

        // Initialize keyboard shortcuts
        this.initializeKeyboardShortcuts();

        // Initialize theme management
        this.initializeTheme();

        // Enhance accessibility features after DOM is ready
        this.enhanceAccessibilityFeatures();

        // Load user preferences
        await this.loadUserPreferences();

        console.log('[SUCCESS] UI Manager initialized');
    }

    /**
     * Enhance accessibility features after DOM initialization
     */
    enhanceAccessibilityFeatures() {
        try {
            // Enhance navigation landmarks
            this.enhanceNavigationLandmarks();

            // Add main content region
            this.addMainContentRegion();

            // Enhance form accessibility
            this.enhanceFormAccessibility();

            // Add accessibility announcements for dynamic content
            this.setupAccessibilityAnnouncements();

            console.log('[UI] Accessibility enhancements applied');
        } catch (error) {
            console.error('[UI] Failed to enhance accessibility features:', error);
        }
    }

    /**
     * Enhance navigation landmarks
     */
    enhanceNavigationLandmarks() {
        // Enhance header
        const header = document.querySelector('header, .header');
        if (header) {
            header.setAttribute('role', 'banner');
            if (!header.getAttribute('aria-label')) {
                header.setAttribute('aria-label', 'Site header');
            }
        }

        // Enhance main navigation
        const nav = document.querySelector('nav, .navigation, .main-nav');
        if (nav) {
            nav.setAttribute('role', 'navigation');
            if (!nav.getAttribute('aria-label')) {
                nav.setAttribute('aria-label', 'Main navigation');
            }
        }

        // Enhance footer
        const footer = document.querySelector('footer, .footer');
        if (footer) {
            footer.setAttribute('role', 'contentinfo');
            if (!footer.getAttribute('aria-label')) {
                footer.setAttribute('aria-label', 'Site footer');
            }
        }

        // Enhance sidebar
        const sidebar = document.querySelector('.sidebar, aside');
        if (sidebar) {
            sidebar.setAttribute('role', 'complementary');
            if (!sidebar.getAttribute('aria-label')) {
                sidebar.setAttribute('aria-label', 'Sidebar');
            }
        }
    }

    /**
     * Add main content region
     */
    addMainContentRegion() {
        let main = document.querySelector('main');
        if (!main) {
            // Find likely main content area
            const candidates = [
                document.getElementById('main-content'),
                document.querySelector('.main-content'),
                document.querySelector('.content'),
                document.querySelector('.app-content')
            ];

            main = candidates.find(el => el !== null);

            if (main) {
                main.setAttribute('role', 'main');
                main.setAttribute('id', 'main-content');
            } else {
                // Create main content wrapper if needed
                const contentArea = document.querySelector('.content-area, .app-main');
                if (contentArea && !contentArea.closest('main')) {
                    contentArea.setAttribute('role', 'main');
                    contentArea.setAttribute('id', 'main-content');
                    contentArea.setAttribute('aria-label', 'Main content');
                }
            }
        }

        if (main && !main.getAttribute('aria-label')) {
            main.setAttribute('aria-label', 'Main content');
        }
    }

    /**
     * Enhance form accessibility
     */
    enhanceFormAccessibility() {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            // Add form role if not present
            if (!form.getAttribute('role')) {
                form.setAttribute('role', 'form');
            }

            // Add form name or description
            if (!form.getAttribute('aria-label') && !form.getAttribute('aria-labelledby')) {
                const heading = form.querySelector('h1, h2, h3, h4, h5, h6');
                if (heading && heading.id) {
                    form.setAttribute('aria-labelledby', heading.id);
                } else if (heading) {
                    const headingId = `form-heading-${Date.now()}`;
                    heading.id = headingId;
                    form.setAttribute('aria-labelledby', headingId);
                }
            }
        });
    }

    /**
     * Setup accessibility announcements
     */
    setupAccessibilityAnnouncements() {
        // Announce when new content loads
        document.addEventListener('contentloaded', (e) => {
            if (this.accessibilityManager) {
                this.accessibilityManager.announce('New content loaded');
            }
        });

        // Announce filter changes
        document.addEventListener('filterchange', (e) => {
            if (this.accessibilityManager) {
                const { count, type } = e.detail || {};
                this.accessibilityManager.announce(
                    `Showing ${count || 'updated'} ${type || 'results'}`
                );
            }
        });

        // Announce page navigation
        document.addEventListener('pagechange', (e) => {
            if (this.accessibilityManager) {
                const { page } = e.detail || {};
                this.accessibilityManager.announce(`Navigated to page ${page || 'unknown'}`);
            }
        });
    }

    /**
     * Bind all UI event handlers
```
     */
    bindEvents() {
        // Header controls
        this.bindHeaderEvents();

        // Sidebar events
        this.bindSidebarEvents();

        // Table events
        this.bindTableEvents();

        // Filter events
        this.bindFilterEvents();

        // Modal events
        this.bindModalEvents();

        // Quick action events
        this.bindQuickActionEvents();

        console.log('[LINK] UI events bound');
    }

    /**
     * Initialize modal management
     */
    initializeModals() {
        const modalElements = document.querySelectorAll('.modal');

        modalElements.forEach(modal => {
            const modalId = modal.id;
            this.modals.set(modalId, {
                element: modal,
                isOpen: false,
                openCallback: null,
                closeCallback: null
            });

            // Bind close events
            const closeButtons = modal.querySelectorAll('.modal-close, [data-action=\"cancel\"]');
            closeButtons.forEach(button => {
                button.addEventListener('click', () => this.closeModal(modalId));
            });

            // Close on backdrop click
            modal.addEventListener('click', (event) => {
                if (event.target === modal) {
                    this.closeModal(modalId);
                }
            });
        });
    }

    /**
     * Initialize sidebar management
     */
    initializeSidebars() {
        // Sidebar toggle buttons
        const leftToggle = document.getElementById('left-sidebar-toggle');
        const rightToggle = document.getElementById('right-sidebar-toggle');

        if (leftToggle) {
            leftToggle.addEventListener('click', () => this.toggleSidebar('left'));
        }

        if (rightToggle) {
            rightToggle.addEventListener('click', () => this.toggleSidebar('right'));
        }

        // Section collapse/expand
        document.querySelectorAll('.section-header').forEach(header => {
            header.addEventListener('click', () => {
                const section = header.closest('.sidebar-section');
                this.toggleSection(section);
            });
        });
    }

    /**
     * Initialize keyboard shortcuts
     */
    initializeKeyboardShortcuts() {
        document.addEventListener('keydown', (event) => {
            // Ctrl/Cmd + K: Focus search
            if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
                event.preventDefault();
                this.focusGlobalSearch();
            }

            // Escape: Close modals
            if (event.key === 'Escape') {
                this.closeAllModals();
            }
        });
    }

    /**
     * Initialize theme management
     */
    initializeTheme() {
        const savedTheme = localStorage.getItem('tenderpipeline-theme') || 'light';
        this.setTheme(savedTheme);
    }

    /**
     * Load user preferences
     */
    async loadUserPreferences() {
        try {
            const preferences = JSON.parse(localStorage.getItem('tenderpipeline-preferences') || '{}');

            // Apply saved preferences
            if (preferences.leftSidebarCollapsed) {
                this.toggleSidebar('left', true);
            }

            if (preferences.rightSidebarCollapsed) {
                this.toggleSidebar('right', true);
            }

            if (preferences.collapsedSections) {
                preferences.collapsedSections.forEach(sectionId => {
                    const section = document.querySelector(`[data-section="${sectionId}"]`);
                    if (section && !section.classList.contains('collapsed')) {
                        this.toggleSection(section);
                    }
                });
            }

        } catch (error) {
            console.warn('[WARNING] Failed to load user preferences:', error);
        }
    }

    /**
     * Save user preferences
     */
    saveUserPreferences() {
        const preferences = {
            leftSidebarCollapsed: this.state.leftSidebarCollapsed,
            rightSidebarCollapsed: this.state.rightSidebarCollapsed,
            collapsedSections: Array.from(document.querySelectorAll('.sidebar-section.collapsed'))
                .map(section => section.dataset.section).filter(Boolean),
            theme: document.documentElement.classList.contains('theme-dark') ? 'dark' : 'light'
        };

        localStorage.setItem('tenderpipeline-preferences', JSON.stringify(preferences));
    }

    /**
     * Bind header events
     */
    bindHeaderEvents() {
        // AI assistant button
        const aiAssistantBtn = document.getElementById('ai-assistant-btn');
        if (aiAssistantBtn) {
            aiAssistantBtn.addEventListener('click', () => this.openModal('ai-assistant-modal'));
        }

        // Company profile button
        const companyProfileBtn = document.getElementById('company-profile-btn');
        if (companyProfileBtn) {
            companyProfileBtn.addEventListener('click', () => this.openCompanyProfile());
        }
    }

    /**
     * Bind sidebar events
     */
    bindSidebarEvents() {
        // AI model selection
        const modelSelect = document.getElementById('ai-model-select');
        if (modelSelect) {
            modelSelect.addEventListener('change', (event) => {
                this.handleAIModelChange(event.target.value);
            });
        }

        // Tender URL input
        const tenderUrlInput = document.getElementById('tender-url-input');
        if (tenderUrlInput) {
            tenderUrlInput.addEventListener('paste', (event) => {
                setTimeout(() => this.handleTenderUrlPaste(event.target.value), 100);
            });
        }

        // Extract and analyze button
        const extractBtn = document.getElementById('extract-analyze-btn');
        if (extractBtn) {
            extractBtn.addEventListener('click', () => this.handleExtractAndAnalyze());
        }

        // Bulk import button
        const bulkImportBtn = document.getElementById('bulk-import-btn');
        if (bulkImportBtn) {
            bulkImportBtn.addEventListener('click', () => this.handleBulkImport());
        }
    }

    /**
     * Bind table events
     */
    bindTableEvents() {
        // Global search
        const globalSearch = document.getElementById('global-search');
        if (globalSearch) {
            globalSearch.addEventListener('input', (event) => {
                this.handleGlobalSearch(event.target.value);
            });
        }

        // Stage filter
        const stageFilter = document.getElementById('stage-filter');
        if (stageFilter) {
            stageFilter.addEventListener('change', (event) => {
                this.handleStageFilter(event.target.value);
            });
        }

        // Refresh button
        const refreshBtn = document.getElementById('refresh-data-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => this.handleDataRefresh());
        }

        // Export button
        const exportBtn = document.getElementById('export-data-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.handleDataExport());
        }

        // Table sorting
        document.querySelectorAll('.sortable').forEach(header => {
            header.addEventListener('click', () => {
                const field = header.dataset.field;
                this.handleTableSort(field);
            });
        });
    }

    /**
     * Bind filter events
     */
    bindFilterEvents() {
        // Apply filters button
        const applyFiltersBtn = document.getElementById('apply-filters-btn');
        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => this.applyFilters());
        }

        // Clear filters button
        const clearFiltersBtn = document.getElementById('clear-filters-btn');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => this.clearFilters());
        }
    }

    /**
     * Bind modal events
     */
    bindModalEvents() {
        // Edit tender form
        const editForm = document.getElementById('edit-tender-form');
        if (editForm) {
            editForm.addEventListener('submit', (event) => {
                event.preventDefault();
                this.handleTenderEdit(new FormData(editForm));
            });
        }

        // AI chat
        const aiChatInput = document.getElementById('ai-chat-input');
        const aiChatSend = document.getElementById('ai-chat-send');

        if (aiChatInput && aiChatSend) {
            aiChatSend.addEventListener('click', () => this.handleAIChat());

            aiChatInput.addEventListener('keypress', (event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    this.handleAIChat();
                }
            });
        }
    }

    /**
     * Bind quick action events
     */
    bindQuickActionEvents() {
        // Quick action form submission would be handled here
        // This is integrated with the extract and analyze functionality
    }

    /**
     * Toggle sidebar visibility
     */
    toggleSidebar(side, force = null) {
        const sidebar = document.getElementById(`${side}-sidebar`);
        const toggle = document.getElementById(`${side}-sidebar-toggle`);

        if (!sidebar || !toggle) return;

        const isCollapsed = force !== null ? force : !sidebar.classList.contains('collapsed');

        if (isCollapsed) {
            sidebar.classList.add('collapsed');
            toggle.style.transform = side === 'left' ? 'translateX(-280px)' : 'translateX(280px)';
        } else {
            sidebar.classList.remove('collapsed');
            toggle.style.transform = 'translateX(0)';
        }

        this.state[`${side}SidebarCollapsed`] = isCollapsed;
        this.saveUserPreferences();
    }

    /**
     * Toggle section collapse/expand
     */
    toggleSection(section) {
        if (!section) return;

        const isCollapsed = section.classList.toggle('collapsed');
        const collapseBtn = section.querySelector('.collapse-btn');

        if (collapseBtn) {
            collapseBtn.textContent = isCollapsed ? '+' : '−';
        }

        this.saveUserPreferences();
    }

    /**
     * Open modal
     */
    openModal(modalId, options = {}) {
        const modal = this.modals.get(modalId);
        if (!modal) return;

        modal.element.classList.add('show');
        modal.element.setAttribute('aria-hidden', 'false');
        modal.isOpen = true;

        // Focus management
        const firstFocusable = modal.element.querySelector('input, button, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (firstFocusable) {
            firstFocusable.focus();
        }

        // Callback
        if (options.onOpen) {
            options.onOpen(modal.element);
        }

        // Store callback for later
        modal.openCallback = options.onOpen;
        modal.closeCallback = options.onClose;
    }

    /**
     * Close modal
     */
    closeModal(modalId) {
        const modal = this.modals.get(modalId);
        if (!modal || !modal.isOpen) return;

        modal.element.classList.remove('show');
        modal.element.setAttribute('aria-hidden', 'true');
        modal.isOpen = false;

        // Callback
        if (modal.closeCallback) {
            modal.closeCallback(modal.element);
        }

        // Clear callbacks
        modal.openCallback = null;
        modal.closeCallback = null;
    }

    /**
     * Close all open modals
     */
    closeAllModals() {
        this.modals.forEach((modal, modalId) => {
            if (modal.isOpen) {
                this.closeModal(modalId);
            }
        });
    }

    /**
     * Focus global search
     */
    focusGlobalSearch() {
        const searchInput = document.getElementById('global-search');
        if (searchInput) {
            searchInput.focus();
            searchInput.select();
        }
    }

    /**
     * Set application theme
     */
    setTheme(theme) {
        document.documentElement.className = `theme-${theme}`;
        localStorage.setItem('tenderpipeline-theme', theme);
    }

    /**
     * Handle AI model change
     */
    handleAIModelChange(modelId) {
        console.log('AI model changed:', modelId);
        // Emit event for other components
        window.TenderPipeline?.emit('ai-model-changed', { modelId });
    }

    /**
     * Handle tender URL paste
     */
    handleTenderUrlPaste(url) {
        if (this.isValidUrl(url)) {
            this.showStatus('URL detected - ready to extract', 'info');
        }
    }

    /**
     * Handle extract and analyze
     */
    async handleExtractAndAnalyze() {
        const urlInput = document.getElementById('tender-url-input');
        const modelSelect = document.getElementById('ai-model-select');
        const statusDiv = document.getElementById('extraction-status');

        if (!urlInput?.value) {
            this.showStatus('Please enter a tender URL', 'error');
            return;
        }

        try {
            this.showStatus('Extracting tender data...', 'loading');

            // Emit event to trigger extraction
            window.TenderPipeline?.emit('extract-tender', {
                url: urlInput.value,
                model: modelSelect?.value
            });

        } catch (error) {
            this.showStatus('Extraction failed', 'error');
            console.error('Extract error:', error);
        }
    }

    /**
     * Handle bulk import
     */
    handleBulkImport() {
        // Create file input dynamically
        const fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.accept = '.xlsx,.csv,.json';
        fileInput.multiple = true;

        fileInput.addEventListener('change', (event) => {
            const files = Array.from(event.target.files);
            this.processBulkImport(files);
        });

        fileInput.click();
    }

    /**
     * Process bulk import files
     */
    async processBulkImport(files) {
        try {
            this.showStatus(`Processing ${files.length} files...`, 'loading');

            // Emit event for processing
            window.TenderPipeline?.emit('bulk-import', { files });

        } catch (error) {
            this.showStatus('Bulk import failed', 'error');
            console.error('Bulk import error:', error);
        }
    }

    /**
     * Handle global search
     */
    handleGlobalSearch(searchTerm) {
        this.state.filters.search = searchTerm;
        this.debounce(() => {
            this.applyFilters();
        }, 300)();
    }

    /**
     * Handle stage filter
     */
    handleStageFilter(stage) {
        this.state.filters.stage = stage;
        this.applyFilters();
    }

    /**
     * Handle table sorting
     */
    handleTableSort(field) {
        if (this.state.sorting.field === field) {
            this.state.sorting.direction = this.state.sorting.direction === 'asc' ? 'desc' : 'asc';
        } else {
            this.state.sorting.field = field;
            this.state.sorting.direction = 'asc';
        }

        this.applySorting();
    }

    /**
     * Apply current filters
     */
    applyFilters() {
        window.TenderPipeline?.emit('filters-changed', {
            filters: this.state.filters,
            sorting: this.state.sorting,
            pagination: this.state.pagination
        });
    }

    /**
     * Apply current sorting
     */
    applySorting() {
        this.updateSortingUI();
        this.applyFilters();
    }

    /**
     * Update sorting UI indicators
     */
    updateSortingUI() {
        document.querySelectorAll('.sortable').forEach(header => {
            const indicator = header.querySelector('.sort-indicator');
            if (indicator) {
                if (header.dataset.field === this.state.sorting.field) {
                    indicator.textContent = this.state.sorting.direction === 'asc' ? '↑' : '↓';
                    header.classList.add('sorted');
                } else {
                    indicator.textContent = '';
                    header.classList.remove('sorted');
                }
            }
        });
    }

    /**
     * Clear all filters
     */
    clearFilters() {
        this.state.filters = {
            search: '',
            stage: 'all',
            sector: [],
            valueMin: null,
            valueMax: null,
            deadlineFrom: null,
            deadlineTo: null
        };

        // Reset form inputs
        document.getElementById('global-search').value = '';
        document.getElementById('stage-filter').value = 'all';
        document.getElementById('value-min').value = '';
        document.getElementById('value-max').value = '';
        document.getElementById('deadline-from').value = '';
        document.getElementById('deadline-to').value = '';

        this.applyFilters();
    }

    /**
     * Handle data refresh
     */
    async handleDataRefresh() {
        try {
            const refreshBtn = document.getElementById('refresh-data-btn');
            if (refreshBtn) {
                refreshBtn.classList.add('loading');
            }

            window.TenderPipeline?.emit('refresh-data');

            setTimeout(() => {
                if (refreshBtn) {
                    refreshBtn.classList.remove('loading');
                }
            }, 1000);

        } catch (error) {
            console.error('Refresh error:', error);
        }
    }

    /**
     * Handle data export
     */
    handleDataExport() {
        window.TenderPipeline?.emit('export-data', {
            format: 'xlsx',
            filters: this.state.filters
        });
    }

    /**
     * Handle tender edit
     */
    async handleTenderEdit(formData) {
        try {
            const tenderData = Object.fromEntries(formData);

            window.TenderPipeline?.emit('tender-updated', { tenderData });

            this.closeModal('edit-tender-modal');
            this.toastManager?.success('Tender updated successfully');

        } catch (error) {
            this.toastManager?.error('Failed to update tender');
            console.error('Edit error:', error);
        }
    }

    /**
     * Handle AI chat
     */
    async handleAIChat() {
        const input = document.getElementById('ai-chat-input');
        const messagesContainer = document.getElementById('ai-chat-messages');

        if (!input?.value.trim()) return;

        const message = input.value.trim();
        input.value = '';

        // Add user message to chat
        this.addChatMessage(messagesContainer, message, 'user');

        // Emit event for AI processing
        window.TenderPipeline?.emit('ai-chat', { message });
    }

    /**
     * Add message to chat
     */
    addChatMessage(container, message, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}`;

        messageDiv.innerHTML = `
            <div class="chat-avatar ${sender}">
                ${sender === 'ai' ? '[AI]' : 'U'}
            </div>
            <div class="chat-bubble">
                ${message}
            </div>
        `;

        container.appendChild(messageDiv);
        container.scrollTop = container.scrollHeight;
    }

    /**
     * Show status message
     */
    showStatus(message, type = 'info') {
        const statusDiv = document.getElementById('extraction-status');
        if (statusDiv) {
            statusDiv.textContent = message;
            statusDiv.className = `status-display ${type}`;
        }
    }

    /**
     * Open company profile
     */
    openCompanyProfile() {
        window.TenderPipeline?.emit('open-company-profile');
    }

    /**
     * Utility: Check if string is valid URL
     */
    isValidUrl(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    /**
     * Utility: Debounce function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Get UI state
     */
    getState() {
        return { ...this.state };
    }

    /**
     * Cleanup resources
     */
    cleanup() {
        // Clear event handlers
        this.eventHandlers.forEach((handler, element) => {
            element.removeEventListener(handler.event, handler.callback);
        });

        this.eventHandlers.clear();

        // Close all modals
        this.closeAllModals();

        // Cleanup accessibility features
        if (this.accessibilityManager) {
            this.accessibilityManager.destroy();
        }
        if (this.keyboardNavigation) {
            this.keyboardNavigation.destroy();
        }
        if (this.screenReaderSupport) {
            this.screenReaderSupport.destroy();
        }

        console.log('🧹 UI Manager cleanup completed');
    }

    /**
     * Get accessibility metrics
     */
    getAccessibilityMetrics() {
        if (this.accessibilityManager) {
            return this.accessibilityManager.getAccessibilityMetrics();
        }
        return null;
    }

    /**
     * Generate accessibility report
     */
    generateAccessibilityReport() {
        if (this.accessibilityManager) {
            return this.accessibilityManager.generateAccessibilityReport();
        }
        return null;
    }

    /**
     * Announce message to screen readers
     */
    announceToScreenReader(message, priority = 'polite') {
        if (this.accessibilityManager) {
            this.accessibilityManager.announce(message, priority);
        }
    }
}
