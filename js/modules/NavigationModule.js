/**
 * Navigation Module - Handles sidebar navigation and page routing
 */

export class NavigationModule {
    constructor(options = {}) {
        this.name = options.name || 'navigation';
        this.appManager = options.appManager;

        this.currentPage = 'dashboard';
        this.navigationHistory = [];
        this.sidebarCollapsed = false;
    }

    /**
     * Initialize the module
     */
    async initialize() {
        console.log('[NAV] Initializing Navigation Module...');

        this.setupEventListeners();
        this.setupKeyboardShortcuts();
        this.loadNavigationState();
        this.setActivePage(this.currentPage);

        console.log('[SUCCESS] Navigation Module initialized');
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Sidebar toggle
        const sidebarToggle = document.getElementById('sidebar-toggle');
        if (sidebarToggle) {
            sidebarToggle.addEventListener('click', () => this.toggleSidebar());
        }

        // Navigation links
        const navLinks = document.querySelectorAll('[data-page]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });

        // User menu
        const userMenuBtn = document.getElementById('user-menu-btn');
        if (userMenuBtn) {
            userMenuBtn.addEventListener('click', () => this.toggleUserMenu());
        }

        // User profile dropdown
        const userProfile = document.getElementById('user-profile');
        const userDropdown = document.getElementById('user-dropdown');
        if (userProfile && userDropdown) {
            userProfile.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleUserDropdown();
            });

            // Handle dropdown item clicks
            const dropdownItems = userDropdown.querySelectorAll('.dropdown-item[data-page]');
            dropdownItems.forEach(item => {
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    const page = item.getAttribute('data-page');
                    this.navigateToPage(page);
                    this.hideUserDropdown();
                });
            });

            // Sign out functionality
            const signOutBtn = document.getElementById('sign-out-btn');
            if (signOutBtn) {
                signOutBtn.addEventListener('click', () => {
                    this.handleSignOut();
                });
            }
        }

        // Settings button
        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.showSettings());
        }

        // Click outside to close menus
        document.addEventListener('click', (e) => {
            this.handleOutsideClick(e);
        });

        // Breadcrumb navigation
        const breadcrumbs = document.querySelectorAll('.breadcrumb-item[data-page]');
        breadcrumbs.forEach(crumb => {
            crumb.addEventListener('click', (e) => {
                e.preventDefault();
                const page = crumb.getAttribute('data-page');
                this.navigateToPage(page);
            });
        });
    }

    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Alt + number keys for quick navigation
            if (e.altKey && !e.ctrlKey && !e.metaKey) {
                const num = parseInt(e.key);
                if (num >= 1 && num <= 9) {
                    e.preventDefault();
                    this.navigateByShortcut(num);
                }
            }

            // Ctrl/Cmd + B: Toggle sidebar
            if ((e.ctrlKey || e.metaKey) && e.key === 'b') {
                e.preventDefault();
                this.toggleSidebar();
            }

            // Ctrl/Cmd + Comma: Settings
            if ((e.ctrlKey || e.metaKey) && e.key === ',') {
                e.preventDefault();
                this.showSettings();
            }
        });
    }

    /**
     * Navigate to a page
     */
    async navigateToPage(page) {
        if (this.currentPage === page) return;

        console.log(`[NAV] Navigating to: ${page}`);

        // Add to history
        this.navigationHistory.push({
            from: this.currentPage,
            to: page,
            timestamp: Date.now()
        });

        // Update current page
        const previousPage = this.currentPage;
        this.currentPage = page;

        // Update UI
        this.setActivePage(page);
        this.updateBreadcrumbs(page);
        this.showPage(page, previousPage);

        // Emit navigation event
        if (this.appManager) {
            this.appManager.emit('navigation:change', {
                from: previousPage,
                to: page
            });
        }

        // Save state
        this.saveNavigationState();
    }

    /**
     * Set active page in navigation
     */
    setActivePage(page) {
        // Remove active class from all nav items
        const navItems = document.querySelectorAll('.nav-item');
        navItems.forEach(item => item.classList.remove('active'));

        // Add active class to current page
        const activeItem = document.querySelector(`[data-page="${page}"]`);
        if (activeItem) {
            activeItem.classList.add('active');

            // Ensure parent nav item is also active
            const parentNavItem = activeItem.closest('.nav-item');
            if (parentNavItem) {
                parentNavItem.classList.add('active');
            }
        }
    }

    /**
     * Show specific page content
     */
    async showPage(page, previousPage) {
        // Hide all pages
        const allPages = document.querySelectorAll('.page');
        allPages.forEach(p => {
            p.classList.remove('active');
            p.classList.add('page-exit');
        });

        // Show target page - try both naming patterns
        let targetPage = document.getElementById(`page-${page}`);
        if (!targetPage) {
            targetPage = document.getElementById(`${page}-page`);
        }

        if (targetPage) {
            // Add entrance animation
            setTimeout(() => {
                targetPage.classList.remove('page-exit');
                targetPage.classList.add('active', 'page-enter');

                // Remove animation class after animation completes
                setTimeout(() => {
                    targetPage.classList.remove('page-enter');
                }, 300);
            }, 50);

            // Update page title
            this.updatePageTitle(page);

            // Load page data if needed
            await this.loadPageData(page);
        }

        // Clean up previous page after animation
        setTimeout(() => {
            allPages.forEach(p => {
                if (p.id !== `page-${page}` && p.id !== `${page}-page`) {
                    p.classList.remove('page-exit');
                }
            });
        }, 300);
    }

    /**
     * Load page-specific data
     */
    async loadPageData(page) {
        try {
            switch (page) {
                case 'dashboard':
                    if (this.appManager) {
                        this.appManager.emit('dashboard:load');
                    }
                    break;

                case 'tenders':
                    if (this.appManager) {
                        this.appManager.emit('tenders:load');
                    }
                    break;

                case 'calendar':
                    if (this.appManager) {
                        this.appManager.emit('calendar:load');
                    }
                    break;

                case 'analytics':
                    if (this.appManager) {
                        this.appManager.emit('analytics:load');
                    }
                    break;

                case 'ai-assistant':
                    if (this.appManager) {
                        this.appManager.emit('ai:load');
                    }
                    break;

                case 'web-scraper':
                    if (this.appManager) {
                        this.appManager.emit('scraper:load');
                    }
                    break;

                case 'profile':
                    this.initializeProfileTabs();
                    break;

                case 'settings':
                    this.initializeSettings();
                    break;

                case 'notifications':
                    this.initializeNotifications();
                    break;
            }
        } catch (error) {
            console.error(`[ERROR] Failed to load ${page} data:`, error);
        }
    }

    /**
     * Update page title
     */
    updatePageTitle(page) {
        const titles = {
            'dashboard': 'Dashboard Overview',
            'tenders': 'Tender Management',
            'calendar': 'Deadline Calendar',
            'analytics': 'Performance Analytics',
            'ai-assistant': 'AI Assistant',
            'web-scraper': 'Web Scraper',
            'settings': 'Settings'
        };

        const title = titles[page];
        document.title = title ? `${title} - Console TenderPipeline` : 'Console TenderPipeline';

        // Update page header if exists
        const pageHeader = document.querySelector('.page-header h2');
        if (pageHeader) {
            pageHeader.textContent = title || 'Console TenderPipeline';
        }
    }

    /**
     * Update breadcrumbs
     */
    updateBreadcrumbs(page) {
        const breadcrumbContainer = document.querySelector('.breadcrumbs');
        if (!breadcrumbContainer) return;

        const breadcrumbData = {
            'dashboard': [{ text: 'Dashboard', page: 'dashboard' }],
            'tenders': [
                { text: 'Dashboard', page: 'dashboard' },
                { text: 'Tenders', page: 'tenders' }
            ],
            'calendar': [
                { text: 'Dashboard', page: 'dashboard' },
                { text: 'Calendar', page: 'calendar' }
            ],
            'analytics': [
                { text: 'Dashboard', page: 'dashboard' },
                { text: 'Analytics', page: 'analytics' }
            ],
            'ai-assistant': [
                { text: 'Dashboard', page: 'dashboard' },
                { text: 'AI Assistant', page: 'ai-assistant' }
            ],
            'web-scraper': [
                { text: 'Dashboard', page: 'dashboard' },
                { text: 'Web Scraper', page: 'web-scraper' }
            ]
        };

        const crumbs = breadcrumbData[page] || [];
        breadcrumbContainer.innerHTML = crumbs.map((crumb, index) => {
            const isLast = index === crumbs.length - 1;
            if (isLast) {
                return `<span class="breadcrumb-item current">${crumb.text}</span>`;
            } else {
                return `<span class="breadcrumb-item" data-page="${crumb.page}">${crumb.text}</span>`;
            }
        }).join('<span class="breadcrumb-separator">›</span>');
    }

    /**
     * Toggle sidebar
     */
    toggleSidebar() {
        this.sidebarCollapsed = !this.sidebarCollapsed;

        const sidebar = document.querySelector('.sidebar');
        const mainContent = document.querySelector('.main-content');

        if (sidebar && mainContent) {
            if (this.sidebarCollapsed) {
                sidebar.classList.add('collapsed');
                mainContent.classList.add('sidebar-collapsed');
            } else {
                sidebar.classList.remove('collapsed');
                mainContent.classList.remove('sidebar-collapsed');
            }
        }

        // Save state
        this.saveNavigationState();

        // Emit event
        if (this.appManager) {
            this.appManager.emit('sidebar:toggle', { collapsed: this.sidebarCollapsed });
        }
    }

    /**
     * Navigate by keyboard shortcut
     */
    navigateByShortcut(num) {
        const shortcuts = {
            1: 'dashboard',
            2: 'tenders',
            3: 'calendar',
            4: 'analytics',
            5: 'ai-assistant',
            6: 'web-scraper'
        };

        const page = shortcuts[num];
        if (page) {
            this.navigateToPage(page);
        }
    }

    /**
     * Toggle user menu
     */
    toggleUserMenu() {
        const userMenu = document.querySelector('.user-menu');
        if (userMenu) {
            userMenu.classList.toggle('show');
        }
    }

    /**
     * Show settings
     */
    showSettings() {
        // Create and show settings modal
        const modal = this.createSettingsModal();
        document.body.appendChild(modal);

        requestAnimationFrame(() => {
            modal.classList.add('show');
        });
    }

    /**
     * Create settings modal
     */
    createSettingsModal() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content settings-modal">
                <div class="modal-header">
                    <h3>Settings</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="settings-content">
                    <div class="settings-section">
                        <h4>Display</h4>
                        <div class="setting-item">
                            <label>
                                <input type="checkbox" id="dark-mode-toggle">
                                Dark Mode
                            </label>
                        </div>
                        <div class="setting-item">
                            <label>
                                <input type="checkbox" id="compact-view-toggle">
                                Compact View
                            </label>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h4>Notifications</h4>
                        <div class="setting-item">
                            <label>
                                <input type="checkbox" id="email-notifications">
                                Email Notifications
                            </label>
                        </div>
                        <div class="setting-item">
                            <label>
                                <input type="checkbox" id="deadline-alerts">
                                Deadline Alerts
                            </label>
                        </div>
                    </div>
                </div>
                <div class="modal-actions">
                    <button type="button" class="btn secondary modal-cancel">Cancel</button>
                    <button type="button" class="btn primary save-settings">Save Settings</button>
                </div>
            </div>
        `;

        // Event listeners
        const closeBtn = modal.querySelector('.modal-close');
        const cancelBtn = modal.querySelector('.modal-cancel');
        const saveBtn = modal.querySelector('.save-settings');

        closeBtn.addEventListener('click', () => this.closeModal(modal));
        cancelBtn.addEventListener('click', () => this.closeModal(modal));
        saveBtn.addEventListener('click', () => this.saveSettings(modal));

        return modal;
    }

    /**
     * Handle outside clicks
     */
    handleOutsideClick(event) {
        // Close user menu if clicking outside
        const userMenu = document.querySelector('.user-menu');
        const userMenuBtn = document.getElementById('user-menu-btn');

        if (userMenu && userMenu.classList.contains('show')) {
            if (!userMenu.contains(event.target) && event.target !== userMenuBtn) {
                userMenu.classList.remove('show');
            }
        }
    }

    /**
     * Close modal
     */
    closeModal(modal) {
        modal.classList.add('hiding');
        setTimeout(() => {
            if (modal.parentNode) {
                modal.parentNode.removeChild(modal);
            }
        }, 300);
    }

    /**
     * Save settings
     */
    saveSettings(modal) {
        // Collect settings
        const settings = {
            darkMode: modal.querySelector('#dark-mode-toggle').checked,
            compactView: modal.querySelector('#compact-view-toggle').checked,
            emailNotifications: modal.querySelector('#email-notifications').checked,
            deadlineAlerts: modal.querySelector('#deadline-alerts').checked
        };

        // Save to localStorage
        localStorage.setItem('tenderPipelineSettings', JSON.stringify(settings));

        // Apply settings
        this.applySettings(settings);

        // Close modal
        this.closeModal(modal);

        console.log('[SETUP] Settings saved:', settings);
    }

    /**
     * Apply settings
     */
    applySettings(settings) {
        if (settings.darkMode) {
            document.body.classList.add('dark-theme');
        } else {
            document.body.classList.remove('dark-theme');
        }

        if (settings.compactView) {
            document.body.classList.add('compact-view');
        } else {
            document.body.classList.remove('compact-view');
        }
    }

    /**
     * Save navigation state
     */
    saveNavigationState() {
        const state = {
            currentPage: this.currentPage,
            sidebarCollapsed: this.sidebarCollapsed
        };
        localStorage.setItem('tenderPipelineNavigation', JSON.stringify(state));
    }

    /**
     * Load navigation state
     */
    loadNavigationState() {
        try {
            const saved = localStorage.getItem('tenderPipelineNavigation');
            if (saved) {
                const state = JSON.parse(saved);
                this.currentPage = state.currentPage || 'dashboard';
                this.sidebarCollapsed = state.sidebarCollapsed || false;

                // Apply sidebar state
                if (this.sidebarCollapsed) {
                    const sidebar = document.querySelector('.sidebar');
                    const mainContent = document.querySelector('.main-content');
                    if (sidebar && mainContent) {
                        sidebar.classList.add('collapsed');
                        mainContent.classList.add('sidebar-collapsed');
                    }
                }
            }
        } catch (error) {
            console.warn('Failed to load navigation state:', error);
        }
    }

    /**
     * Initialize profile page functionality
     */
    initializeProfileTabs() {
        const tabButtons = document.querySelectorAll('.tab-btn');
        const tabPanels = document.querySelectorAll('.tab-panel');

        tabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const targetTab = button.getAttribute('data-tab');

                // Update active tab button
                tabButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                // Update active tab panel
                tabPanels.forEach(panel => panel.classList.remove('active'));
                const targetPanel = document.getElementById(`tab-${targetTab}`);
                if (targetPanel) {
                    targetPanel.classList.add('active');
                }
            });
        });
    }

    /**
     * Initialize settings page functionality
     */
    initializeSettings() {
        // Theme toggle functionality
        const themeRadios = document.querySelectorAll('input[name="theme"]');
        themeRadios.forEach(radio => {
            radio.addEventListener('change', () => {
                if (radio.checked) {
                    const theme = radio.nextElementSibling.textContent.toLowerCase().includes('dark') ? 'dark' : 'light';
                    document.documentElement.setAttribute('data-theme', theme);
                    localStorage.setItem('theme-preference', theme);
                }
            });
        });

        // Notification toggles
        const notificationToggles = document.querySelectorAll('.toggle-option input[type="checkbox"]');
        notificationToggles.forEach(toggle => {
            toggle.addEventListener('change', () => {
                const setting = toggle.nextElementSibling.textContent.trim();
                console.log(`Notification setting "${setting}" ${toggle.checked ? 'enabled' : 'disabled'}`);
                // Here you would save the preference
            });
        });

        // AI Model selection
        const aiModelSelect = document.querySelector('.setting-controls select');
        if (aiModelSelect) {
            aiModelSelect.addEventListener('change', () => {
                console.log(`AI Model changed to: ${aiModelSelect.value}`);
                // Here you would save the AI model preference
            });
        }
    }

    /**
     * Initialize notifications page functionality
     */
    initializeNotifications() {
        // Filter functionality
        const filterButtons = document.querySelectorAll('.filter-btn');
        const notificationItems = document.querySelectorAll('.notification-item');

        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.getAttribute('data-filter');

                // Update active filter
                filterButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                // Filter notifications
                notificationItems.forEach(item => {
                    let show = true;

                    switch (filter) {
                        case 'unread':
                            show = item.classList.contains('unread');
                            break;
                        case 'urgent':
                            show = item.classList.contains('urgent');
                            break;
                        case 'today':
                            const timeText = item.querySelector('.notification-time').textContent;
                            show = timeText.includes('hour') || timeText.includes('minute');
                            break;
                        case 'all':
                        default:
                            show = true;
                            break;
                    }

                    item.style.display = show ? 'flex' : 'none';
                });
            });
        });

        // Mark all as read functionality
        const markAllReadBtn = document.getElementById('mark-all-read');
        if (markAllReadBtn) {
            markAllReadBtn.addEventListener('click', () => {
                notificationItems.forEach(item => {
                    item.classList.remove('unread');
                    item.classList.add('read');
                });

                // Update unread badge
                const unreadBadge = document.querySelector('.filter-btn[data-filter="unread"] .badge');
                if (unreadBadge) {
                    unreadBadge.textContent = '0';
                }
            });
        }

        // Notification action buttons
        const notificationActions = document.querySelectorAll('.notification-actions .btn');
        notificationActions.forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                const action = button.textContent.trim();
                const notificationItem = button.closest('.notification-item');

                switch (action) {
                    case 'Snooze':
                        notificationItem.style.opacity = '0.5';
                        setTimeout(() => {
                            notificationItem.style.display = 'none';
                        }, 300);
                        break;
                    case 'Review Tender':
                    case 'Analyze Opportunity':
                    case 'View Report':
                    case 'View Details':
                        // Navigate to relevant page
                        console.log(`Action: ${action}`);
                        break;
                }
            });
        });
    }

    /**
     * Get navigation history
     */
    getNavigationHistory() {
        return [...this.navigationHistory];
    }

    /**
     * Cleanup
     */
    destroy() {
        this.saveNavigationState();
        console.log('🧹 Navigation Module cleaned up');
    }

    /**
     * Toggle user dropdown menu
     */
    toggleUserDropdown() {
        const userProfile = document.getElementById('user-profile');
        const userDropdown = document.getElementById('user-dropdown');

        if (userProfile && userDropdown) {
            const isActive = userProfile.classList.contains('active');

            if (isActive) {
                this.hideUserDropdown();
            } else {
                this.showUserDropdown();
            }
        }
    }

    /**
     * Show user dropdown menu
     */
    showUserDropdown() {
        const userProfile = document.getElementById('user-profile');
        const userDropdown = document.getElementById('user-dropdown');

        if (userProfile && userDropdown) {
            userProfile.classList.add('active');
            userDropdown.classList.add('show');
        }
    }

    /**
     * Hide user dropdown menu
     */
    hideUserDropdown() {
        const userProfile = document.getElementById('user-profile');
        const userDropdown = document.getElementById('user-dropdown');

        if (userProfile && userDropdown) {
            userProfile.classList.remove('active');
            userDropdown.classList.remove('show');
        }
    }

    /**
     * Handle sign out functionality
     */
    handleSignOut() {
        // Create loading overlay if it doesn't exist
        this.createLoadingOverlay();

        // Show seamless loading transition
        this.showLogoutLoading('Signing out securely...');

        // Clear any stored authentication data
        localStorage.removeItem('user');
        localStorage.removeItem('authToken');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('authToken');
        localStorage.removeItem('tenderPipelineAuth');
        localStorage.removeItem('tenderPipelineNavigation');

        // Redirect to login page
        setTimeout(() => {
            window.location.href = '/login';
        }, 1500);
    }

    /**
     * Create loading overlay for logout
     */
    createLoadingOverlay() {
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

    /**
     * Handle clicks outside menus to close them
     */
    handleOutsideClick(e) {
        const userProfile = document.getElementById('user-profile');
        const userDropdown = document.getElementById('user-dropdown');

        // Close user dropdown if clicking outside
        if (userProfile && userDropdown) {
            if (!userProfile.contains(e.target) && !userDropdown.contains(e.target)) {
                this.hideUserDropdown();
            }
        }
    }
}
