import path from 'path';
import { Directory } from './directory.js';
import { File } from './file.js';
import { Readable, Writable } from 'stream';

export class VirtualFileSystem {
    constructor(rootNode = null) {
        this.root = rootNode || new Directory('/', 'user', 'user', 0o755);
    }
    
    resolvePath(relativePath, basePath = '/') {
        if (relativePath.startsWith('/')) return path.posix.normalize(relativePath);
        return path.posix.normalize(path.posix.join(basePath, relativePath));
    }
    
    joinPath(...parts) {
        return path.posix.join(...parts);
    }
    
    _getNodeSync(fullPath) {
        const parts = fullPath.split('/').filter(p => p);
        let node = this.root;
        if (parts.length === 0) return node;
        for (const part of parts) {
            if (!node.children || !(node.children instanceof Map)) {
                throw new Error(`Invalid node structure at ${part}`);
            }
            if (!node.children.has(part)) {
                throw new Error(`ENOENT: ${fullPath}`);
            }
            node = node.children.get(part);
        }
        return node;
    }
    
    async stat(fullPath) {
        const node = this._getNodeSync(fullPath);
        return node.getStat();
    }
    
    async readdir(fullPath) {
        const node = this._getNodeSync(fullPath);
        if (!(node instanceof Directory)) throw new Error(`ENOTDIR: ${fullPath}`);
        return Array.from(node.children.values()).map(child => ({
            name: child.name,
            isDirectory: child instanceof Directory
        }));
    }
    
    async mkdir(fullPath, recursive = false) {
        if (recursive) {
            const parts = fullPath.split('/').filter(p => p);
            let currentPath = '/';
            for (const part of parts) {
                currentPath = path.posix.join(currentPath, part);
                try {
                    await this.stat(currentPath);
                } catch (err) {
                    if (err.message.includes('ENOENT')) {
                        await this._mkdirSingle(currentPath);
                    } else {
                        throw err;
                    }
                }
            }
            return;
        } else {
            await this._mkdirSingle(fullPath);
        }
    }
    
    async _mkdirSingle(fullPath) {
        const parentPath = path.posix.dirname(fullPath);
        const name = path.posix.basename(fullPath);
        const parent = this._getNodeSync(parentPath);
        if (!(parent instanceof Directory)) throw new Error(`ENOTDIR: parent not a directory`);
        if (parent.children.has(name)) throw new Error(`EEXIST: ${fullPath}`);
        const newDir = new Directory(name, 'user', 'user', 0o755);
        parent.children.set(name, newDir);
    }
    
    async writeFile(fullPath, content, mode = 'write') {
        const parentPath = path.posix.dirname(fullPath);
        const name = path.posix.basename(fullPath);
        const parent = this._getNodeSync(parentPath);
        if (!(parent instanceof Directory)) throw new Error(`ENOTDIR`);
        let file = parent.children.get(name);
        if (!file) {
            file = new File(name, 'user', 'user', 0o644, '');
            parent.children.set(name, file);
        } else if (!(file instanceof File)) {
            throw new Error(`EISDIR: ${fullPath} is a directory`);
        }
        if (mode === 'append') {
            file.content += content;
        } else {
            file.content = content;
        }
        file.mtime = new Date();
        file.size = file.content.length;
    }
    
    async readFile(fullPath) {
        const node = this._getNodeSync(fullPath);
        if (!(node instanceof File)) throw new Error(`EISDIR: ${fullPath} is a directory`);
        return node.content;
    }
    
    async remove(fullPath) {
        const parentPath = path.posix.dirname(fullPath);
        const name = path.posix.basename(fullPath);
        const parent = this._getNodeSync(parentPath);
        if (!parent.children.has(name)) throw new Error(`ENOENT: ${fullPath}`);
        parent.children.delete(name);
    }
    
    async rename(oldPath, newPath) {
        const oldParentPath = path.posix.dirname(oldPath);
        const oldName = path.posix.basename(oldPath);
        const oldParent = this._getNodeSync(oldParentPath);
        if (!oldParent.children.has(oldName)) throw new Error(`ENOENT: ${oldPath}`);
        const node = oldParent.children.get(oldName);
        oldParent.children.delete(oldName);
        
        const newParentPath = path.posix.dirname(newPath);
        const newName = path.posix.basename(newPath);
        const newParent = this._getNodeSync(newParentPath);
        if (newParent.children.has(newName)) throw new Error(`EEXIST: ${newPath}`);
        node.name = newName;
        newParent.children.set(newName, node);
    }
    
    createWriteStream(fullPath, options = {}) {
        const mode = options.flags === 'a' ? 'append' : 'write';
        const writable = new Writable({
            write: async (chunk, encoding, callback) => {
                try {
                    const content = chunk.toString();
                    await this.writeFile(fullPath, content, mode);
                    callback();
                } catch (err) {
                    callback(err);
                }
            }
        });
        return writable;
    }
    
    createReadStream(fullPath) {
        const readable = new Readable({
            read: async (size) => {
                try {
                    const content = await this.readFile(fullPath);
                    readable.push(content);
                    readable.push(null);
                } catch (err) {
                    readable.destroy(err);
                }
            }
        });
        return readable;
    }
    
    // Improved path completion for readline
    completePath(partial, basePath) {
        let dirPart, base;
        const lastSlash = partial.lastIndexOf('/');
        if (lastSlash === -1) {
            dirPart = '.';
            base = partial;
        } else {
            dirPart = partial.slice(0, lastSlash) || '/';
            base = partial.slice(lastSlash + 1);
        }
        
        let targetDir;
        if (dirPart === '.' || dirPart === '') {
            targetDir = basePath;
        } else if (dirPart.startsWith('/')) {
            targetDir = this.resolvePath(dirPart, '/');
        } else {
            targetDir = this.resolvePath(dirPart, basePath);
        }
        
        try {
            const entries = this._getNodeSync(targetDir);
            if (!(entries instanceof Directory)) return [];
            const matches = [];
            for (const name of entries.children.keys()) {
                if (name.startsWith(base)) {
                    let completion;
                    if (lastSlash === -1) {
                        completion = name;
                    } else {
                        completion = partial.slice(0, lastSlash + 1) + name;
                    }
                    // Append slash for directories
                    const node = entries.children.get(name);
                    if (node instanceof Directory) {
                        completion += '/';
                    }
                    matches.push(completion);
                }
            }
            return matches;
        } catch(e) {
            return [];
        }
    }
    
    toJSON() {
        return this.root.toJSON();
    }
    
    fromJSON(data) {
        this.root = Directory.fromJSON(data);
    }
}