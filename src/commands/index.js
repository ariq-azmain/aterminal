import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const builtinDir = path.join(__dirname, 'builtin');

export class CommandRegistry {
    constructor(vfs, session, jobControl, config) {
        this.handlers = new Map();
        this.vfs = vfs;
        this.session = session;
        this.jobControl = jobControl;
        this.config = config;
        this.loadBuiltins();
    }
    
    async loadBuiltins() {
        const files = fs.readdirSync(builtinDir).filter(f => f.endsWith('.js'));
        for (const file of files) {
            const module = await import(`./builtin/${file}`);
            const commandName = path.basename(file, '.js');
            if (module.default && typeof module.default.execute === 'function') {
                this.register(commandName, module.default);
            }
        }
    }
    
    register(name, handler) {
        this.handlers.set(name, handler);
    }
    
    getHandler(name) {
        return this.handlers.get(name);
    }
    
    getAllCommandNames() {
        return Array.from(this.handlers.keys()).sort();
    }
}