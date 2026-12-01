import { c as StorageAdapter } from './types-79UJgRB4.cjs';

interface LocalFsStorageOptions {
    id?: string;
    rootDir: string;
    prefix?: string;
}
/**
 * Server-only local filesystem adapter. Strictly confines all reads/writes
 * inside `rootDir` and rejects path traversal.
 */
declare function createLocalFsStorageAdapter(options: LocalFsStorageOptions): StorageAdapter;

export { type LocalFsStorageOptions, createLocalFsStorageAdapter };
