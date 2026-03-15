import * as fs from 'fs';
import * as path from 'path';

export interface ProjectInfo {
  name: string;
  version?: string;
}

export function readProjectInfo(projectRoot: string): ProjectInfo {
  const pubspecPath = path.join(projectRoot, 'pubspec.yaml');
  try {
    const pubspec = fs.readFileSync(pubspecPath, 'utf8');
    const nameMatch = pubspec.match(/^name:\s*(.+)$/m);
    const versionMatch = pubspec.match(/^version:\s*(.+)$/m);

    return {
      name: nameMatch ? nameMatch[1].trim() : 'flutterlink_project',
      version: versionMatch ? versionMatch[1].trim() : '1.0.0'
    };
  } catch (err) {
    console.warn('[ProjectInfo] Could not read pubspec.yaml, using defaults.');
    return { name: 'flutterlink_project', version: '1.0.0' };
  }
}
