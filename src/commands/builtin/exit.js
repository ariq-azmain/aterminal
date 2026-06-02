export default {
    async execute(context) {
        process.emit('SIGINT');
        return '';
    },
    help: 'exit - Exit the A-Terminal OS.'
};