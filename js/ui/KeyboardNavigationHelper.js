/**
 * Keyboard Navigation Helper
 * Advanced keyboard navigation patterns and spatial navigation
 */

export class KeyboardNavigationHelper {
    constructor(accessibilityManager) {
        this.accessibilityManager = accessibilityManager;
        this.navigationGroups = new Map();
        this.currentGroup = null;
        this.currentIndex = 0;
        this.spatialGrid = new Map();
        this.roving = false;

        this.init();
    }

    /**
     * Initialize keyboard navigation patterns
     */
    init() {
        this.setupNavigationGroups();
        this.setupSpatialNavigation();
        this.setupRovingTabIndex();
        this.setupMenuNavigation();
        this.setupGridNavigation();
        this.setupTreeNavigation();
    }

    /**
     * Setup navigation groups for arrow key navigation
     */
    setupNavigationGroups() {
        // Tab groups
        this.registerNavigationGroup('tabs', {
            selector: '[role="tablist"] [role="tab"]',
            orientation: 'horizontal',
            wrap: true,
            activateOnFocus: false
        });

        // Menu groups
        this.registerNavigationGroup('menu', {
            selector: '[role="menu"] [role="menuitem"], [role="menu"] [role="menuitemcheckbox"], [role="menu"] [role="menuitemradio"]',
            orientation: 'vertical',
            wrap: false,
            activateOnFocus: false
        });

        // Toolbar groups
        this.registerNavigationGroup('toolbar', {
            selector: '[role="toolbar"] button, [role="toolbar"] [role="button"]',
            orientation: 'horizontal',
            wrap: true,
            activateOnFocus: false
        });

        // Radio groups
        this.registerNavigationGroup('radiogroup', {
            selector: '[role="radiogroup"] [role="radio"]',
            orientation: 'vertical',
            wrap: true,
            activateOnFocus: true
        });

        // Listbox groups
        this.registerNavigationGroup('listbox', {
            selector: '[role="listbox"] [role="option"]',
            orientation: 'vertical',
            wrap: false,
            activateOnFocus: false
        });

        // Grid groups
        this.registerNavigationGroup('grid', {
            selector: '[role="grid"] [role="gridcell"]',
            orientation: 'both',
            wrap: false,
            activateOnFocus: false
        });

        // Breadcrumb navigation
        this.registerNavigationGroup('breadcrumb', {
            selector: '[role="navigation"] ol li a, .breadcrumb a',
            orientation: 'horizontal',
            wrap: false,
            activateOnFocus: false
        });

        // Card navigation
        this.registerNavigationGroup('cards', {
            selector: '.card, .tender-card, [role="article"]',
            orientation: 'both',
            wrap: true,
            activateOnFocus: false
        });
    }

    /**
     * Register a navigation group
     */
    registerNavigationGroup(name, config) {
        this.navigationGroups.set(name, {
            ...config,
            elements: [],
            currentIndex: 0
        });
    }

    /**
     * Get navigation group for element
     */
    getNavigationGroup(element) {
        for (const [name, group] of this.navigationGroups) {
            if (element.matches(group.selector) || element.closest(group.selector.split(' ')[0])) {
                // Update elements list
                const container = element.closest(group.selector.split(' ')[0]) || document;
                group.elements = Array.from(container.querySelectorAll(group.selector))
                    .filter(el => this.isNavigable(el));

                group.currentIndex = group.elements.indexOf(element);
                return { name, ...group };
            }
        }
        return null;
    }

