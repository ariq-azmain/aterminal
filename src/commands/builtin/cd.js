export default {
    async execute(context) {
        const { vfs, session, args } = context;
        let target = args[0] || '/';
        const newPath = vfs.resolvePath(target, session.cwd);
        const stat = await vfs.stat(newPath);
        if (!stat.isDirectory) {
            throw new Error(`cd: ${target}: Not a directory`);
        }
        session.cwd = newPath;
        return '';
    }
};