# A-Terminal: Features & Requirements

## Core Command-Line Interface (CLI) Functionality
- **Interactive Prompt Loop**: A continuously running interface that reads user input, parses commands, and displays output. It will support command chaining and basic control sequences (e.g., Ctrl+C to cancel).
- **Command Parsing & Tokenization**: A sophisticated engine to parse complex command strings with support for:
  - Commands and their sub-commands.
  - Multiple arguments and flags (e.g., `ls -la /home`).
  - Input/Output redirection (e.g., `dir > output.txt`).
  - Basic piping between commands (e.g., `type file.txt | find "hello"`).
- **Customizable Prompt**: The prompt string will be configurable to display information like the current user, current directory, date, or a retro-styled symbol (e.g., `A:\>` or `$ `).
- **Tab Completion & Autocomplete**: The terminal will intelligently autocomplete:
  - Command names.
  - File and directory names from the virtual file system.
  - Values of environment variables.
- **Command History**: A history of executed commands will be stored persistently. Users can navigate through the history using the `Up` and `Down` arrow keys and search through it using `Ctrl+R`.
- **ANSI Escape Sequence Support**: The CLI will properly interpret ANSI escape sequences, enabling colored text, cursor movement, clearing lines, and retro-styled text effects.

## Virtual File System (VFS) Manager
- **Full Hierarchical File System**: A complete in-memory, tree-based file system supporting directories and files. It will have a root directory (`/` or `A:\`) that acts as the starting point.
- **Persistent Storage**: The file system's state can be saved to disk (e.g., as a `.json` file) and reloaded, making the virtual drive persistent across application sessions.
- **Core File Operations**: All standard file and directory management commands will be implemented:
  - **`dir` / `ls`**: List directory contents, with flags to show hidden files, sort by date, or display in a wide format.
  - **`cd`**: Change the current working directory.
  - **`mkdir` / `md`**: Create a new directory.
  - **`rmdir` / `rd`**: Remove an empty directory.
  - **`type` / `cat`**: Display the contents of a text file on the screen.
  - **`copy` / `cp`**: Copy files or directories from one location to another.
  - **`move` / `mv`**: Move or rename a file or directory.
  - **`del` / `erase` / `rm`**: Delete files (and optionally directories with `-r`).
  - **`ren` / `rename`**: Rename a single file or directory.
- **File Attributes**: Files will have attributes such as 'read-only', 'hidden', and 'system', which can be viewed and modified with an `attrib` command.
- **Drive Letters (Optional)**: For a more authentic feel, the VFS could support simulated drive letters, mapping different storage files to different letters (e.g., `C:` for a main drive).

## Classic Command Emulation
- **DOS Commands Emulation**: Implementation of iconic DOS commands with their common switches.
  - **`cls` / `clear`**: Clears the terminal screen.
  - **`echo`**: Displays messages or turns command echoing on/off.
  - **`date`**: Display or set the system date.
  - **`time`**: Display or set the system time.
  - **`ver`**: Display the version of A-Terminal.
- **Unix/Linux Command Emulation**: Implementation of common shell commands, especially those useful in scripts.
  - **`man` / `help`**: Display manual pages for a command.
  - **`whoami`**: Display the current user.
  - **`pwd`**: Print the current working directory.
  - **`grep` / `findstr`**: Search for a specific string in a file or input stream.
  - **`wc`**: Count lines, words, and characters in a file.
  - **`sort`**: Sort lines of a text file or input.

## Process & Job Control
- **`jobs`**: Display a list of background jobs.
- **`fg`**: Bring a background job to the foreground.
- **`bg`**: Resume a suspended job in the background.
- **`kill`**: Terminate a background job or a process by its ID.

## User & Permissions System
- **Multi-User Support**: The OS will have a basic user system with features for creating multiple users, switching between them, and managing passwords.
- **User-Specific Directories**: Each user will have their own home directory (e.g., `/home/username`), where their personal files and configuration are stored.
- **Permission System**: A simple Unix-like permission system for the VFS (e.g., `rwxr-x---`) to control access to files and directories between users.
- **Logout / Exit**: A command to exit the current user session and return to a login prompt.

## Disk & System Utilities
- **`mem` / `free`**: Display memory usage statistics of the Node.js process.
- **`sysinfo`**: Display system information, such as hostname, platform, Node.js version, and uptime.
- **`format`**: "Format" a virtual drive, which means clearing and re-initializing a persistent storage file.
- **`chkdsk`**: Check the virtual file system for consistency and report on its status.

## Scripting & Batch Processing
- **Batch File Interpreter**: The ability to run text files with the `.bat` or `.sh` extension as scripts. The interpreter will execute the commands in the file line by line.
- **Conditional Execution**: Support for conditional logic in scripts using `IF` and `GOTO` statements, and the ability to check `ERRORLEVEL`.
- **Variables**: Environment variables that can be set (e.g., `set NAME=value`) and used in commands or scripts (e.g., `echo %NAME%`).
- **Comments**: A syntax within scripts to denote comments (e.g., `REM` in DOS).

## Network Commands (Simulated or Real)
- **`ping`**: A simulated command that sends a request and displays a response, mimicking a network ping.
- **`hostname`**: Display the current computer's hostname (from Node.js's `os` module).

## Advanced User Interface (UI) & Experience
- **Retro Boot Screen**: On application launch, a simulated boot sequence using `figlet` for an ASCII art logo and `ora` for loading spinners.
- **Modern Aesthetics**: Leverage `chalk` for colorful and informative output, `boxen` to draw boxes around important messages, and `cowsay` for playful command outputs.
- **Interactive Prompts**: For certain commands, `inquirer` will be used to ask the user for confirmation or to select from a list of options.

## Persistence & Configuration
- **Save/Load Session State**: The ability to save the entire system state (VFS, users, environment variables) to a file and load it later.
- **Configuration File**: A configuration file (e.g., `aterm.config.json`) that allows users to set default settings like the startup user, prompt style, and color theme.

## Security & Sandboxing
- **Virtual Environment**: All operations are confined to the virtual file system. The application will strictly prevent access to the actual host machine's file system, ensuring a safe, sandboxed environment.

## Command Discovery & Help
- **`help`**: A command that lists all available commands with brief descriptions.
- **`help <command>`**: Provides detailed help, syntax, and examples for a specific command.

## Command History & Navigation
- **Up/Down Arrows**: Navigate through the command history buffer.
- **`history`**: Display a list of all previously executed commands in the
current session.