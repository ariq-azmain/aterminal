export default {
    async execute(context) {
        const { vfs, session, args } = context;
        if (args.length === 0) throw new Error('mkdir: missing operand');
        let recursive = false;
        let targets = [];
        for (const arg of args) {
            if (arg === '-p' || arg === '--parents') recursive = true;
            else targets.push(arg);
        }
        for (const dir of targets) {
            const absPath = vfs.resolvePath(dir, session.cwd);
            await vfs.mkdir(absPath, recursive);
        }
        return '';
    },
    help: 'mkdir [-p] DIRECTORY... - Create directories. Use -p to create parent directories.'
};