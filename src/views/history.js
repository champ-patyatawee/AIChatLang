import { BaseView } from './base.js';

export class HistoryView extends BaseView {
    constructor() {
        super();
        this.conversations = [];
    }

    async load() {
        this.loadConversations();
        this.render(this.getTemplate());
        this.setupEventListeners();
    }

    loadConversations() {
        try {
            const historyData = localStorage.getItem('aichatlang_chat_history');
            if (historyData) {
                const parsedData = JSON.parse(historyData);
                this.conversations = parsedData.conversations || [];
            }
        } catch (error) {
            console.error('Error loading chat history:', error);
            this.conversations = [];
        }
    }

    getTemplate() {
        return `
            <div class="history-view view active">
                <div class="history-header">
                    <h2 class="history-title">Conversation History</h2>
                    <p class="history-subtitle">Your past conversations with AI characters</p>
                </div>
                
                <div class="history-container">
                    ${this.renderConversations()}
                </div>
                
                <div class="footer-note">
                    <p>Click on a conversation to continue chatting</p>
                </div>
            </div>
        `;
    }

    renderConversations() {
        if (this.conversations.length === 0) {
            return `
                <div class="empty-history">
                    <i data-lucide="message-circle"></i>
                    <h3>No conversations yet</h3>
                    <p>Start a new conversation to see it here</p>
                </div>
            `;
        }

        return this.conversations.map(conversation => {
            const date = new Date(conversation.lastUpdated);
            const formattedDate = date.toLocaleDateString();
            const formattedTime = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            return `
                <div class="conversation-card" data-conversation-id="${conversation.id}">
                    <div class="conversation-header">
                        <div class="character-info">
                            <div class="character-avatar">
                                <i data-lucide="${conversation.characterIcon}"></i>
                            </div>
                            <div class="character-details">
                                <h3 class="character-name">${conversation.characterName}</h3>
                                <p class="conversation-date">${formattedDate} at ${formattedTime}</p>
                            </div>
                        </div>
                        <div class="conversation-actions">
                            <button class="continue-btn" data-conversation-id="${conversation.id}" title="Continue conversation">
                                <i data-lucide="message-circle"></i>
                            </button>
                            <button class="delete-btn" data-conversation-id="${conversation.id}" title="Delete conversation">
                                <i data-lucide="trash-2"></i>
                            </button>
                        </div>
                    </div>
                    <div class="conversation-preview">
                        <p class="preview-text">${this.getConversationPreview(conversation)}</p>
                        <p class="message-count">${conversation.messages.length} messages</p>
                    </div>
                </div>
            `;
        }).join('');
    }

    getConversationPreview(conversation) {
        if (conversation.messages.length === 0) return 'Empty conversation';
        
        // Get the last message for preview
        const lastMessage = conversation.messages[conversation.messages.length - 1];
        if (lastMessage.isUser) {
            return `You: ${lastMessage.content}`;
        } else {
            return `${conversation.characterName}: ${lastMessage.content.thai || lastMessage.content.english || 'Message'}`;
        }
    }

    setupEventListeners() {
        // Continue conversation buttons
        const continueButtons = this.getElements('.continue-btn');
        continueButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const conversationId = button.getAttribute('data-conversation-id');
                this.continueConversation(conversationId);
            });
        });

        // Delete conversation buttons
        const deleteButtons = this.getElements('.delete-btn');
        deleteButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const conversationId = button.getAttribute('data-conversation-id');
                this.deleteConversation(conversationId);
            });
        });

        // Initialize Lucide icons
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    continueConversation(conversationId) {
        // Store the selected conversation ID for the chat view to use
        localStorage.setItem('selectedConversationId', conversationId);
        
        // Navigate to chat view
        window.location.hash = 'chat';
    }

    deleteConversation(conversationId) {
        if (confirm('Are you sure you want to delete this conversation?')) {
            // Remove the conversation from the array
            this.conversations = this.conversations.filter(conv => conv.id !== conversationId);
            
            // Save the updated conversations
            this.saveConversations();
            
            // Re-render the view
            this.render(this.getTemplate());
            this.setupEventListeners();
        }
    }

    saveConversations() {
        try {
            const historyData = {
                conversations: this.conversations
            };
            localStorage.setItem('aichatlang_chat_history', JSON.stringify(historyData));
        } catch (error) {
            console.error('Error saving chat history:', error);
        }
    }
}