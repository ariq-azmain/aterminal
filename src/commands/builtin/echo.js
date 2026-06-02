export default {
    async execute(context) {
        const { args, stdout } = context;
        const text = args.join(' ');
        stdout.write(text + '\n');
        return text;
    },
    help: 'echo [STRING...] - Display a line of text.'
};