import { BaseView } from './base.js';

export class HomeView extends BaseView {
    constructor() {
        super();
        this.characters = [];
        this.currentCharacters = [0, 1, 2]; // Indexes of first 3 characters
    }

    async load() {
        await this.loadCharacters();
        // Update currentCharacters to show the last 3 if more than 3 exist, otherwise show the first 3
        if (this.characters.length > 3) {
            this.currentCharacters = [this.characters.length - 3, this.characters.length - 2, this.characters.length - 1];
        } else {
            this.currentCharacters = [0, 1, 2];
        }
        super.load();
        this.render(this.getTemplate());
        this.setupEventListeners();
    }

    getSettings() {
        const settings = localStorage.getItem('aichatlang_settings');
        return settings ? JSON.parse(settings) : {
            openrouterKey: '',
            defaultModel: ''
        };
    }

    async loadCharacters() {
        console.log("loadCharacters called");
        try {
            // First, try to get characters from localStorage
            const storedCharacters = localStorage.getItem('aichatlang_characters');
            console.log("Retrieved from localStorage:", storedCharacters ? "Yes" : "No");
            if (storedCharacters) {
                const parsedData = JSON.parse(storedCharacters);
                console.log("Parsed localStorage data:", parsedData);
                if (parsedData && Array.isArray(parsedData.characters) && parsedData.characters.length > 0) {
                    console.log("Setting characters from localStorage:", parsedData.characters.length);
                    this.characters = parsedData.characters;
                    console.log("this.characters after localStorage load:", this.characters);
                    return; // Successfully loaded from localStorage
                } else {
                    console.log("localStorage data is invalid or empty array.");
                }
            } else {
                console.log("No characters found in localStorage.");
            }

            console.log("Fetching from characters.json file.");
            // If not in localStorage or invalid, fetch from the file
            const response = await fetch('./src/data/characters.json');
            const data = await response.json();
            console.log("Fetched from file:", data);
            this.characters = data.characters;
            console.log("this.characters after file load:", this.characters);
        } catch (error) {
            console.error('Error loading characters:', error);
        }
        console.log("Final this.characters in loadCharacters:", this.characters);
    }

    getTemplate() {
        return `
            <div class="home-view view active">
                <h2 class="home-title">Select Your Conversation Partner</h2>
                <div class="characters-grid">
                    ${this.renderCharacters()}
                </div>
                
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="random-button" id="random-character">
                        <i data-lucide="shuffle"></i>
                        Random Character
                    </button>
                </div>
            </div>
        `;
    }

