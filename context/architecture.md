# Architecture: A-Terminal CLI Operating System

## 1. High-Level Overview

A-Terminal is a Node.js-based CLI application that simulates a retro command-line operating system. It provides a virtual file system (VFS), multi-user support, process/job control, scripting, and persistent state. The architecture follows a modular, event-driven design with clear separation of concerns.

## 2. Technology Stack

### Core Dependencies (already in package.json)

- `commander` – command parsing and routing
- `inquirer` – interactive prompts and user input
- `chalk` + `boxen` + `figlet` + `cowsay` + `ora` – UI/UX enhancements
- `fs-extra` – persistent storage of VFS and state

### Recommended Additional Libraries

Add these to your `package.json`:

```json
"dependencies": {
  "bcrypt": "^5.1.1",          // password hashing for users
  "uuid": "^9.0.1",             // unique IDs for files and users
  "lodash": "^4.17.21",         // utility functions (deep clone, merge, etc.)
  "glob": "^10.3.10",           // wildcard pattern matching for commands like `del *.txt`
  "cross-spawn": "^7.0.3",      // for handling external processes (if any)
  "dotenv": "^16.3.1",          // configuration management
  "date-fns": "^2.30.0",        // date/time formatting and manipulation
  "eventemitter2": "^6.4.9"     // advanced event handling for file system watchers
}
```

Built-in Node.js Modules

- readline – interactive prompt, history, and keypress events
- path – cross-platform path handling (inside VFS)
- events – base event emitter for internal communication
- os – system information (memory, hostname, platform)
- crypto – random generation, hashing (fallback)

3. Core Modules & Responsibilities

3.1 CLI Layer (src/cli/)

- prompt.js – manages the interactive readline interface, command history (up/down, Ctrl+R), and tab completion.
- command-parser.js – tokenizes input string into command name, arguments, flags, input/output redirections (>, >>, <), and pipes (|). Returns an AST.
- executor.js – receives parsed command and executes it by looking up the command handler from the registry. Handles piping between commands via streams.

3.2 Command Registry (src/commands/)

- index.js – exports a map of command names to handler functions. Built-in commands are located in builtin/ and dynamically loaded.
- builtin/ – one file per command (e.g., ls.js, cd.js, mkdir.js). Each exports an async function execute(args, context). Context includes current VFS instance, user session, job controller, etc.

3.3 Virtual File System (src/vfs/)

- file-system.js – main class VirtualFileSystem. Manages a tree of Directory and File nodes. Provides methods: readdir, mkdir, writeFile, readFile, unlink, rename, stat, chmod, resolvePath (absolute from current working directory).
- directory.js & file.js – entity classes storing metadata (name, id, owner, permissions, creation/modification time, content as string/Buffer).
- permissions.js – utility to check rwx permissions against a user.

3.4 User & Session Management (src/user/)

- user-manager.js – handles user creation, deletion, authentication (bcrypt). Stores users in a JSON object serialized to disk.
- user.js – user class with username, hashed password, home directory path, groups.
- session.js – maintains current user, current working directory, environment variables, and command history for that session.

3.5 Process & Job Control (src/process/)

- job-control.js – manages background jobs (jobs list, assign job IDs). Allows fg, bg, kill. Uses Node.js child_process only if external commands are allowed; otherwise simulates backgrounding by using setImmediate or promises.
- process.js – represents a running command (or pipeline) with status (running, stopped, terminated).

3.6 Scripting Engine (src/scripting/)

- batch-interpreter.js – reads a batch file (.bat) line by line. Expands variables (%VAR%), handles IF, GOTO, CALL, REM.
- expression-evaluator.js – evaluates conditionals (exists, errorlevel, string compare).

3.7 Persistence Layer (src/persistence/)

- storage.js – saves and restores entire system state: VFS tree, user database, global settings, and command history. Uses fs-extra to write a state.json file.
- serializer.js – converts VFS nodes to plain JSON and back, preserving circular references (using a custom replacer/reviver).

3.8 Utilities (src/utils/)

