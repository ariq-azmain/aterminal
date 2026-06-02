import fs from 'fs-extra';
import path from 'path';
import { Directory } from '../vfs/directory.js';

export class Storage {
   constructor(dataPath) {
      this.dataPath = dataPath;
   }

   async load() {
      if (await fs.pathExists(this.dataPath)) {
         const json = await fs.readFile(this.dataPath, 'utf-8');
         const data = JSON.parse(json);
         // Reconstruct VFS tree
         if (data.vfs) {
            data.vfs = Directory.fromJSON(data.vfs);
         }
         return data;
      }
      return null;
   }

   async save(state) {
      await fs.ensureDir(path.dirname(this.dataPath));
      // Convert VFS to plain JSON for storage
      const toStore = {
         vfs: state.vfs.toJSON ? state.vfs.toJSON() : state.vfs,
         cwd: state.cwd
      };
      await fs.writeFile(this.dataPath, JSON.stringify(toStore, null, 2));
   }

   createDefaultState() {
      const root = new Directory('/', 'user', 'user', 0o755);
      // Create /home
      const home = new Directory('home', 'user', 'user', 0o755);
      root.children.set('home', home);
      // Create user home directory
      const username = process.env.USER || 'user';
      const userHome = new Directory(username, 'user', 'user', 0o755);
      home.children.set(username, userHome);
      // Create a Documents folder
      const docs = new Directory('Documents', 'user', 'user', 0o755);
      userHome.children.set('Documents', docs);

      return {
         vfs: root,
         cwd: `/home/${username}`
      };
   }
}