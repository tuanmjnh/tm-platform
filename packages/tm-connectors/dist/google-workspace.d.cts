interface IGoogleFile {
    id: string;
    name: string;
    mimeType: string;
    parents?: string[];
    thumbnailLink?: string;
    webViewLink?: string;
    iconLink?: string;
    modifiedTime?: string;
    size?: string;
    capabilities?: {
        canEdit: boolean;
        canShare: boolean;
    };
    src?: string;
    children?: IGoogleFile[];
}
interface IGoogleSheet {
    spreadsheetId: string;
    properties: {
        title: string;
        locale: string;
        [key: string]: any;
    };
    sheets: {
        properties: {
            sheetId: number;
            title: string;
            index: number;
            [key: string]: any;
        };
    }[];
}
interface IGoogleSheetValues {
    range: string;
    majorDimension: string;
    values: any[][];
}
declare const MIME_TYPES: {
    folder: string;
    spreadsheet: string;
    document: string;
    unknown: string;
};

declare class GoogleBaseClient {
    protected accessToken: string;
    constructor(accessToken: string);
    protected fetch<T>(url: string, options?: any): Promise<T>;
}

declare class GoogleDriveClient extends GoogleBaseClient {
    getFiles(query?: string, fields?: string): Promise<IGoogleFile[]>;
    getFolders(parentId?: string): Promise<IGoogleFile[]>;
    searchFiles(term: string, mimeType?: string): Promise<IGoogleFile[]>;
    createFolder(name: string, parentId?: string): Promise<IGoogleFile>;
    uploadFile(file: File, parentId?: string): Promise<IGoogleFile>;
}

declare class GoogleSheetsClient extends GoogleBaseClient {
    getList(parentId?: string): Promise<IGoogleFile[]>;
    getSpreadsheet(spreadsheetId: string): Promise<IGoogleSheet>;
    getValues(spreadsheetId: string, range: string): Promise<IGoogleSheetValues>;
}

declare class GoogleDocsClient extends GoogleBaseClient {
    getList(parentId?: string): Promise<IGoogleFile[]>;
    getDocument(documentId: string): Promise<any>;
}

interface IGmailMessage {
    id: string;
    threadId: string;
    labelIds: string[];
    snippet: string;
    payload?: any;
    sizeEstimate?: number;
    historyId?: string;
    internalDate?: string;
}
interface IGmailProfile {
    emailAddress: string;
    messagesTotal: number;
    threadsTotal: number;
    historyId: string;
}
interface IGmailThread {
    id: string;
    snippet: string;
    historyId: string;
    messages?: IGmailMessage[];
}
declare class GoogleGmailClient extends GoogleBaseClient {
    getProfile(userId?: string): Promise<IGmailProfile>;
    listMessages(userId?: string, options?: {
        query?: string;
        maxResults?: number;
        pageToken?: string;
    }): Promise<{
        messages: IGmailMessage[];
        nextPageToken?: string;
    }>;
    getMessage(id: string, userId?: string, format?: 'full' | 'minimal' | 'raw'): Promise<IGmailMessage>;
    listThreads(userId?: string, options?: {
        query?: string;
        maxResults?: number;
        pageToken?: string;
    }): Promise<{
        threads: IGmailThread[];
        nextPageToken?: string;
    }>;
    getThread(id: string, userId?: string): Promise<IGmailThread>;
    /**
     * Send a simple HTML email
     */
    sendEmail(options: {
        to: string;
        from?: string;
        subject: string;
        body: string;
        threadId?: string;
    }, userId?: string): Promise<IGmailMessage>;
    sendMessage(rawBase64: string, threadId?: string, userId?: string): Promise<IGmailMessage>;
}

declare class GoogleClient {
    drive: GoogleDriveClient;
    sheets: GoogleSheetsClient;
    docs: GoogleDocsClient;
    gmail: GoogleGmailClient;
    constructor(accessToken: string);
}

export { GoogleBaseClient, GoogleClient, GoogleDocsClient, GoogleDriveClient, GoogleGmailClient, GoogleSheetsClient, type IGmailMessage, type IGmailProfile, type IGmailThread, type IGoogleFile, type IGoogleSheet, type IGoogleSheetValues, MIME_TYPES };
