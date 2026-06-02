import os from 'os';
import chalk from 'chalk';

export class Session {
    constructor(vfs, cwd) {
        this.vfs = vfs;
        this.cwd = cwd;
        this.history = [];
        this.env = { ...process.env };
    }
    
    getPrompt() {
        const shortCwd = this.getShortCwd();
        // Styled prompt with colors and emoji
        return chalk.green.bold(`${os.userInfo().username}@${os.hostname()}`) + 
               chalk.blue(`:${shortCwd}`) + 
               chalk.yellow('$ ') + chalk.reset('');
    }
    
    getShortCwd() {
        const home = process.env.HOME || '/home/user';
        if (this.cwd === home) return '~';
        if (this.cwd.startsWith(home)) return '~' + this.cwd.slice(home.length);
        // For virtual root
        if (this.cwd === '/') return '/';
        return this.cwd;
    }
    
    addToHistory(command) {
        this.history.push(command);
        if (this.history.length > 1000) this.history.shift();
    }
    
    getHistory() {
        return [...this.history];
    }
}