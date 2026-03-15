import { execSync } from 'child_process';
import { Logger } from '../../utils/logger';

export function checkFlutterSdk(): { version: string; channel: string } | null {
  try {
    const output = execSync('flutter --version', { encoding: 'utf8', stdio: 'pipe' });
    
    // Example output:
    // Flutter 3.19.0 • channel stable • https://github.com/flutter/flutter.git
    // Framework • revision ... 
    
    const versionMatch = output.match(/Flutter\s+([\d\.]+)/);
    const channelMatch = output.match(/channel\s+([a-zA-Z]+)/);

    if (versionMatch) {
      return {
        version: versionMatch[1],
        channel: channelMatch ? channelMatch[1] : 'unknown'
      };
    }
    return null;
  } catch (err) {
    return null;
  }
}
