import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export async function loadPlugins(dir) {
  const files = (await readdir(dir)).filter((f) => f.endsWith('.js')).sort();
  const plugins = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(dir, file)).href);
    if (mod.default && (typeof mod.default.onMessage === 'function' || (mod.default.execute && Array.isArray(mod.default.commands)))) {
      plugins.push(mod.default);
    }
  }
  return plugins;
}
export async function runPlugins(plugins, command, ctx) {
  for (const plugin of plugins) {
    if (Array.isArray(plugin.commands) && plugin.commands.includes(command)) {
      await plugin.execute(ctx);
      return true;
    }
  }
  return false;
}