    /**
     * Navigate within group using arrow keys
     */
    navigateWithinGroup(direction, group) {
        if (!group || group.elements.length === 0) return;

        let nextIndex = group.currentIndex;
        const { orientation, wrap } = group;

        switch (direction) {
            case 'ArrowUp':
                if (orientation === 'vertical' || orientation === 'both') {
                    nextIndex = this.getPreviousIndex(group.currentIndex, group.elements.length, wrap);
                } else if (orientation === 'both') {
                    nextIndex = this.getGridIndex(group, 'up');
                }
                break;

            case 'ArrowDown':
                if (orientation === 'vertical' || orientation === 'both') {
                    nextIndex = this.getNextIndex(group.currentIndex, group.elements.length, wrap);
                } else if (orientation === 'both') {
                    nextIndex = this.getGridIndex(group, 'down');
                }
                break;

            case 'ArrowLeft':
                if (orientation === 'horizontal' || orientation === 'both') {
                    nextIndex = this.getPreviousIndex(group.currentIndex, group.elements.length, wrap);
                } else if (orientation === 'both') {
                    nextIndex = this.getGridIndex(group, 'left');
                }
                break;

            case 'ArrowRight':
                if (orientation === 'horizontal' || orientation === 'both') {
                    nextIndex = this.getNextIndex(group.currentIndex, group.elements.length, wrap);
                } else if (orientation === 'both') {
                    nextIndex = this.getGridIndex(group, 'right');
                }
                break;
        }

        if (nextIndex !== group.currentIndex && nextIndex >= 0 && nextIndex < group.elements.length) {
            const nextElement = group.elements[nextIndex];

            // Update roving tab index
            this.updateRovingTabIndex(group.elements, nextIndex);

            // Focus next element
            nextElement.focus();

            // Activate if required
            if (group.activateOnFocus) {
                this.activateElement(nextElement);
            }

            // Update group state
            group.currentIndex = nextIndex;

            // Announce navigation
            this.announceNavigation(nextElement, group.name);
        }
    }

    /**
     * Get next index with wrapping consideration
     */
    getNextIndex(current, length, wrap) {
        const next = current + 1;
        if (next >= length) {
            return wrap ? 0 : current;
        }
        return next;
    }

    /**
     * Get previous index with wrapping consideration
     */
    getPreviousIndex(current, length, wrap) {
        const prev = current - 1;
        if (prev < 0) {
            return wrap ? length - 1 : current;
        }
        return prev;
    }

    /**
     * Setup spatial navigation for grid layouts
     */
    setupSpatialNavigation() {
        this.updateSpatialGrid();

        // Observe for layout changes
        const resizeObserver = new ResizeObserver(() => {
            this.updateSpatialGrid();
        });

        // Observe grid containers
        const gridContainers = document.querySelectorAll('[role="grid"], .grid, .tender-grid');
        gridContainers.forEach(container => {
            resizeObserver.observe(container);
        });
    }

    /**
     * Update spatial grid mapping
     */
    updateSpatialGrid() {
        const gridContainers = document.querySelectorAll('[role="grid"], .grid, .tender-grid');

        gridContainers.forEach(container => {
            const cells = Array.from(container.querySelectorAll('[role="gridcell"], .grid-item, .tender-card'));
            const grid = this.buildSpatialGrid(cells);
            this.spatialGrid.set(container, grid);
        });
    }

    /**
     * Build spatial grid from elements
     */
    buildSpatialGrid(elements) {
        const grid = new Map();

        elements.forEach(element => {
            const rect = element.getBoundingClientRect();
            const position = {
                x: rect.left + rect.width / 2,
                y: rect.top + rect.height / 2,
                width: rect.width,
                height: rect.height,
                element
            };

            grid.set(element, position);
        });

        return grid;
    }

    /**
     * Get grid index for spatial navigation
     */
    getGridIndex(group, direction) {
        const currentElement = group.elements[group.currentIndex];
        const container = currentElement.closest('[role="grid"], .grid, .tender-grid');

        if (!container) return group.currentIndex;

        const grid = this.spatialGrid.get(container);
        if (!grid) return group.currentIndex;

        const currentPos = grid.get(currentElement);
        if (!currentPos) return group.currentIndex;

        let bestElement = null;
        let bestDistance = Infinity;

        for (const [element, pos] of grid) {
            if (element === currentElement) continue;

            const isValidDirection = this.isValidSpatialDirection(currentPos, pos, direction);
            if (!isValidDirection) continue;

            const distance = this.calculateSpatialDistance(currentPos, pos, direction);
            if (distance < bestDistance) {
                bestDistance = distance;
                bestElement = element;
            }
        }

        if (bestElement) {
            return group.elements.indexOf(bestElement);
        }

        return group.currentIndex;
    }

    /**
     * Check if spatial direction is valid
     */
    isValidSpatialDirection(current, target, direction) {
        const threshold = 10; // pixels

        switch (direction) {
            case 'up':
                return target.y < current.y - threshold;
            case 'down':
                return target.y > current.y + threshold;
            case 'left':
                return target.x < current.x - threshold;
            case 'right':
                return target.x > current.x + threshold;
            default:
                return false;
        }
    }

