import chalk from 'chalk';

export default {
    async execute(context) {
        const { vfs, session } = context;
        const results = [];
        let passed = 0, failed = 0;
        
        const test = (name, fn) => {
            try {
                fn();
                results.push(chalk.green(`✓ ${name}`));
                passed++;
            } catch (err) {
                results.push(chalk.red(`✗ ${name}: ${err.message}`));
                failed++;
            }
        };
        
        const asyncTest = async (name, fn) => {
            try {
                await fn();
                results.push(chalk.green(`✓ ${name}`));
                passed++;
            } catch (err) {
                results.push(chalk.red(`✗ ${name}: ${err.message}`));
                failed++;
            }
        };
        
        await asyncTest('mkdir /testdir', async () => {
            await vfs.mkdir('/testdir');
            const stat = await vfs.stat('/testdir');
            if (!stat.isDirectory) throw new Error('Not a directory');
        });
        
        await asyncTest('readdir /', async () => {
            const entries = await vfs.readdir('/');
            if (!entries.find(e => e.name === 'testdir')) throw new Error('testdir not found');
        });
        
        await asyncTest('write file /testdir/hello.txt', async () => {
            await vfs.writeFile('/testdir/hello.txt', 'Hello World');
            const content = await vfs.readFile('/testdir/hello.txt');
            if (content !== 'Hello World') throw new Error('Content mismatch');
        });
        
        await asyncTest('read file', async () => {
            const content = await vfs.readFile('/testdir/hello.txt');
            if (content !== 'Hello World') throw new Error('Read failed');
        });
        
        await asyncTest('stat file', async () => {
            const stat = await vfs.stat('/testdir/hello.txt');
            if (stat.isDirectory) throw new Error('Should be file');
            if (stat.size !== 11) throw new Error('Wrong size');
        });
        
        await asyncTest('remove file', async () => {
            await vfs.remove('/testdir/hello.txt');
            let err = false;
            try {
                await vfs.stat('/testdir/hello.txt');
            } catch(e) { err = true; }
            if (!err) throw new Error('File still exists');
        });
        
        await asyncTest('remove directory (empty)', async () => {
            await vfs.remove('/testdir');
            let err = false;
            try {
                await vfs.stat('/testdir');
            } catch(e) { err = true; }
            if (!err) throw new Error('Directory still exists');
        });
        
        test('resolvePath absolute', () => {
            const resolved = vfs.resolvePath('/home/user', '/');
            if (resolved !== '/home/user') throw new Error('Failed');
        });
        
        test('resolvePath relative', () => {
            const resolved = vfs.resolvePath('docs', '/home/user');
            if (resolved !== '/home/user/docs') throw new Error('Failed');
        });
        
        test('completePath', () => {
            const completions = vfs.completePath('/h', '/');
            if (!completions.some(c => c.includes('home'))) throw new Error('Completion failed');
        });
        
        await asyncTest('mkdir -p style', async () => {
            await vfs.mkdir('/a/b/c', true);
            const stat = await vfs.stat('/a/b/c');
            if (!stat.isDirectory) throw new Error('Nested mkdir with -p failed');
        });
        
        await asyncTest('rename file', async () => {
            await vfs.writeFile('/a/b/c/test.txt', 'data');
            await vfs.rename('/a/b/c/test.txt', '/a/b/c/renamed.txt');
            const stat = await vfs.stat('/a/b/c/renamed.txt');
            if (!stat) throw new Error('Rename failed');
        });
        
        await asyncTest('cleanup test directories', async () => {
            await vfs.remove('/a');
        });
        
        console.log(chalk.cyan.bold('\n=== VFS Test Results ===\n'));
        results.forEach(r => console.log(r));
        console.log(chalk.bold(`\nTotal: ${passed+failed} tests, ${chalk.green(passed)} passed, ${chalk.red(failed)} failed`));
        
        if (failed === 0) {
            console.log(chalk.green.bold('\n✅ All VFS operations working correctly!'));
        } else {
            console.log(chalk.red.bold('\n❌ Some tests failed. Check VFS implementation.'));
        }
        return '';
    },
    help: 'test - Run a comprehensive test suite to verify VFS and commands are working.'
};