import { c as ConnectorAuthKind, d as ConnectorAuthorizeInput, a as ConnectorDriver, b as ConnectorTokens, e as ConnectorWebhookInput, C as ConnectorDriverOptions, f as ConnectorFetch } from './types-sFIdHqlZ.cjs';

declare const GOOGLE_ALLOWED_HOSTS: readonly ["accounts.google.com", "oauth2.googleapis.com", "www.googleapis.com", "gmail.googleapis.com", "people.googleapis.com", "youtube.googleapis.com", "openidconnect.googleapis.com"];
declare const GOOGLE_AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
declare const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
declare const GOOGLE_REVOKE_URL = "https://oauth2.googleapis.com/revoke";
declare const GOOGLE_AUTH_KINDS: readonly ConnectorAuthKind[];
declare const GOOGLE_SCOPES: {
    readonly openid: "openid";
    readonly email: "email";
    readonly profile: "profile";
    readonly userinfoProfile: "https://www.googleapis.com/auth/userinfo.profile";
    readonly userinfoEmail: "https://www.googleapis.com/auth/userinfo.email";
    readonly gmailReadonly: "https://www.googleapis.com/auth/gmail.readonly";
    readonly gmailModify: "https://www.googleapis.com/auth/gmail.modify";
    readonly gmailSend: "https://www.googleapis.com/auth/gmail.send";
    readonly gmailMetadata: "https://www.googleapis.com/auth/gmail.metadata";
    readonly driveFile: "https://www.googleapis.com/auth/drive.file";
    readonly driveMetadataReadonly: "https://www.googleapis.com/auth/drive.metadata.readonly";
    readonly driveReadonly: "https://www.googleapis.com/auth/drive.readonly";
    readonly drive: "https://www.googleapis.com/auth/drive";
    readonly calendarReadonly: "https://www.googleapis.com/auth/calendar.readonly";
    readonly calendarEventsReadonly: "https://www.googleapis.com/auth/calendar.events.readonly";
    readonly calendarEvents: "https://www.googleapis.com/auth/calendar.events";
    readonly calendar: "https://www.googleapis.com/auth/calendar";
    readonly contactsReadonly: "https://www.googleapis.com/auth/contacts.readonly";
    readonly contactsOtherReadonly: "https://www.googleapis.com/auth/contacts.other.readonly";
    readonly directoryReadonly: "https://www.googleapis.com/auth/directory.readonly";
    readonly youtubeReadonly: "https://www.googleapis.com/auth/youtube.readonly";
    readonly youtube: "https://www.googleapis.com/auth/youtube";
    readonly youtubeUpload: "https://www.googleapis.com/auth/youtube.upload";
    readonly youtubeForceSsl: "https://www.googleapis.com/auth/youtube.force-ssl";
};
type GoogleApiBase = 'gmail' | 'drive' | 'calendar' | 'people' | 'youtube' | 'userinfo';
declare const GOOGLE_API_BASES: Readonly<Record<GoogleApiBase, string>>;
declare const GOOGLE_JWKS_URL = "https://www.googleapis.com/oauth2/v3/certs";
interface GoogleIdTokenClaims {
    sub: string;
    iss: string;
    aud: string | string[];
    exp: number;
    iat: number;
    email?: string;
    emailVerified?: boolean;
    name?: string;
    picture?: string;
    hd?: string;
    nonce?: string;
}
interface GoogleIdTokenVerifyInput {
    idToken: string;
    audience: string;
    nonce?: string;
    hd?: string;
    fetch?: ConnectorFetch;
    now?: () => number;
}
interface GoogleIdTokenDriverInput {
    idToken: string;
    audience?: string;
    nonce?: string;
    hd?: string;
}
interface GooglePubSubPushInput {
    authorization?: string;
    audience?: string;
    serviceAccountEmail?: string;
}
interface GoogleDriverOptions extends ConnectorDriverOptions {
    clientId?: string;
    clientSecret?: string;
    serviceAccountEmail?: string;
    privateKeyPem?: string;
    privateKeyId?: string;
    now?: () => number;
    webhookAudience?: string;
    pushServiceAccountEmail?: string;
    jwksCacheTtlMs?: number;
}
type GoogleAuthorizeInput = ConnectorAuthorizeInput;
interface GoogleServiceAccountJwtInput {
    serviceAccountEmail: string;
    privateKeyPem: string;
    privateKeyId?: string;
    scopes: string[];
    subject?: string;
    nowSeconds?: number;
}
declare function createGoogleServiceAccountJwt(input: GoogleServiceAccountJwtInput): Promise<string>;
declare function verifyGoogleIdToken(input: GoogleIdTokenVerifyInput): Promise<GoogleIdTokenClaims>;
interface GoogleDriver extends ConnectorDriver {
    exchangeServiceAccount(input: {
        scopes: string[];
        subject?: string;
    }): Promise<ConnectorTokens>;
    verifyIdToken(input: GoogleIdTokenDriverInput): Promise<GoogleIdTokenClaims>;
    verifyWebhook(input: ConnectorWebhookInput): Promise<boolean>;
    verifyPubSubPush(input: GooglePubSubPushInput): Promise<boolean>;
}
declare function createGoogleDriver(options?: GoogleDriverOptions): GoogleDriver;

export { GOOGLE_ALLOWED_HOSTS, GOOGLE_API_BASES, GOOGLE_AUTHORIZE_URL, GOOGLE_AUTH_KINDS, GOOGLE_JWKS_URL, GOOGLE_REVOKE_URL, GOOGLE_SCOPES, GOOGLE_TOKEN_URL, type GoogleApiBase, type GoogleAuthorizeInput, type GoogleDriver, type GoogleDriverOptions, type GoogleIdTokenClaims, type GoogleIdTokenDriverInput, type GoogleIdTokenVerifyInput, type GooglePubSubPushInput, type GoogleServiceAccountJwtInput, createGoogleDriver, createGoogleServiceAccountJwt, verifyGoogleIdToken };
