import chalk from 'chalk';
import os from 'os';

export class PromptBuilder {
    constructor(session, config) {
        this.session = session;
        this.config = config;
    }
    
    build() {
        if (!this.session) return '> ';
        let format = this.config.promptFormat || '{user}@{host}:{cwd}$ ';
        let result = format.replace('{user}', this.session.user.username)
                           .replace('{host}', os.hostname())
                           .replace('{cwd}', this.session.getShortCwd());
        // Apply color
        const color = this.config.colors?.prompt || 'green';
        return chalk[color](result);
    }
}