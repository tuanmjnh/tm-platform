"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/google-workspace/index.ts
var google_workspace_exports = {};
__export(google_workspace_exports, {
  GoogleBaseClient: () => GoogleBaseClient,
  GoogleClient: () => GoogleClient,
  GoogleDocsClient: () => GoogleDocsClient,
  GoogleDriveClient: () => GoogleDriveClient,
  GoogleGmailClient: () => GoogleGmailClient,
  GoogleSheetsClient: () => GoogleSheetsClient,
  MIME_TYPES: () => MIME_TYPES
});
module.exports = __toCommonJS(google_workspace_exports);

// src/google-workspace/types.ts
var MIME_TYPES = {
  folder: "application/vnd.google-apps.folder",
  spreadsheet: "application/vnd.google-apps.spreadsheet",
  document: "application/vnd.google-apps.document",
  unknown: "application/vnd.google-apps.unknown"
};

// src/google-workspace/base.ts
var GoogleBaseClient = class {
  accessToken;
  constructor(accessToken) {
    this.accessToken = accessToken;
  }
  async fetch(url, options = {}) {
    try {
      return await $fetch(url, {
        ...options,
        headers: {
          ...options.headers,
          Authorization: `Bearer ${this.accessToken}`
        }
      });
    } catch (error) {
      console.error("Google API Error:", error);
      throw error;
    }
  }
};

// src/google-workspace/drive.ts
var GoogleDriveClient = class extends GoogleBaseClient {
  async getFiles(query = "", fields = "*") {
    const q = query ? `&q=${encodeURIComponent(query)}` : "";
    const data = await this.fetch(
      `https://www.googleapis.com/drive/v3/files?fields=files(${fields})${q}`
    );
    return data.files || [];
  }
  async getFolders(parentId = "root") {
    const query = `'${parentId}' in parents and mimeType = '${MIME_TYPES.folder}' and trashed = false`;
    return this.getFiles(query, "id, name, mimeType, parents");
  }
  async searchFiles(term, mimeType) {
    let query = `name contains '${term}' and trashed = false`;
    if (mimeType) {
      query += ` and mimeType = '${mimeType}'`;
    }
    return this.getFiles(query, "id, name, mimeType, thumbnailLink");
  }
  async createFolder(name, parentId = "root") {
    const body = {
      name,
      mimeType: MIME_TYPES.folder,
      parents: [parentId]
    };
    return this.fetch(
      "https://www.googleapis.com/drive/v3/files",
      {
        method: "POST",
        body: JSON.stringify(body)
      }
    );
  }
  async uploadFile(file, parentId = "root") {
    const metadata = {
      name: file.name,
      mimeType: file.type,
      parents: [parentId]
    };
    const formData = new FormData();
    formData.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
    formData.append("file", file);
    return this.fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,thumbnailLink",
      {
        method: "POST",
        body: formData
      }
    );
  }
};

// src/google-workspace/sheets.ts
var GoogleSheetsClient = class extends GoogleBaseClient {
  async getList(parentId = "root") {
    const query = `'${parentId}' in parents and mimeType = '${MIME_TYPES.spreadsheet}' and trashed = false`;
    const q = `q=${encodeURIComponent(query)}`;
    const data = await this.fetch(
      `https://www.googleapis.com/drive/v3/files?fields=files(id, name, mimeType, thumbnailLink, modifiedTime)&${q}`
    );
    return data.files || [];
  }
  async getSpreadsheet(spreadsheetId) {
    return this.fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`
    );
  }
  async getValues(spreadsheetId, range) {
    return this.fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`
    );
  }
};

// src/google-workspace/docs.ts
var GoogleDocsClient = class extends GoogleBaseClient {
  // Placeholder for Docs specific API interactions
  // e.g., https://docs.googleapis.com/v1/documents/{documentId}
  async getList(parentId = "root") {
    const query = `'${parentId}' in parents and mimeType = '${MIME_TYPES.document}' and trashed = false`;
    const q = `q=${encodeURIComponent(query)}`;
    const data = await this.fetch(
      `https://www.googleapis.com/drive/v3/files?fields=files(id, name, mimeType, thumbnailLink, modifiedTime)&${q}`
    );
    return data.files || [];
  }
  async getDocument(documentId) {
    return this.fetch(
      `https://docs.googleapis.com/v1/documents/${documentId}`
    );
  }
};

// src/google-workspace/gmail.ts
var GoogleGmailClient = class extends GoogleBaseClient {
  async getProfile(userId = "me") {
    return this.fetch(
      `https://gmail.googleapis.com/gmail/v1/users/${userId}/profile`
    );
  }
  // --- Messages ---
  async listMessages(userId = "me", options = {}) {
    const { query = "", maxResults = 20, pageToken = "" } = options;
    const q = query ? `&q=${encodeURIComponent(query)}` : "";
    const pt = pageToken ? `&pageToken=${pageToken}` : "";
    const data = await this.fetch(
      `https://gmail.googleapis.com/gmail/v1/users/${userId}/messages?maxResults=${maxResults}${q}${pt}`
    );
    return {
      messages: data.messages || [],
      nextPageToken: data.nextPageToken
    };
  }
  async getMessage(id, userId = "me", format = "full") {
    return this.fetch(
      `https://gmail.googleapis.com/gmail/v1/users/${userId}/messages/${id}?format=${format}`
    );
  }
  // --- Threads ---
  async listThreads(userId = "me", options = {}) {
    const { query = "", maxResults = 20, pageToken = "" } = options;
    const q = query ? `&q=${encodeURIComponent(query)}` : "";
    const pt = pageToken ? `&pageToken=${pageToken}` : "";
    const data = await this.fetch(
      `https://gmail.googleapis.com/gmail/v1/users/${userId}/threads?maxResults=${maxResults}${q}${pt}`
    );
    return {
      threads: data.threads || [],
      nextPageToken: data.nextPageToken
    };
  }
  async getThread(id, userId = "me") {
    return this.fetch(
      `https://gmail.googleapis.com/gmail/v1/users/${userId}/threads/${id}`
    );
  }
  // --- Sending ---
  /**
   * Send a simple HTML email
   */
  async sendEmail(options, userId = "me") {
    const headers = [
      `To: ${options.to}`
    ];
    if (options.from) {
      headers.push(`From: ${options.from}`);
    }
    headers.push(
      "Content-Type: text/html; charset=utf-8",
      "MIME-Version: 1.0",
      `Subject: ${options.subject}`,
      "",
      options.body
    );
    const email = headers.join("\r\n");
    const encodedEmail = btoa(unescape(encodeURIComponent(email))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return this.sendMessage(encodedEmail, options.threadId, userId);
  }
  async sendMessage(rawBase64, threadId, userId = "me") {
    const body = { raw: rawBase64 };
    if (threadId) body.threadId = threadId;
    return this.fetch(
      `https://gmail.googleapis.com/gmail/v1/users/${userId}/messages/send`,
      {
        method: "POST",
        body: JSON.stringify(body)
      }
    );
  }
};

// src/google-workspace/client.ts
var GoogleClient = class {
  drive;
  sheets;
  docs;
  gmail;
  constructor(accessToken) {
    this.drive = new GoogleDriveClient(accessToken);
    this.sheets = new GoogleSheetsClient(accessToken);
    this.docs = new GoogleDocsClient(accessToken);
    this.gmail = new GoogleGmailClient(accessToken);
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  GoogleBaseClient,
  GoogleClient,
  GoogleDocsClient,
  GoogleDriveClient,
  GoogleGmailClient,
  GoogleSheetsClient,
  MIME_TYPES
});
//# sourceMappingURL=google-workspace.cjs.map