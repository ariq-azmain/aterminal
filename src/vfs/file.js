export class File {
    constructor(name, owner = 'user', group = 'user', mode = 0o644, content = '') {
        this.name = name;
        this.owner = owner;
        this.group = group;
        this.mode = mode;
        this.content = content;
        this.size = content.length;
        this.ctime = new Date();
        this.mtime = new Date();
    }
    
    getStat() {
        return {
            name: this.name,
            isDirectory: false,
            size: this.size,
            owner: this.owner,
            group: this.group,
            mode: this.mode,
            permissions: this.mode.toString(8),
            ctime: this.ctime,
            mtime: this.mtime
        };
    }
    
    toJSON() {
        return {
            type: 'file',
            name: this.name,
            owner: this.owner,
            group: this.group,
            mode: this.mode,
            content: this.content,
            size: this.size,
            ctime: this.ctime.toISOString(),
            mtime: this.mtime.toISOString()
        };
    }
    
    static fromJSON(data) {
        const file = new File(data.name, data.owner, data.group, data.mode, data.content);
        file.size = data.size;
        file.ctime = new Date(data.ctime);
        file.mtime = new Date(data.mtime);
        return file;
    }
}