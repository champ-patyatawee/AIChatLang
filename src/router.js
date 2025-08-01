export class Router {
    constructor() {
        this.routes = {};
        this.currentRoute = '';
    }

    addRoute(path, callback) {
        this.routes[path] = callback;
    }

    navigate(path) {
        window.location.hash = path;
        this.currentRoute = path;
    }

    handleRouteChange() {
        const hash = window.location.hash.slice(1) || '';
        const route = this.routes[hash] || this.routes[''];
        
        if (route) {
            route();
            this.currentRoute = hash;
        }
    }

    handleInitialRoute() {
        const hash = window.location.hash.slice(1) || '';
        const route = this.routes[hash] || this.routes[''];
        
        if (route) {
            route();
            this.currentRoute = hash;
        } else {
            // Default to home route
            this.navigate('home');
        }
    }

    getCurrentRoute() {
        return this.currentRoute;
    }
}
