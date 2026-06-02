export class CommandParser {
    parse(input) {
        // Very basic tokenizer: split by spaces but respect quotes
        const args = [];
        let current = '';
        let inQuote = false;
        let quoteChar = '';
        for (let i = 0; i < input.length; i++) {
            const ch = input[i];
            if ((ch === '"' || ch === "'") && !inQuote) {
                inQuote = true;
                quoteChar = ch;
            } else if (ch === quoteChar && inQuote) {
                inQuote = false;
                quoteChar = '';
            } else if (ch === ' ' && !inQuote) {
                if (current) {
                    args.push(current);
                    current = '';
                }
            } else {
                current += ch;
            }
        }
        if (current) args.push(current);
        
        if (args.length === 0) return { error: 'Empty command' };
        
        const command = args[0];
        const rest = args.slice(1);
        
        // Detect redirections and pipes (simplified)
        let stdoutRedirect = null;
        let stdinRedirect = null;
        let append = false;
        const pipeline = [];
        let finalArgs = [...rest];
        
        for (let i = 0; i < finalArgs.length; i++) {
            if (finalArgs[i] === '>' && i+1 < finalArgs.length) {
                stdoutRedirect = finalArgs[i+1];
                append = false;
                finalArgs.splice(i, 2);
                i--;
            } else if (finalArgs[i] === '>>' && i+1 < finalArgs.length) {
                stdoutRedirect = finalArgs[i+1];
                append = true;
                finalArgs.splice(i, 2);
                i--;
            } else if (finalArgs[i] === '<' && i+1 < finalArgs.length) {
                stdinRedirect = finalArgs[i+1];
                finalArgs.splice(i, 2);
                i--;
            } else if (finalArgs[i] === '|') {
                // Not fully implemented for multiple pipes, but we'll treat as pipeline
                const leftArgs = finalArgs.slice(0, i);
                const rightArgs = finalArgs.slice(i+1);
                return {
                    command: command,
                    args: leftArgs,
                    pipeTo: { command: rightArgs[0], args: rightArgs.slice(1) },
                    stdoutRedirect,
                    stdinRedirect,
                    append
                };
            }
        }
        
        return {
            command: command,
            args: finalArgs,
            stdoutRedirect,
            stdinRedirect,
            append,
            pipeTo: null
        };
    }
}