    renderCharacters() {
        return this.currentCharacters.map(index => {
            const character = this.characters[index];
            return `
                <div class="character-card">
                    <div class="character-image">
                        <i data-lucide="${character.icon}"></i>
                    </div>
                    <div class="character-info">
                        <h3 class="character-name">${character.name}</h3>
                        <h4 class="character-name-thai">${character.nameThai}</h4>
                        <p class="character-description">
                            ${character.description}
                        </p>
                        <p class="character-description-thai">
                            ${character.descriptionThai}
                        </p>
                        <button class="chat-button" data-character="${character.name}">
                            <i data-lucide="message-circle"></i>
                            Chat Now
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    setupEventListeners() {
        // Character selection buttons
        const chatButtons = this.getElements('.chat-button');
        chatButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const characterName = button.getAttribute('data-character');
                this.selectCharacter(characterName);
            });
        });

        // Random character button
        const randomButton = this.getElement('#random-character');
        if (randomButton) {
            randomButton.addEventListener('click', () => {
                this.randomCharacter();
            });
        }
    }

    selectCharacter(characterName) {
        // Store selected character in localStorage
        localStorage.setItem('selectedCharacter', characterName);
        
        // Navigate to chat view
        window.location.hash = 'chat';
    }

    async generateRandomCharacters() {
        const settings = this.getSettings();
        if (!settings.openrouterKey) {
            alert('OpenRouter API key not configured. Please set it in Settings.');
            return;
        }

            const randomButton = this.getElement('#random-character');
            const originalButtonText = randomButton.innerHTML;
            randomButton.innerHTML = '<i class="animate-spin" data-lucide="loader-2"></i> Generating...';
            randomButton.disabled = true;
            // Ensure Lucide icons are created after a small delay to allow DOM update
            setTimeout(() => {
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                    // Apply the animation class to the SVG element after it's created
                    const loaderIcon = randomButton.querySelector('[data-lucide="loader-2"]');
                    if (loaderIcon && loaderIcon.nextElementSibling) {
                        loaderIcon.nextElementSibling.classList.add('animate-spin');
                    }
                }
            }, 10);

        try {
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
                            role: "system",
                            content: `You are a creative assistant that generates unique AI characters for a language learning app.
                            Each character must have:
                            - A unique name (English)
                            - A Thai name translation
                            - A short icon name (e.g., bot, star, zap, heart, sun, music, book, code, game, coffee)
                            - A short English description (max 15 words)
                            - A Thai description translation (max 15 words)
                            - A detailed system prompt in English for role-playing as that character.
                            - A detailed system prompt in Thai for role-playing as that character.

                            Respond with a JSON object containing an array named "characters" with exactly 3 new character objects.
                            Each character object should have: id (unique number), name, nameThai, icon, description, descriptionThai, systemPrompt, systemPromptThai.
                            Ensure all names and descriptions are unique and creative.`
                        },
                        {
                            role: "user",
                            content: "Generate 3 new unique AI characters for a English language learning app."
                        }
                    ],
                    temperature: 0.8,
                    max_tokens: 1500
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }

            const data = await response.json();
            const aiResponse = data.choices[0].message.content;

            // Try to parse the JSON response, handling potential markdown formatting
            let newCharacters;
            try {
                // Remove markdown code block formatting if present
                let jsonStr = aiResponse;
                if (jsonStr.startsWith('```json')) {
                    jsonStr = jsonStr.replace(/^```json\n?/, '').replace(/\n?```$/, '');
                } else if (jsonStr.startsWith('```')) {
                    jsonStr = jsonStr.replace(/^```\n?/, '').replace(/\n?```$/, '');
                }
                newCharacters = JSON.parse(jsonStr);
            } catch (parseError) {
                console.error('Failed to parse AI response as JSON:', parseError);
                console.log('Raw AI response:', aiResponse);
                console.log('Attempted JSON string:', jsonStr); // Log the string that was parsed
                throw new Error('Invalid character data received from AI.');
            }

            if (!newCharacters.characters || !Array.isArray(newCharacters.characters) || newCharacters.characters.length !== 3) {
                throw new Error('AI did not return the correct format for characters.');
            }

            // Validate and prepare characters
            const validatedCharacters = newCharacters.characters.map((char, index) => ({
                id: this.characters.length + index + 1, // Ensure unique IDs
                name: char.name || `Character ${this.characters.length + index + 1}`,
                nameThai: char.nameThai || `ตัวละคร ${this.characters.length + index + 1}`,
                icon: char.icon || 'bot',
                description: char.description || 'A helpful AI assistant.',
                descriptionThai: char.descriptionThai || 'ผู้ช่วย AI ที่เป็นประโยชน์',
                model: settings.defaultModel || "",
                systemPrompt: char.systemPrompt || `You are ${char.name || 'a helpful AI assistant'}, a friendly AI for language learning. Respond in English.`,
                systemPromptThai: char.systemPromptThai || `คุณคือ ${char.nameThai || 'ผู้ช่วย AI'}, AI เพื่อนบ้านสำหรับการเรียนรู้ภาษา ตอบกลับเป็นภาษาไทยก่อน แล้วตามด้วยภาษาอังกฤษ`
            }));

            // Add new characters to the list
            this.characters.push(...validatedCharacters);
            
            // Select the 3 new characters
            this.currentCharacters = [this.characters.length - 3, this.characters.length - 2, this.characters.length - 1];

            // Save updated characters to localStorage
            try {
                localStorage.setItem('aichatlang_characters', JSON.stringify({ characters: this.characters }));
            } catch (e) {
                console.error('Error saving characters to localStorage:', e);
            }

            // Re-render characters
            const grid = this.getElement('.characters-grid');
            if (grid) {
                grid.innerHTML = this.renderCharacters();
                if (typeof lucide !== 'undefined') lucide.createIcons();
                this.setupEventListeners(); // Re-setup event listeners for new buttons
            }

        } catch (error) {
            console.error('Error generating random characters:', error);
            alert(`Failed to generate characters: ${error.message}`);
        } finally {
            randomButton.innerHTML = originalButtonText;
            randomButton.disabled = false;
            // Ensure Lucide icons are created after a small delay to allow DOM update
            setTimeout(() => {
                if (typeof lucide !== 'undefined') lucide.createIcons();
            }, 10);
        }
    }

    randomCharacter() {
        this.generateRandomCharacters();
    }

}
