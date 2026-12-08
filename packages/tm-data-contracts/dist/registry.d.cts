import { CollectionContractMeta } from './common.cjs';
export { DATA_CONTRACT_SCHEMA_VERSION } from './common.cjs';
import 'zod';

/**
 * Authoritative registry of verified shared MongoDB collections across `tm-admin` and `tm-site`.
 * Derived strictly from `tm-admin/server/models/*` and `tm-site/server/db/tm-admin-repository.ts`.
 */
declare const COLLECTION_REGISTRY: readonly CollectionContractMeta[];
declare const COLLECTION_REGISTRY_BY_NAME: Record<string, CollectionContractMeta>;
declare function getCollectionContract(collectionOrAlias: string): CollectionContractMeta | undefined;

export { COLLECTION_REGISTRY, COLLECTION_REGISTRY_BY_NAME, getCollectionContract };
