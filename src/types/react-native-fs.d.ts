declare module 'react-native-fs' {
  export const DocumentDirectoryPath: string;
  export const MainBundlePath: string;
  export const CachesDirectoryPath: string;
  export const ExternalDirectoryPath: string;
  export const ExternalStorageDirectoryPath: string;
  export const LibraryDirectoryPath: string;
  export const PicturesDirectoryPath: string;
  export const TemporaryDirectoryPath: string;
  export const RoamingDirectoryPath: string;

  export function readFile(
    filepath: string,
    encoding?: 'utf8' | 'ascii' | 'base64',
  ): Promise<string>;

  export function readFileAssets(
    filepath: string,
    encoding?: 'utf8' | 'ascii' | 'base64',
  ): Promise<string>;

  export function writeFile(
    filepath: string,
    contents: string,
    encoding?: 'utf8' | 'ascii' | 'base64',
  ): Promise<void>;

  export function exists(filepath: string): Promise<boolean>;

  export function mkdir(filepath: string): Promise<void>;

  export function copyFile(
    filepath: string,
    destPath: string,
  ): Promise<void>;

  export function copyFileAssets(
    filepath: string,
    destPath: string,
  ): Promise<void>;

  export function unlink(filepath: string): Promise<void>;

  export function readDir(dirpath: string): Promise<ReadDirItem[]>;

  export interface ReadDirItem {
    name: string;
    path: string;
    size: number;
    isFile: () => boolean;
    isDirectory: () => boolean;
  }

  export function stat(filepath: string): Promise<StatResult>;

  export interface StatResult {
    name: string;
    path: string;
    size: number;
    mode: number;
    isFile: () => boolean;
    isDirectory: () => boolean;
  }
}
