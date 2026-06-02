import { PassThrough } from 'stream';

export class Executor {
    constructor(commandRegistry, vfs, session, jobControl) {
        this.commandRegistry = commandRegistry;
        this.vfs = vfs;
        this.session = session;
        this.jobControl = jobControl;
    }
    
    async execute(parsed, inputStream = null, background = false) {
        const handler = this.commandRegistry.getHandler(parsed.command);
        if (!handler) throw new Error(`Unknown command: ${parsed.command}`);
        
        let stdoutStream = new PassThrough();
        let output = '';
        stdoutStream.on('data', chunk => { output += chunk.toString(); });
        
        if (parsed.stdoutRedirect) {
            const filePath = this.vfs.resolvePath(parsed.stdoutRedirect, this.session.cwd);
            const flags = parsed.append ? 'a' : 'w';
            const writeStream = this.vfs.createWriteStream(filePath, { flags });
            stdoutStream.pipe(writeStream);
        } else {
            stdoutStream.pipe(process.stdout);
        }
        
        let stdinStream = inputStream || process.stdin;
        if (parsed.stdinRedirect) {
            const filePath = this.vfs.resolvePath(parsed.stdinRedirect, this.session.cwd);
            stdinStream = this.vfs.createReadStream(filePath);
        }
        
        const context = {
            vfs: this.vfs,
            session: this.session,
            jobControl: this.jobControl,
            args: parsed.args,
            stdin: stdinStream,
            stdout: stdoutStream,
            stderr: new PassThrough(),
            background
        };
        
        await handler.execute(context);
        stdoutStream.end();
        
        if (parsed.pipeTo) {
            const nextParsed = { ...parsed.pipeTo, pipeTo: null };
            return await this.execute(nextParsed, stdoutStream, background);
        }
        
        await new Promise(resolve => stdoutStream.on('end', resolve));
        return output;
    }
}