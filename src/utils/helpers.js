import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

export function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024*1024) return (bytes/1024).toFixed(1) + ' KB';
    return (bytes/(1024*1024)).toFixed(1) + ' MB';
}

export function sortFilesByName(files) {
    return files.sort((a,b) => a.name.localeCompare(b.name));
}

export function loadConfig() {
    const __dirname = path.dirname(fileURLToPath(import.meta.url));
    const configPath = path.join(__dirname, '../../config/default.json');
    const raw = fs.readFileSync(configPath, 'utf-8');
    return JSON.parse(raw);
}

export async function resolveWildcards(pattern, vfs, cwd) {
    if (!pattern.includes('*') && !pattern.includes('?')) {
        return [vfs.resolvePath(pattern, cwd)];
    }
    const dir = vfs.resolvePath(path.posix.dirname(pattern), cwd);
    const base = path.posix.basename(pattern);
    const regex = new RegExp('^' + base.replace(/\*/g, '.*').replace(/\?/g, '.') + '$');
    const entries = await vfs.readdir(dir);
    return entries
        .filter(e => regex.test(e.name))
        .map(e => vfs.joinPath(dir, e.name));
}

export function parsePermissions(permStr) {
    if (typeof permStr === 'number') return permStr;
    if (/^[0-7]{3}$/.test(permStr)) return parseInt(permStr, 8);
    throw new Error('Invalid permission format');
}

export function formatDate(date) {
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
    if (date > sixMonthsAgo) {
        return date.toLocaleString('en-US', { month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    } else {
        return date.toLocaleString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    }
}

export function modeToString(mode, isDir) {
    const m = mode || 0o755;
    const type = isDir ? 'd' : '-';
    const u = (m & 0o400) ? 'r' : '-';
    const u2 = (m & 0o200) ? 'w' : '-';
    const u3 = (m & 0o100) ? 'x' : '-';
    const g = (m & 0o040) ? 'r' : '-';
    const g2 = (m & 0o020) ? 'w' : '-';
    const g3 = (m & 0o010) ? 'x' : '-';
    const o = (m & 0o004) ? 'r' : '-';
    const o2 = (m & 0o002) ? 'w' : '-';
    const o3 = (m & 0o001) ? 'x' : '-';
    return `${type}${u}${u2}${u3}${g}${g2}${g3}${o}${o2}${o3}`;
}

export async function ensureDefaultDirectories(vfs) {
    await vfs.mkdir('/home', true).catch(() => {});
    const username = process.env.USER || 'user';
    const homePath = `/home/${username}`;
    await vfs.mkdir(homePath, true).catch(() => {});
    await vfs.mkdir(`${homePath}/Documents`, true).catch(() => {});
}