import { accessSync, constants } from 'node:fs';
import { delimiter, join } from 'node:path';

export function browserOptions() {
  if (process.env.CHROMIUM_EXECUTABLE) return { executablePath: process.env.CHROMIUM_EXECUTABLE };
  for (const directory of (process.env.PATH ?? '').split(delimiter)) {
    const path = join(directory, 'chromium');
    try {
      accessSync(path, constants.X_OK);
      return { executablePath: path };
    } catch {
      // Use Playwright's downloaded Chromium if no system Chromium is available.
    }
  }
  return {};
}
