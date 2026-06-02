import { createInterface } from 'readline';

const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
    completer: (line) => {
        const commands = ['ls', 'cd', 'mkdir', 'rm', 'echo', 'help', 'exit'];
        const hits = commands.filter(c => c.startsWith(line));
        return [hits, line];
    }
});

rl.setPrompt('test> ');
rl.prompt();

rl.on('line', (line) => {
    console.log(`You entered: ${line}`);
    rl.prompt();
});

rl.on('close', () => {
    console.log('Exiting');
    process.exit(0);
});