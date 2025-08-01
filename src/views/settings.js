import { BaseView } from './base.js';

export class SettingsView extends BaseView {
    constructor() {
        super();
    }

    async load() {
        this.render(this.getTemplate());
        this.setupEventListeners();
        this.loadSettings();
    }

    getTemplate() {
        const settings = this.getSettings();
        
        return `
            <div class="settings-view view active">
                <div class="settings-header">
                    <h2 class="settings-title">Settings</h2>
                    <button class="back-button" id="back-button">
                        <i data-lucide="arrow-left"></i>
                        Back to Home
                    </button>
                </div>
                
                <div class="settings-container">
                    <div class="settings-section">
                        <h3 class="settings-section-title">API Configuration</h3>
                        
                        <div class="settings-item">
                            <label for="openrouter-key">OpenRouter API Key</label>
                            <input type="password" id="openrouter-key" class="settings-input" 
                                   value="${settings.openrouterKey || ''}" 
                                   placeholder="Enter your OpenRouter API key">
                            <p class="settings-help">Get your API key from <a href="https://openrouter.ai/keys" target="_blank">OpenRouter</a></p>
                        </div>
                        
                        <div class="settings-item">
                            <label for="default-model">Default Model</label>
                            <select id="default-model" class="settings-input">
                                <option value="qwen/qwen-2.5-72b-instruct:free" ${settings.defaultModel === 'qwen/qwen-2.5-72b-instruct:free' ? 'selected' : ''}>Qwen 2 72B (Free)</option>
                                <option value="deepseek/deepseek-chat-v3-0324:free" ${settings.defaultModel === 'deepseek/deepseek-chat-v3-0324:free' ? 'selected' : ''}>DeepSeek Chat V3 (Free)</option>
                                <option value="moonshotai/kimi-k2:free" ${settings.defaultModel === 'moonshotai/kimi-k2:free' ? 'selected' : ''}>Kimi K2 (Free)</option>
                                <option value="meta-llama/llama-3.3-70b-instruct:free" ${settings.defaultModel === 'meta-llama/llama-3.3-70b-instruct:free' ? 'selected' : ''}>Llama 3.3 70B (Free)</option>
                                <option value="openai/gpt-4-turbo" ${settings.defaultModel === 'openai/gpt-4-turbo' ? 'selected' : ''}>GPT-4 Turbo</option>
                                <option value="anthropic/claude-3-opus" ${settings.defaultModel === 'anthropic/claude-3-opus' ? 'selected' : ''}>Claude 3 Opus</option>
                                <option value="google/gemini-pro" ${settings.defaultModel === 'google/gemini-pro' ? 'selected' : ''}>Gemini Pro</option>
                            </select>
                            <p class="settings-help">Choose the default AI model for conversations</p>
                        </div>
                        
                        <div class="settings-item">
                            <label for="custom-model">Custom Model (Optional)</label>
                            <input type="text" id="custom-model" class="settings-input" 
                                   value="${settings.customModel || ''}" 
                                   placeholder="Enter custom model name (e.g., openai/gpt-4)">
                            <p class="settings-help">Enter a custom model name to override the default selection</p>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h3 class="settings-section-title">Character Preferences</h3>
                        
                        <div class="settings-item">
                            <label for="character-count">Number of Characters to Show</label>
                            <select id="character-count" class="settings-input">
                                <option value="3" ${settings.characterCount === 3 ? 'selected' : ''}>3 Characters</option>
                            </select>
                            <p class="settings-help">Choose how many characters to display on the home screen</p>
                        </div>
                    </div>
                    
                    <div class="settings-section">
                        <h3 class="settings-section-title">Cache Management</h3>
                        
                        <div class="settings-item">
                            <p class="settings-help">Clear cached data to resolve issues or free up storage space</p>
                            
                            <div class="cache-actions">
                                <button class="cache-button" id="clear-all-cache">
                                    <i data-lucide="trash-2"></i>
                                    Clear All Cache Data
                                </button>
                                <button class="cache-button" id="clear-pwa-cache">
                                    <i data-lucide="refresh-cw"></i>
                                    Clear PWA Cache
                                </button>
                                <button class="cache-button" id="clear-service-workers">
                                    <i data-lucide="cpu"></i>
                                    Clear Service Workers
                                </button>
                                <button class="cache-button" id="clear-network-cache">
                                    <i data-lucide="wifi-off"></i>
                                    Clear Network Cache
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div class="settings-actions">
                        <button class="save-button" id="save-settings">
                            <i data-lucide="save"></i>
                            Save Settings
                        </button>
                        <button class="reset-button" id="reset-settings">
                            <i data-lucide="rotate-ccw"></i>
                            Reset to Defaults
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        const saveButton = this.getElement('#save-settings');
        const resetButton = this.getElement('#reset-settings');
        const backButton = this.getElement('#back-button');

        // Cache clearing buttons
        const clearAllCacheButton = this.getElement('#clear-all-cache');
        const clearPwaCacheButton = this.getElement('#clear-pwa-cache');
        const clearServiceWorkersButton = this.getElement('#clear-service-workers');
        const clearNetworkCacheButton = this.getElement('#clear-network-cache');

        if (saveButton) {
            saveButton.addEventListener('click', () => this.saveSettings());
        }

        if (resetButton) {
            resetButton.addEventListener('click', () => this.resetSettings());
        }

        if (backButton) {
            backButton.addEventListener('click', () => {
                window.location.hash = 'home';
            });
        }

        // Cache clearing event listeners
        if (clearAllCacheButton) {
            clearAllCacheButton.addEventListener('click', () => this.clearAllCache());
        }

        if (clearPwaCacheButton) {
            clearPwaCacheButton.addEventListener('click', () => this.clearPwaCache());
        }

        if (clearServiceWorkersButton) {
            clearServiceWorkersButton.addEventListener('click', () => this.clearServiceWorkers());
        }

        if (clearNetworkCacheButton) {
            clearNetworkCacheButton.addEventListener('click', () => this.clearNetworkCache());
        }
    }

    getSettings() {
        const settings = localStorage.getItem('aichatlang_settings');
        return settings ? JSON.parse(settings) : {
            openrouterKey: '',
            defaultModel: 'qwen/qwen-2.5-72b-instruct:free',
            customModel: '',
            characterCount: 3
        };
    }

    saveSettings() {
        const openrouterKey = this.getElement('#openrouter-key').value;
        const defaultModel = this.getElement('#default-model').value;
        const customModel = this.getElement('#custom-model').value;
        const characterCount = parseInt(this.getElement('#character-count').value);

        const settings = {
            openrouterKey,
            defaultModel,
            customModel,
            characterCount
        };

        localStorage.setItem('aichatlang_settings', JSON.stringify(settings));
        
        // Show success message
        this.showMessage('Settings saved successfully!', 'success');
    }

    resetSettings() {
        if (confirm('Are you sure you want to reset all settings to defaults?')) {
            localStorage.removeItem('aichatlang_settings');
            this.render(this.getTemplate());
            this.setupEventListeners();
            this.showMessage('Settings reset to defaults', 'info');
        }
    }

    showMessage(message, type = 'info') {
        // Remove existing message if any
        const existingMessage = this.getElement('.settings-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `settings-message ${type}`;
        messageDiv.textContent = message;
        
        // Add some basic styling
        messageDiv.style.cssText = `
            padding: 12px;
            margin: 16px 0;
            border-radius: 8px;
            background: ${type === 'success' ? '#dcfce7' : type === 'error' ? '#fee2e2' : '#dbeafe'};
            color: ${type === 'success' ? '#166534' : type === 'error' ? '#991b1b' : '#1e40af'};
            border: 1px solid ${type === 'success' ? '#22c55e' : type === 'error' ? '#ef4444' : '#3b82f6'};
        `;

        const container = this.getElement('.settings-container');
        if (container) {
            container.insertBefore(messageDiv, container.firstChild);
            
            // Auto-remove message after 3 seconds
            setTimeout(() => {
                if (messageDiv.parentNode) {
                    messageDiv.remove();
                }
            }, 3000);
        }
    }

    loadSettings() {
        // Settings are loaded when rendering the template
    }

    // Cache clearing methods
    async clearAllCache() {
        try {
            // Clear all cache types
            await this.clearPwaCache();
            await this.clearServiceWorkers();
            await this.clearNetworkCache();
            await this.clearLocalStorage();
            
            this.showMessage('All cache data cleared successfully! The app will reload...', 'success');
            
            // Reload the page after a short delay
            setTimeout(() => {
                window.location.reload();
            }, 2000);
        } catch (error) {
            console.error('Error clearing all cache:', error);
            this.showMessage('Error clearing cache data: ' + error.message, 'error');
        }
    }

    async clearPwaCache() {
        try {
            if ('caches' in window) {
                const cacheNames = await caches.keys();
                await Promise.all(cacheNames.map(name => caches.delete(name)));
                this.showMessage('PWA cache cleared successfully!', 'success');
            } else {
                this.showMessage('Cache API not available in this browser', 'error');
            }
        } catch (error) {
            console.error('Error clearing PWA cache:', error);
            this.showMessage('Error clearing PWA cache: ' + error.message, 'error');
        }
    }

    async clearServiceWorkers() {
        try {
            if ('serviceWorker' in navigator) {
                const registrations = await navigator.serviceWorker.getRegistrations();
                await Promise.all(registrations.map(reg => reg.unregister()));
                this.showMessage('Service workers cleared successfully!', 'success');
            } else {
                this.showMessage('Service Worker API not available in this browser', 'error');
            }
        } catch (error) {
            console.error('Error clearing service workers:', error);
            this.showMessage('Error clearing service workers: ' + error.message, 'error');
        }
    }

    async clearNetworkCache() {
        try {
            // Clear browser cache by forcing a reload with cache bypass
            if ('caches' in window) {
                const cacheNames = await caches.keys();
                await Promise.all(cacheNames.map(name => caches.delete(name)));
            }
            
            // Clear any stored network-related data
            localStorage.removeItem('network_cache');
            sessionStorage.removeItem('network_cache');
            
            this.showMessage('Network cache cleared successfully!', 'success');
        } catch (error) {
            console.error('Error clearing network cache:', error);
            this.showMessage('Error clearing network cache: ' + error.message, 'error');
        }
    }

    async clearLocalStorage() {
        try {
            // Clear localStorage except for essential settings
            const settings = localStorage.getItem('aichatlang_settings');
            localStorage.clear();
            
            // Restore settings if they existed
            if (settings) {
                localStorage.setItem('aichatlang_settings', settings);
            }
            
            // Clear sessionStorage
            sessionStorage.clear();
            
            this.showMessage('Local storage cleared successfully!', 'success');
        } catch (error) {
            console.error('Error clearing local storage:', error);
            this.showMessage('Error clearing local storage: ' + error.message, 'error');
        }
    }
}
