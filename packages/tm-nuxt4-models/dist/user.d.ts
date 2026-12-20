import mongoose__default, { Document, Connection, Model } from 'mongoose';

interface PasswordHasher {
    hash(plain: string): Promise<string>;
    compare(plain: string, hashed: string): Promise<boolean>;
}
interface CreateUserModelOptions {
    /**
     * Include CMS 2FA fields (totpSecret, totpEnabled, recoveryCodes).
     * Defaults to true so documents remain schema-compatible across CMS & website.
     */
    includeTotp?: boolean;
    /**
     * Optional password hasher (e.g. wrapping `bcrypt` in nuxt4-cms).
     * Omitting this keeps `@tuanmjnh/tm-nuxt4-models` completely free of native addons
     * for read-only / storefront apps like `nuxt4-website`.
     */
    passwordHasher?: PasswordHasher;
}
interface IUserDocument extends Document {
    email: string;
    username: string;
    password: string;
    salt?: string;
    type: 'root' | 'admin' | 'staff' | 'member' | 'customer' | 'supplier';
    isRoot?: boolean;
    roleId?: mongoose__default.Types.ObjectId | string | null;
    warehouseId?: mongoose__default.Types.ObjectId | string | null;
    supplierId?: mongoose__default.Types.ObjectId | string | null;
    customerId?: mongoose__default.Types.ObjectId | string | null;
    profile?: Record<string, unknown>;
    pushSubscriptions?: unknown[];
    settings?: Record<string, unknown>;
    lastLoginAt?: number;
    lastLoginIp?: string;
    lastChangePassAt?: number;
    totpSecret?: string | null;
    totpEnabled?: boolean;
    recoveryCodes?: string[];
    isActive: boolean;
    isDeleted: boolean;
    history: unknown[];
    createdAt?: number;
    updatedAt?: number;
    comparePassword?(candidatePassword: string): Promise<boolean>;
}
declare function createUserSchema(options?: CreateUserModelOptions): mongoose__default.Schema<IUserDocument, mongoose__default.Model<IUserDocument, any, any, any, any, any, IUserDocument & Required<{
    _id: mongoose__default.Types.ObjectId;
}> & {
    __v: number;
}>, {}, {}, {}, {}, mongoose__default.DefaultSchemaOptions, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
    id: string;
}, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
    _id: mongoose__default.Types.ObjectId;
}> & {
    __v: number;
}, "id"> & mongoose__default.HydratedDocumentOverrides<{
    id: string;
}>, {
    email?: mongoose__default.SchemaDefinitionProperty<string, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    username?: mongoose__default.SchemaDefinitionProperty<string, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    password?: mongoose__default.SchemaDefinitionProperty<string, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    salt?: mongoose__default.SchemaDefinitionProperty<string | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    type?: mongoose__default.SchemaDefinitionProperty<"root" | "admin" | "staff" | "member" | "customer" | "supplier", IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isRoot?: mongoose__default.SchemaDefinitionProperty<boolean | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    roleId?: mongoose__default.SchemaDefinitionProperty<string | mongoose__default.Types.ObjectId | null | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    warehouseId?: mongoose__default.SchemaDefinitionProperty<string | mongoose__default.Types.ObjectId | null | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    supplierId?: mongoose__default.SchemaDefinitionProperty<string | mongoose__default.Types.ObjectId | null | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    customerId?: mongoose__default.SchemaDefinitionProperty<string | mongoose__default.Types.ObjectId | null | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    profile?: mongoose__default.SchemaDefinitionProperty<Record<string, unknown> | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    _id?: mongoose__default.SchemaDefinitionProperty<mongoose__default.Types.ObjectId, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: mongoose__default.SchemaDefinitionProperty<boolean, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    pushSubscriptions?: mongoose__default.SchemaDefinitionProperty<unknown[] | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdAt?: mongoose__default.SchemaDefinitionProperty<number | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    settings?: mongoose__default.SchemaDefinitionProperty<Record<string, unknown> | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastLoginAt?: mongoose__default.SchemaDefinitionProperty<number | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastLoginIp?: mongoose__default.SchemaDefinitionProperty<string | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastChangePassAt?: mongoose__default.SchemaDefinitionProperty<number | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isDeleted?: mongoose__default.SchemaDefinitionProperty<boolean, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    history?: mongoose__default.SchemaDefinitionProperty<unknown[], IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    totpSecret?: mongoose__default.SchemaDefinitionProperty<string | null | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    totpEnabled?: mongoose__default.SchemaDefinitionProperty<boolean | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    recoveryCodes?: mongoose__default.SchemaDefinitionProperty<string[] | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    updatedAt?: mongoose__default.SchemaDefinitionProperty<number | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    comparePassword?: mongoose__default.SchemaDefinitionProperty<((candidatePassword: string) => Promise<boolean>) | undefined, IUserDocument, mongoose__default.Document<unknown, {}, IUserDocument, {
        id: string;
    }, mongoose__default.DefaultSchemaOptions> & Omit<IUserDocument & Required<{
        _id: mongoose__default.Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & mongoose__default.HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, IUserDocument>;
declare function createUserModel(options?: CreateUserModelOptions, connection?: Connection): Model<IUserDocument>;

export { type CreateUserModelOptions, type IUserDocument, type PasswordHasher, createUserModel, createUserSchema };
