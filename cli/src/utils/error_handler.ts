import { Logger } from './logger';

export function handleError(message: string, err?: any): never {
  Logger.error(message, err);
  process.exit(1);
}

export function assertProjectRoot(hasPubspec: boolean, hasMainDart: boolean) {
  if (!hasPubspec || !hasMainDart) {
    handleError(
      'Not a valid Flutter project. Ensure pubspec.yaml and lib/main.dart exist in the current directory.'
    );
  }
}
