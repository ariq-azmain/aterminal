import chalk from 'chalk';
import { formatFileSize, sortFilesByName, modeToString } from '../../utils/helpers.js';

export default {
    async execute(context) {
        const { vfs, session, args } = context;
        let targetPath = session.cwd;
        let showHidden = false;
        let longFormat = false;
        
        for (const arg of args) {
            if (arg === '-a' || arg === '--all') showHidden = true;
            else if (arg === '-l') longFormat = true;
            else if (!arg.startsWith('-')) targetPath = arg;
        }
        
        const absPath = vfs.resolvePath(targetPath, session.cwd);
        const entries = await vfs.readdir(absPath);
        
        let filtered = showHidden ? entries : entries.filter(e => !e.name.startsWith('.'));
        filtered = sortFilesByName(filtered);
        
        if (longFormat) {
            for (const entry of filtered) {
                const stats = await vfs.stat(vfs.joinPath(absPath, entry.name));
                const perms = modeToString(stats.mode, stats.isDirectory);
                const size = formatFileSize(stats.size);
                const mtime = stats.mtime.toLocaleString();
                const coloredName = stats.isDirectory ? chalk.blue(entry.name + '/') : entry.name;
                console.log(`${perms} 1 ${stats.owner || 'user'} ${size.padStart(8)} ${mtime} ${coloredName}`);
            }
        } else {
            const colorful = filtered.map(e => e.isDirectory ? chalk.blue(e.name + '/') : e.name);
            console.log(colorful.join('  '));
        }
        return '';
    }
};