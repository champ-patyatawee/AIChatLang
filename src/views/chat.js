import { BaseView } from './base.js';

export class ChatView extends BaseView {
    constructor() {
        super();
        this.currentConversation = null;
        this.conversationId = null;
    }

    getSettings() {
        const settings = localStorage.getItem('aichatlang_settings');
        return settings ? JSON.parse(settings) : {
            openrouterKey: '',
            defaultModel: ''
        };
    }

    async getCharacterInfo(characterName) {
        try {
            // First, try to get characters from localStorage
            const storedCharacters = localStorage.getItem('aichatlang_characters');
            let characters = [];
            if (storedCharacters) {
                const parsedData = JSON.parse(storedCharacters);
                if (parsedData && Array.isArray(parsedData.characters)) {
                    characters = parsedData.characters;
                }
            }

            // If not in localStorage or invalid, fetch from the file
            if (characters.length === 0) {
                const response = await fetch('./src/data/characters.json');
                const data = await response.json();
                characters = data.characters;
            }

            const character = characters.find(char => char.name === characterName);
            return character || characters[0]; // Fallback to first character
        } catch (error) {
            console.error('Error loading character info:', error);
            return null;
        }
    }

    async load() {
        // Make this instance globally accessible for onclick handlers
        window.chatView = this;
        
        // Check if we're continuing an existing conversation
        const selectedConversationId = localStorage.getItem('selectedConversationId');
        if (selectedConversationId) {
            this.loadConversation(selectedConversationId);
            localStorage.removeItem('selectedConversationId'); // Clear after loading
        } else {
            this.startNewConversation();
        }
        
        this.render(this.getTemplate());
        this.setupEventListeners();
    }