- helpers.js – common functions: resolveWildcards, formatSize, sortFiles, deepCopy.
- logger.js – logs errors and debug information to a file (optional).
- ansi.js – constants and helpers for ANSI escape codes (cursor movement, colors, clear screen).

4. Data Flow

```text
User input (keyboard)
  -> readline (prompt.js)
  -> raw string
  -> command-parser.js
       -> AST (tokens, redirections, pipes)
  -> executor.js
       -> locate command handler from registry
       -> (if pipes) create PassThrough streams and chain handlers
       -> execute handler with context (VFS, session, jobs)
       -> output collected (string or stream)
  -> apply output redirection (to file if > or >>)
  -> otherwise write to stdout (with ANSI styling)
  -> return to prompt
```

5. File & Folder Structure

```text
aterminal/
├── index.js                 # entry point; sets up readline, loads state, starts prompt
├── package.json
├── config/
│   └── default.json         # default settings (prompt format, colors, auto-save interval)
├── src/
│   ├── cli/
│   │   ├── prompt.js
│   │   ├── command-parser.js
│   │   └── executor.js
│   ├── commands/
│   │   ├── index.js
│   │   └── builtin/
│   │       ├── ls.js
│   │       ├── cd.js
│   │       ├── mkdir.js
│   │       ├── rm.js
│   │       ├── cp.js
│   │       ├── mv.js
│   │       ├── cat.js
│   │       ├── echo.js
│   │       ├── clear.js
│   │       ├── help.js
│   │       ├── date.js
│   │       ├── time.js
│   │       ├── ver.js
│   │       ├── whoami.js
│   │       ├── pwd.js
│   │       ├── history.js
│   │       ├── jobs.js
│   │       ├── fg.js
│   │       ├── bg.js
│   │       ├── kill.js
│   │       └── ... (all other commands)
│   ├── vfs/
│   │   ├── file-system.js
│   │   ├── directory.js
│   │   ├── file.js
│   │   └── permissions.js
│   ├── user/
│   │   ├── user-manager.js
│   │   ├── user.js
│   │   └── session.js
│   ├── process/
│   │   ├── job-control.js
│   │   └── process.js
│   ├── scripting/
│   │   ├── batch-interpreter.js
│   │   └── expression-evaluator.js
│   ├── persistence/
│   │   ├── storage.js
│   │   └── serializer.js
│   └── utils/
│       ├── helpers.js
│       ├── logger.js
│       └── ansi.js
├── data/
│   ├── state.json           # persisted VFS + users + global history
│   └── config.json          # user-specific overrides
└── README.md
```

6. Initialization Flow (index.js)

1. Load configuration (config/default.json + data/config.json).
1. Initialize VirtualFileSystem from saved state.json or create a fresh root directory.
1. Initialize UserManager and load users.
1. Create a Session for the initial user (if any, else show login prompt).
1. Instantiate JobControl and CommandRegistry.
1. Setup readline interface with custom completer (tabs for commands and paths).
1. Enter main loop – display prompt, wait for line, parse, execute, handle errors.
1. On SIGINT (Ctrl+C): cancel current command or exit if no foreground job.
1. On exit: auto‑save state via Storage.save().

1. Concurrency & Async Handling

- All commands are async – the VFS operations return Promises (simulating async I/O).
- Pipes between commands use Readable and Writable streams from stream module.
- Background jobs are simulated using setImmediate and a promise queue; they do not run in parallel (Node.js is single-threaded) but can be paused/resumed with flags.

8. Security Considerations

- The VFS never touches the real file system – all paths are virtual.
- User passwords are hashed with bcrypt.
- Permissions are enforced on every VFS operation (check canRead, canWrite, canExecute).
- Batch scripts run with the current user's privileges.
- No eval() is used for expressions; a custom tokenizer evaluates conditionals.

9. Extensibility

- New commands can be added by dropping a .js file into src/commands/builtin/ and exporting a handler. The registry auto‑discovers them.
- Custom prompt themes can be defined via config.json.
- VFS can be extended to support mounting virtual drives.

---

This architecture provides a solid foundation for building a fully interactive CLI operating system with all retro features you listed. Start by implementing the VFS and the core command parser, then incrementally add commands and higher‑level features.
