export class Directory {
    constructor(name, owner = 'user', group = 'user', mode = 0o755) {
        this.name = name;
        this.owner = owner;
        this.group = group;
        this.mode = mode;
        this.children = new Map(); // always a Map
        this.ctime = new Date();
        this.mtime = new Date();
    }
    
    getStat() {
        return {
            name: this.name,
            isDirectory: true,
            size: 0,
            owner: this.owner,
            group: this.group,
            mode: this.mode,
            permissions: this.mode.toString(8),
            ctime: this.ctime,
            mtime: this.mtime
        };
    }
    
    toJSON() {
        const childrenObj = {};
        for (const [name, child] of this.children) {
            childrenObj[name] = child.toJSON();
        }
        return {
            type: 'directory',
            name: this.name,
            owner: this.owner,
            group: this.group,
            mode: this.mode,
            ctime: this.ctime.toISOString(),
            mtime: this.mtime.toISOString(),
            children: childrenObj
        };
    }
    
    static fromJSON(data) {
        const dir = new Directory(data.name, data.owner, data.group, data.mode);
        dir.ctime = new Date(data.ctime);
        dir.mtime = new Date(data.mtime);
        if (data.children) {
            for (const [name, childData] of Object.entries(data.children)) {
                if (childData.type === 'directory') {
                    dir.children.set(name, Directory.fromJSON(childData));
                } else if (childData.type === 'file') {
                    dir.children.set(name, File.fromJSON(childData));
                }
            }
        }
        return dir;
    }
}

// Forward declaration to avoid circular import
import { File } from './file.js';