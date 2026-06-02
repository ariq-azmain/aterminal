import chalk from 'chalk';
import boxen from 'boxen';

export default {
   async execute(context) {
      const { commandRegistry, args } = context;
      if (args.length === 0) {
         const commands = commandRegistry.getAllCommandNames();
         const sorted = commands.sort();
         const content = sorted.map(c => chalk.green(c)).join(', ');
         const boxed = boxen(content, {
            title: '📦 Available Commands',
            titleAlignment: 'center',
            padding: 1,
            borderColor: 'cyan',
            borderStyle: 'round'
         });
         console.log(boxed);
         console.log(chalk.dim('\nType \"help <command>" for details.'));
      } else {
         const cmd = args[0];
         const handler = commandRegistry.getHandler(cmd);
         if (!handler) throw new Error(`No help for unknown command: ${cmd}`);
         if (handler.help) {
            console.log(handler.help);
         } else {
            console.log(chalk.yellow(`No detailed help for ${cmd}. Try "help" for list.`));
         }
      }
      return '';
   },
   help: "help [command] - Display available commands or help for a specific command."
};