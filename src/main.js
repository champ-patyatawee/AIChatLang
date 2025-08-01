import { Router } from './router.js';
import { HomeView } from './views/home.js';
import { ChatView } from './views/chat.js';
import { SettingsView } from './views/settings.js';
import { HistoryView } from './views/history.js';

class AIChatLangApp {
    constructor() {
        this.router = new Router();
        this.currentView = null;
        this.initializeApp();
    }

    initializeApp() {
        // Initialize Lucide icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        // Set up routes
        this.setupRoutes();

        // Set up navigation
        this.setupNavigation();

        // Handle initial route
        this.router.handleInitialRoute();

        // Listen for route changes
        window.addEventListener('hashchange', () => {
            this.router.handleRouteChange();
        });
    }

    setupRoutes() {
        this.router.addRoute('', () => this.loadView('home'));
        this.router.addRoute('home', () => this.loadView('home'));
        this.router.addRoute('chat', () => this.loadView('chat'));
        this.router.addRoute('settings', () => this.loadView('settings'));
        this.router.addRoute('history', () => this.loadView('history'));
    }

    setupNavigation() {
        const homeButton = document.getElementById('home-button');
        const historyButton = document.getElementById('history-button');
        const settingsButton = document.getElementById('settings-button');

        if (homeButton) {
            homeButton.addEventListener('click', () => {
                this.router.navigate('home');
            });
        }

        if (historyButton) {
            historyButton.addEventListener('click', () => {
                this.router.navigate('history');
            });
        }

        if (settingsButton) {
            settingsButton.addEventListener('click', () => {
                this.router.navigate('settings');
            });
        }
    }

    async loadView(viewName) {
        // Show loading indicator
        this.showLoading(true);

        try {
            let view;
            
            switch (viewName) {
                case 'home':
                    view = new HomeView();
                    break;
                case 'chat':
                    view = new ChatView();
                    break;
                case 'settings':
                    view = new SettingsView();
                    break;
                case 'history':
                    view = new HistoryView();
                    break;
                default:
                    view = new HomeView();
            }

            // Load the view
            await view.load();

            // Update navigation active state
            this.updateNavigation(viewName);

            // Set current view
            this.currentView = view;

        } catch (error) {
            console.error('Error loading view:', error);
        } finally {
            // Hide loading indicator
            this.showLoading(false);
        }
    }

    updateNavigation(activeView) {
        // Update active state for navigation buttons
        const buttons = document.querySelectorAll('.nav-button');
        buttons.forEach(button => button.classList.remove('active'));

        if (activeView === 'home') {
            const homeButton = document.getElementById('home-button');
            if (homeButton) homeButton.classList.add('active');
        } else if (activeView === 'history') {
            const historyButton = document.getElementById('history-button');
            if (historyButton) historyButton.classList.add('active');
        }
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        if (loading) {
            if (show) {
                loading.classList.remove('hidden');
            } else {
                loading.classList.add('hidden');
            }
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new AIChatLangApp();
});

// Export for potential use in other modules
export { AIChatLangApp };