    getTemplate() {
        const selectedCharacter = localStorage.getItem('selectedCharacter') || 'AI Assistant';
        
        return `
            <div class="chat-view view active">
                <div class="chat-container">
                    <div class="chat-messages" id="chat-messages">
                        ${this.currentConversation && this.currentConversation.messages && this.currentConversation.messages.length > 0 ? this.renderConversationHistory() : this.getDefaultMessages(selectedCharacter)}
                    </div>
                </div>
                
                <div class="input-area">
                    <div class="input-container">
                        <div class="input-wrapper">
                            <textarea class="input-field" id="user-input" placeholder="Type your message..."></textarea>
                            <button class="send-button" id="send-btn">
                                <i data-lucide="send"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    // Chat History Methods
    startNewConversation() {
        const selectedCharacter = localStorage.getItem('selectedCharacter') || 'AI Assistant';
        this.conversationId = this.generateConversationId();
        this.currentConversation = {
            id: this.conversationId,
            characterName: selectedCharacter,
            characterIcon: 'bot', // Default icon, will be updated when character info is loaded
            messages: [],
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
        };
    }

    async loadConversation(conversationId) {
        try {
            const historyData = localStorage.getItem('aichatlang_chat_history');
            if (historyData) {
                const parsedData = JSON.parse(historyData);
                const conversation = parsedData.conversations.find(conv => conv.id === conversationId);
                
                if (conversation) {
                    this.conversationId = conversationId;
                    this.currentConversation = conversation;
                    
                    // Set the selected character from the conversation
                    localStorage.setItem('selectedCharacter', conversation.characterName);
                }
            }
        } catch (error) {
            console.error('Error loading conversation:', error);
            this.startNewConversation();
        }
    }

    saveConversation() {
        if (!this.currentConversation) return;
        
        try {
            // Update the last updated timestamp
            this.currentConversation.lastUpdated = new Date().toISOString();
            
            // Get existing conversations or create new storage
            const historyData = localStorage.getItem('aichatlang_chat_history');
            let conversations = [];
            
            if (historyData) {
                const parsedData = JSON.parse(historyData);
                conversations = parsedData.conversations || [];
            }
            
            // Find if this conversation already exists
            const existingIndex = conversations.findIndex(conv => conv.id === this.conversationId);
            
            if (existingIndex !== -1) {
                // Update existing conversation
                conversations[existingIndex] = this.currentConversation;
            } else {
                // Add new conversation
                conversations.push(this.currentConversation);
            }
            
            // Save back to localStorage
            localStorage.setItem('aichatlang_chat_history', JSON.stringify({
                conversations: conversations
            }));
        } catch (error) {
            console.error('Error saving conversation:', error);
        }
    }

    generateConversationId() {
        return 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    getDefaultMessages(selectedCharacter) {
        return `
            <div class="message ai-message">
                <div class="message-header-line">
                    <div class="avatar ai-avatar">AI</div>
                    <div class="message-header ai-header">
                        <span>${selectedCharacter}</span>
                    </div>
                </div>
                <div class="message-text">Hello! I'm ${selectedCharacter} 👋</div>
            </div>
        `;
    }

    renderConversationHistory() {
        if (!this.currentConversation || !this.currentConversation.messages) {
            return '';
        }

        return this.currentConversation.messages.map(message => {
            if (message.isUser) {
                // User message
                const isThai = /[\u0E00-\u0E7F]/.test(message.content);
                return `
                    <div class="message user-message">
                        <div class="message-header-line">
                            <div class="avatar user-avatar">U</div>
                            <div class="message-header user-header">
                                <span>You (${isThai ? 'ไทย' : 'English'})</span>
                            </div>
                        </div>
                        <div class="${isThai ? 'thai-text' : 'english-text'}">${message.content}</div>
                    </div>
                `;
            } else {
                // AI message - English only with translate button
                const messageId = `msg-${message.timestamp || Date.now()}`;
                const showThai = message.content._showThai || false;
                
                // Ensure we always have English content, with Thai available for translation
                let englishContent = message.content.english || message.content || '';
                let thaiContent = message.content.thai || '';
                
                // For backward compatibility, if we have old format with only Thai content
                if (!englishContent && thaiContent) {
                    // Use the Thai content as English (old format) and clear Thai field
                    englishContent = thaiContent;
                    thaiContent = '';
                }
                
                // Process markdown for English content only
                const processedEnglishContent = typeof marked !== 'undefined' ? marked.parse(englishContent) : englishContent;
                
                return `
                    <div class="message ai-message" data-message-id="${messageId}">
                        <div class="message-header-line">
                            <div class="avatar ai-avatar">AI</div>
                            <div class="message-header ai-header">
                                <span>${this.currentConversation.characterName}</span>
                            </div>
                        </div>
                        <div class="message-text ${showThai ? 'thai-translation' : ''}" ${showThai ? '' : 'data-markdown="true"'}>${showThai ? (thaiContent || englishContent) : processedEnglishContent}</div>
                    </div>
                `;
            }
        }).join('');
    }

    setupEventListeners() {
        const sendBtn = this.getElement('#send-btn');
        const userInput = this.getElement('#user-input');

        if (sendBtn && userInput) {
            sendBtn.addEventListener('click', () => this.sendMessage());
            
            userInput.addEventListener('input', () => {
                // Auto-resize textarea
                userInput.style.height = 'auto';
                userInput.style.height = (userInput.scrollHeight) + 'px';
            });
            
            // Allow Enter key to send (with Shift for new line)
            userInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
    }

    sendMessage() {
        const userInput = this.getElement('#user-input');
        const message = userInput.value.trim();
        
        if (message) {
            // Add user message to conversation
            this.addMessageToConversation(message, true);
            
            // Add user message to UI
            this.addMessage(message, true);
            userInput.value = '';
            
            // Reset textarea height
            userInput.style.height = 'auto';
            
            // Get AI response
            this.getAIResponse(message);
        }
    }

    addMessage(message, isUser = false) {
        const chatMessages = this.getElement('#chat-messages');
        if (!chatMessages) return;

        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(isUser ? 'user-message' : 'ai-message');
        
        if (isUser) {
            // User message - detect language
            const isThai = /[\u0E00-\u0E7F]/.test(message);
            messageDiv.innerHTML = `
                <div class="message-header-line">
                    <div class="avatar user-avatar">U</div>
                    <div class="message-header user-header">
                        <span>You (${isThai ? 'ไทย' : 'English'})</span>
                    </div>
                </div>
                <div class="${isThai ? 'thai-text' : 'english-text'}">${message}</div>
            `;
        } else {
            // AI message - English only with translate button
            const selectedCharacter = localStorage.getItem('selectedCharacter') || 'Translation Assistant';
            const messageId = `msg-${Date.now()}`;
            
            // Ensure we always show English content for AI messages
            const englishContent = message.english || message;
            const thaiContent = message.thai || '';
            const showThai = message._showThai || false;
            
            // Process markdown for English content only
            const processedEnglishContent = typeof marked !== 'undefined' ? marked.parse(englishContent) : englishContent;
            
            messageDiv.innerHTML = `
                <div data-message-id="${messageId}">
                    <div class="message-header-line">
                        <div class="avatar ai-avatar">AI</div>
                        <div class="message-header ai-header">
                            <span>${selectedCharacter}</span>
                        </div>
                    </div>
                    <div class="message-text ${showThai ? 'thai-translation' : ''}" ${showThai ? '' : 'data-markdown="true"'}>${showThai ? (thaiContent || englishContent) : processedEnglishContent}</div>
                </div>
            `;
        }
        
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    addMessageToConversation(message, isUser = false) {
        if (!this.currentConversation) return;
        
        // Create message object
        const messageObj = {
            content: message,
            isUser: isUser,
            timestamp: new Date().toISOString()
        };
        
        // Add to conversation
        this.currentConversation.messages.push(messageObj);
        
        // Save conversation
        this.saveConversation();
    }

    showTyping() {
        const chatMessages = this.getElement('#chat-messages');
        if (!chatMessages) return;

        const typingDiv = document.createElement('div');
        typingDiv.classList.add('typing-indicator');
        typingDiv.id = 'typing-indicator';
        typingDiv.innerHTML = `
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-text">AI is thinking...</div>
        `;
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    hideTyping() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    async getAIResponse(userMessage) {
        this.showTyping();
        
        try {
            const settings = this.getSettings();
            const selectedCharacter = localStorage.getItem('selectedCharacter') || 'Siri';
            const characterInfo = await this.getCharacterInfo(selectedCharacter);
            
            if (!settings.openrouterKey) {
                throw new Error('OpenRouter API key not configured. Please set it in Settings.');
            }
            
            // Update character icon in conversation if not set
            if (this.currentConversation && characterInfo && !this.currentConversation.characterIconUpdated) {
                this.currentConversation.characterIcon = characterInfo.icon || 'bot';
                this.currentConversation.characterIconUpdated = true;
            }
            
            const model = settings.customModel || characterInfo?.model || settings.defaultModel;
            const systemPrompt = characterInfo?.systemPrompt
            
            // Build conversation history for context
            const conversationHistory = this.buildConversationHistory();
            
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${settings.openrouterKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'AIChatLang'
                },
                body: JSON.stringify({
                    model: model,
                    messages: [
                        { role: 'system', content: systemPrompt + "When the user types a message, you must introduce yourself in character and immediately begin a conversation, scenario, or lesson relevant to your role. CRITICAL RULE: short answer only max 150" },
                        ...conversationHistory,
                        { role: 'user', content: userMessage }
                    ],
                    temperature: 0.7,
                    max_tokens: 500
                })
            });
            
            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }
            
            const data = await response.json();
            const aiResponse = data.choices[0].message.content;
            
            // The AI now responds only in English
            const aiMessageObj = {
                thai: '', // Will be populated via translation feature
                english: aiResponse
            };
            
            this.hideTyping();
            
            // Add AI message to conversation
            this.addMessageToConversation(aiMessageObj, false);
            
            // Add AI message to UI
            this.addMessage(aiMessageObj);
            
        } catch (error) {
            this.hideTyping();
            console.error('Error getting AI response:', error);
            
            const errorMessage = {
                thai: '', // Error messages will be translated on demand
                english: 'Sorry, there was an error processing your response. Please try again.'
            };
            
            // Add error message to conversation
            this.addMessageToConversation(errorMessage, false);
            
            // Add error message to UI
            this.addMessage(errorMessage);
        }
    }

    buildConversationHistory() {
        if (!this.currentConversation || !this.currentConversation.messages) {
            return [];
        }
        
        // Convert conversation messages to API format
        // Limit to last 10 messages to avoid token limits
        const recentMessages = this.currentConversation.messages.slice(-10);
        
        return recentMessages.map(message => {
            if (message.isUser) {
                return { role: 'user', content: message.content };
            } else {
                // For AI messages, use the English response (AI now responds only in English)
                // For backward compatibility, if only Thai exists, use it as English
                const englishContent = message.content.english || message.content || '';
                return { role: 'assistant', content: englishContent };
            }
        });
    }

    // Translation functionality
    async translateMessage(messageId, messageType = 'ai') {
        try {
            const messageElement = document.querySelector(`[data-message-id="${messageId}"]`);
            if (!messageElement) return;

            const messageTextElement = messageElement.querySelector('.message-text');
            if (!messageTextElement) return;

            const currentText = messageTextElement.textContent;
            
            // Check if already showing Thai translation
            if (messageTextElement.classList.contains('thai-translation')) {
                // Switch back to English
                messageTextElement.classList.remove('thai-translation');
                messageTextElement.textContent = currentText;
                return;
            }

            // Show loading state
            messageTextElement.style.opacity = '0.5';
            messageTextElement.textContent = 'Translating...';

            const settings = this.getSettings();
            if (!settings.openrouterKey) {
                throw new Error('OpenRouter API key not configured. Please set it in Settings.');
            }

            // Get translation from LLM
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${settings.openrouterKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'AIChatLang'
                },
                body: JSON.stringify({
                    model: settings.defaultModel,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a translation expert. Translate the given English text to Thai only. Provide only the Thai translation without any additional text or explanations.'
                        },
                        { role: 'user', content: currentText }
                    ],
                    temperature: 0.3,
                    max_tokens: 200
                })
            });

            if (!response.ok) {
                throw new Error(`Translation request failed with status ${response.status}`);
            }

            const data = await response.json();
            const thaiTranslation = data.choices[0].message.content.trim();

            // Update the message display
            messageTextElement.classList.add('thai-translation');
            messageTextElement.textContent = thaiTranslation;
            messageTextElement.style.opacity = '1';

            // Update the conversation data if it's an AI message
            if (messageType === 'ai' && this.currentConversation) {
                const message = this.currentConversation.messages.find(msg =>
                    msg.timestamp && messageId.includes(msg.timestamp.toString())
                );
                if (message) {
                    message.content.thai = thaiTranslation;
                    message.content._showThai = true;
                    this.saveConversation();
                }
            }

        } catch (error) {
            console.error('Error translating message:', error);
            const messageTextElement = document.querySelector(`[data-message-id="${messageId}"] .message-text`);
            if (messageTextElement) {
                messageTextElement.style.opacity = '1';
                messageTextElement.textContent = 'Translation failed. Please try again.';
            }
        }
    }

    async translateDefaultMessage(messageIndex) {
        const defaultMessages = document.querySelectorAll('.message.ai-message');
        if (messageIndex >= defaultMessages.length) return;

        const messageElement = defaultMessages[messageIndex];
        const messageTextElement = messageElement.querySelector('.message-text');
        if (!messageTextElement) return;

        const currentText = messageTextElement.textContent;
        
        // Check if already showing Thai translation
        if (messageTextElement.classList.contains('thai-translation')) {
            // Switch back to English
            messageTextElement.classList.remove('thai-translation');
            messageTextElement.textContent = currentText;
            return;
        }

        // Show loading state
        messageTextElement.style.opacity = '0.5';
        messageTextElement.textContent = 'Translating...';

        try {
            const settings = this.getSettings();
            if (!settings.openrouterKey) {
                throw new Error('OpenRouter API key not configured. Please set it in Settings.');
            }

            // Get translation from LLM
            const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${settings.openrouterKey}`,
                    'Content-Type': 'application/json',
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'AIChatLang'
                },
                body: JSON.stringify({
                    model: settings.defaultModel,
                    messages: [
                        {
                            role: 'system',
                            content: 'You are a translation expert. Translate the given English text to Thai only. Provide only the Thai translation without any additional text or explanations.'
                        },
                        { role: 'user', content: currentText }
                    ],
                    temperature: 0.3,
                    max_tokens: 200
                })
            });

            if (!response.ok) {
                throw new Error(`Translation request failed with status ${response.status}`);
            }

            const data = await response.json();
            const thaiTranslation = data.choices[0].message.content.trim();

            // Update the message display
            messageTextElement.classList.add('thai-translation');
            messageTextElement.textContent = thaiTranslation;
            messageTextElement.style.opacity = '1';

        } catch (error) {
            console.error('Error translating default message:', error);
            messageTextElement.style.opacity = '1';
            messageTextElement.textContent = 'Translation failed. Please try again.';
        }
    }
}