    /**
     * Calculate spatial distance with directional bias
     */
    calculateSpatialDistance(current, target, direction) {
        const dx = Math.abs(target.x - current.x);
        const dy = Math.abs(target.y - current.y);

        // Add directional bias
        let bias = 0;
        switch (direction) {
            case 'up':
            case 'down':
                bias = dx * 2; // Prefer vertical alignment
                break;
            case 'left':
            case 'right':
                bias = dy * 2; // Prefer horizontal alignment
                break;
        }

        return Math.sqrt(dx * dx + dy * dy) + bias;
    }

    /**
     * Setup roving tab index pattern
     */
    setupRovingTabIndex() {
        document.addEventListener('focusin', (e) => {
            const group = this.getNavigationGroup(e.target);
            if (group && group.elements.length > 1) {
                this.updateRovingTabIndex(group.elements, group.currentIndex);
            }
        });
    }

    /**
     * Update roving tab index for group
     */
    updateRovingTabIndex(elements, activeIndex) {
        elements.forEach((element, index) => {
            if (index === activeIndex) {
                element.setAttribute('tabindex', '0');
                element.classList.add('roving-focus');
            } else {
                element.setAttribute('tabindex', '-1');
                element.classList.remove('roving-focus');
            }
        });
    }

    /**
     * Setup menu navigation patterns
     */
    setupMenuNavigation() {
        document.addEventListener('keydown', (e) => {
            const menu = e.target.closest('[role="menu"]');
            if (!menu) return;

            this.handleMenuNavigation(e, menu);
        });
    }

