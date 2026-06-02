import { resolveWildcards } from '../../utils/helpers.js';

export default {
    async execute(context) {
        const { vfs, session, args } = context;
        if (args.length < 2) throw new Error('cp: missing file operand');
        const sources = args.slice(0, -1);
        const dest = args[args.length-1];
        const destStat = await vfs.stat(vfs.resolvePath(dest, session.cwd)).catch(() => null);
        const isDestDir = destStat && destStat.isDirectory;
        
        for (let src of sources) {
            const srcPaths = await resolveWildcards(src, vfs, session.cwd);
            for (const srcPath of srcPaths) {
                const srcStat = await vfs.stat(srcPath);
                let destPath;
                if (isDestDir) {
                    destPath = vfs.joinPath(dest, path.posix.basename(srcPath));
                } else {
                    destPath = dest;
                }
                if (srcStat.isDirectory) {
                    // recursive copy (simplified)
                    await vfs.copyDirectory(srcPath, destPath);
                } else {
                    const content = await vfs.readFile(srcPath);
                    await vfs.writeFile(destPath, content);
                }
            }
        }
        return '';
    }
};