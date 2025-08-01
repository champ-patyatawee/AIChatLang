export class BaseView {
    constructor() {
        this.container = document.getElementById('main-content');
    }

    async load() {
        throw new Error('load() method must be implemented by subclass');
    }

    render(html) {
        if (this.container) {
            this.container.innerHTML = html;
            // Reinitialize Lucide icons if available
            if (typeof lucide !== 'undefined') {
                lucide.createIcons();
            }
        }
    }

    getElement(selector) {
        return this.container.querySelector(selector);
    }

    getElements(selector) {
        return this.container.querySelectorAll(selector);
    }

    addEventListener(selector, event, callback) {
        const element = this.getElement(selector);
        if (element) {
            element.addEventListener(event, callback);
        }
    }
}