    /**
     * Handle menu navigation
     */
    handleMenuNavigation(e, menu) {
        const { key } = e;
        const menuItems = Array.from(menu.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'));
        const currentIndex = menuItems.indexOf(e.target);

        switch (key) {
            case 'Home':
                e.preventDefault();
                menuItems[0]?.focus();
                break;

            case 'End':
                e.preventDefault();
                menuItems[menuItems.length - 1]?.focus();
                break;

            case 'Enter':
            case ' ':
                e.preventDefault();
                this.activateMenuItem(e.target);
                break;

            case 'Escape':
                e.preventDefault();
                this.closeMenu(menu);
                break;

            // Character navigation
            default:
                if (key.length === 1 && key.match(/[a-z0-9]/i)) {
                    e.preventDefault();
                    this.navigateToCharacter(menuItems, key, currentIndex);
                }
                break;
        }
    }

    /**
     * Navigate to character in menu
     */
    navigateToCharacter(items, char, startIndex) {
        const lowerChar = char.toLowerCase();

        // Search from current position forward
        for (let i = startIndex + 1; i < items.length; i++) {
            const text = this.getElementText(items[i]);
            if (text.toLowerCase().startsWith(lowerChar)) {
                items[i].focus();
                return;
            }
        }

        // Search from beginning
        for (let i = 0; i <= startIndex; i++) {
            const text = this.getElementText(items[i]);
            if (text.toLowerCase().startsWith(lowerChar)) {
                items[i].focus();
                return;
            }
        }
    }

    /**
     * Setup grid navigation patterns
     */
    setupGridNavigation() {
        document.addEventListener('keydown', (e) => {
            const grid = e.target.closest('[role="grid"]');
            if (!grid) return;

            this.handleGridNavigation(e, grid);
        });
    }

    /**
     * Handle grid navigation
     */
    handleGridNavigation(e, grid) {
        const { key, ctrlKey } = e;

        switch (key) {
            case 'Home':
                e.preventDefault();
                if (ctrlKey) {
                    this.focusGridCell(grid, 0, 0);
                } else {
                    this.focusFirstCellInRow(e.target);
                }
                break;

            case 'End':
                e.preventDefault();
                if (ctrlKey) {
                    this.focusLastGridCell(grid);
                } else {
                    this.focusLastCellInRow(e.target);
                }
                break;

            case 'PageUp':
                e.preventDefault();
                this.navigateGridPage(e.target, 'up');
                break;

            case 'PageDown':
                e.preventDefault();
                this.navigateGridPage(e.target, 'down');
                break;
        }
    }

    /**
     * Setup tree navigation patterns
     */
    setupTreeNavigation() {
        document.addEventListener('keydown', (e) => {
            const tree = e.target.closest('[role="tree"]');
            if (!tree) return;

            this.handleTreeNavigation(e, tree);
        });
    }

    /**
     * Handle tree navigation
     */
    handleTreeNavigation(e, tree) {
        const { key } = e;
        const treeitem = e.target.closest('[role="treeitem"]');

        if (!treeitem) return;

        switch (key) {
            case 'ArrowRight':
                e.preventDefault();
                this.expandTreeItem(treeitem) || this.focusFirstChild(treeitem);
                break;

            case 'ArrowLeft':
                e.preventDefault();
                this.collapseTreeItem(treeitem) || this.focusParent(treeitem);
                break;

            case '*':
                e.preventDefault();
                this.expandAllSiblings(treeitem);
                break;
        }
    }

    /**
     * Check if element is navigable
     */
    isNavigable(element) {
        return this.accessibilityManager.isVisible(element) &&
            !element.hasAttribute('disabled') &&
            !element.hasAttribute('aria-disabled');
    }

    /**
     * Activate element (click or custom activation)
     */
    activateElement(element) {
        if (element.click) {
            element.click();
        } else if (element.hasAttribute('aria-expanded')) {
            const expanded = element.getAttribute('aria-expanded') === 'true';
            element.setAttribute('aria-expanded', !expanded);
        }
    }

    /**
     * Get element text content
     */
    getElementText(element) {
        return element.getAttribute('aria-label') ||
            element.textContent?.trim() ||
            element.getAttribute('alt') ||
            element.getAttribute('title') || '';
    }

    /**
     * Announce navigation for screen readers
     */
    announceNavigation(element, groupName) {
        const text = this.getElementText(element);
        const position = this.getElementPosition(element, groupName);

        this.accessibilityManager.announce(
            `${text}${position ? `, ${position}` : ''}`,
            'polite'
        );
    }

    /**
     * Get element position in group
     */
    getElementPosition(element, groupName) {
        const group = this.navigationGroups.get(groupName);
        if (!group || group.elements.length <= 1) return '';

        const index = group.elements.indexOf(element);
        if (index === -1) return '';

        return `${index + 1} of ${group.elements.length}`;
    }

    /**
     * Focus grid cell by coordinates
     */
    focusGridCell(grid, row, col) {
        const cell = grid.querySelector(`[role="gridcell"][data-row="${row}"][data-col="${col}"]`);
        if (cell) {
            cell.focus();
        }
    }

    /**
     * Expand tree item
     */
    expandTreeItem(treeitem) {
        if (treeitem.getAttribute('aria-expanded') === 'false') {
            treeitem.setAttribute('aria-expanded', 'true');
            return true;
        }
        return false;
    }

    /**
     * Collapse tree item
     */
    collapseTreeItem(treeitem) {
        if (treeitem.getAttribute('aria-expanded') === 'true') {
            treeitem.setAttribute('aria-expanded', 'false');
            return true;
        }
        return false;
    }

    /**
     * Focus first child of tree item
     */
    focusFirstChild(treeitem) {
        const child = treeitem.querySelector('[role="treeitem"]');
        if (child) {
            child.focus();
            return true;
        }
        return false;
    }

    /**
     * Focus parent of tree item
     */
    focusParent(treeitem) {
        const parent = treeitem.parentElement.closest('[role="treeitem"]');
        if (parent) {
            parent.focus();
            return true;
        }
        return false;
    }

    /**
     * Update navigation groups
     */
    updateNavigationGroups() {
        for (const [name, group] of this.navigationGroups) {
            const elements = Array.from(document.querySelectorAll(group.selector))
                .filter(el => this.isNavigable(el));

            group.elements = elements;

            // Update roving tab index
            if (elements.length > 0) {
                this.updateRovingTabIndex(elements, 0);
            }
        }
    }

    /**
     * Destroy keyboard navigation helper
     */
    destroy() {
        this.navigationGroups.clear();
        this.spatialGrid.clear();
        console.log('[ACCESSIBILITY] Keyboard Navigation Helper destroyed');
    }
}

export default KeyboardNavigationHelper;
