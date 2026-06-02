#!/usr/bin/env node

import { createInterface } from 'readline';
import chalk from 'chalk';
import figlet from 'figlet';
import gradient from 'gradient-string';
import ora from 'ora';
import { VirtualFileSystem } from './src/vfs/file-system.js';
import { Session } from './src/user/session.js';
import { CommandRegistry } from './src/commands/index.js';
import { CommandParser } from './src/cli/command-parser.js';
import { Executor } from './src/cli/executor.js';
import { JobControl } from './src/process/job-control.js';
import { Storage } from './src/persistence/storage.js';
import { loadConfig, ensureDefaultDirectories } from './src/utils/helpers.js';
import { ansiClearScreen, showWelcomeMessage, ProgressBar } from './src/utils/ui.js';

async function boot() {
    console.log(ansiClearScreen);
    
    const bootText = figlet.textSync('A-Terminal', { font: 'Standard' });
    const gradientBoot = gradient.pastel.multiline(bootText);
    console.log(gradientBoot);
    
    const progress = new ProgressBar(4, 'Starting system');
    progress.update(1);
    await new Promise(r => setTimeout(r, 500));
    
    const config = loadConfig();
    progress.update(2);
    await new Promise(r => setTimeout(r, 500));
    
    const storage = new Storage(config.dataPath);
    let state = await storage.load();
    if (!state) {
        state = storage.createDefaultState();
        await storage.save(state);
    }
    progress.update(3);
    await new Promise(r => setTimeout(r, 500));
    
    const vfs = new VirtualFileSystem(state.vfs);
    await ensureDefaultDirectories(vfs);
    progress.update(4);
    await new Promise(r => setTimeout(r, 500));
    
    let session = new Session(vfs, state.cwd || '/');
    const jobControl = new JobControl();
    const commandRegistry = new CommandRegistry(vfs, session, jobControl, config);
    const executor = new Executor(commandRegistry, vfs, session, jobControl);
    const parser = new CommandParser();
    
    const readySpinner = ora({
        text: chalk.cyan('Virtual file system ready'),
        spinner: 'dots12',
        color: 'cyan'
    }).start();
    await new Promise(r => setTimeout(r, 800));
    readySpinner.succeed(chalk.green('System ready'));
    
    showWelcomeMessage();
    
    const rl = createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: session.getPrompt(),
        tabSize: 4,
        historySize: 1000,
        removeHistoryDuplicates: true
    });
    
    // Clean tab completion using readline's built-in completer
    const completer = (line) => {
        const parts = line.split(/\s+/);
        // Command completion
        if (parts.length === 1) {
            const word = parts[0];
            const commands = commandRegistry.getAllCommandNames();
            const hits = commands.filter(cmd => cmd.startsWith(word));
            return [hits, word];
        } 
        // Path completion
        else {
            const lastArg = parts[parts.length - 1];
            const completions = vfs.completePath(lastArg, session.cwd);
            return [completions, lastArg];
        }
    };
    
    rl.completer = completer;
    rl.setPrompt(session.getPrompt());
    
    rl.on('line', async (input) => {
        if (!input.trim()) {
            rl.prompt();
            return;
        }
        session.addToHistory(input);
        const parsed = parser.parse(input);
        if (parsed.error) {
            console.log(chalk.red(`Parse error: ${parsed.error}`));
            rl.prompt();
            return;
        }
        
        let spinner = null;
        const longCommands = ['cp', 'mv', 'grep', 'find'];
        if (longCommands.includes(parsed.command)) {
            spinner = ora({ text: `Running ${parsed.command}...`, spinner: 'dots', color: 'yellow' }).start();
        }
        
        try {
            const output = await executor.execute(parsed);
            if (spinner) spinner.stop();
            if (output && output.trim()) console.log(output);
        } catch (err) {
            if (spinner) spinner.stop();
            console.log(chalk.red(`Error: ${err.message}`));
        }
        rl.setPrompt(session.getPrompt());
        rl.prompt();
    });
    
    rl.on('SIGINT', () => {
        console.log(chalk.yellow('\nType "exit" to quit.'));
        rl.prompt();
    });
    
    rl.on('close', async () => {
        const saveSpinner = ora('Saving system state...').start();
        state.vfs = vfs.toJSON();
        state.cwd = session.cwd;
        await storage.save(state);
        saveSpinner.succeed(chalk.green('System state saved. Goodbye!'));
        process.exit(0);
    });
    
    rl.prompt();
}

boot().catch(err => {
    console.error(chalk.red('Fatal error:'), err);
    process.exit(1);
});