export default {
    async execute(context) {
        const { vfs, session, args } = context;
        let recursive = false;
        let targets = [];
        for (const arg of args) {
            if (arg === '-r' || arg === '-R') recursive = true;
            else targets.push(arg);
        }
        if (targets.length === 0) throw new Error('rm: missing operand');
        for (const target of targets) {
            const absPath = vfs.resolvePath(target, session.cwd);
            const stat = await vfs.stat(absPath);
            if (stat.isDirectory && !recursive) {
                throw new Error(`rm: cannot remove '${target}': Is a directory (use -r)`);
            }
            await vfs.remove(absPath);
        }
        return '';
    }
};