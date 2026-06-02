import chalk from 'chalk';
import boxen from 'boxen';
import cowsay from 'cowsay';
import gradient from 'gradient-string';
import ora from 'ora';
import ansiEscapes from 'ansi-escapes';

export async function animateBoot(message, duration = 1500) {
    const spinner = ora({
        text: chalk.cyan(message),
        spinner: 'dots12',
        color: 'cyan'
    }).start();
    await new Promise(resolve => setTimeout(resolve, duration));
    spinner.succeed(chalk.green('Done'));
}

export function showWelcomeMessage() {
    const msg = cowsay.say({
        text: "Welcome to A-Terminal! Type 'help' to start.",
        e: "oO",
        T: "U "
    });
    const boxed = boxen(msg, {
        padding: 1,
        borderColor: 'cyan',
        borderStyle: 'round',
        backgroundColor: 'black'
    });
    console.log(gradient.rainbow(boxed));
    console.log(chalk.dim('✨ Use Tab for autocomplete, ↑↓ for history, Ctrl+C to cancel command\n'));
}

export function showError(message) {
    const errorBox = boxen(chalk.red(message), {
        padding: { top: 0, bottom: 0, left: 1, right: 1 },
        borderColor: 'red',
        borderStyle: 'single'
    });
    console.log(errorBox);
}

export function showSuccess(message) {
    const successBox = boxen(chalk.green(message), {
        padding: { top: 0, bottom: 0, left: 1, right: 1 },
        borderColor: 'green',
        borderStyle: 'single'
    });
    console.log(successBox);
}

export class ProgressBar {
    constructor(total, label = 'Processing') {
        this.total = total;
        this.current = 0;
        this.label = label;
        this.width = 30;
    }
    
    update(value) {
        this.current = value;
        const percent = this.current / this.total;
        const filled = Math.round(this.width * percent);
        const empty = this.width - filled;
        const bar = '█'.repeat(filled) + '░'.repeat(empty);
        process.stdout.write(ansiEscapes.cursorHide);
        process.stdout.write(`\r${this.label}: [${chalk.green(bar)}] ${Math.round(percent*100)}%`);
        if (this.current >= this.total) {
            process.stdout.write(ansiEscapes.cursorShow + '\n');
        }
    }
}

export const ansiClearScreen = '\x1b[2J\x1b[H';