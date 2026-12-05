import assert from "node:assert/strict";
import test from "node:test";
import {
  escapeGoogleDriveQueryLiteral,
  GoogleDriveApiError,
  GoogleDriveClient,
  googleDriveFolderMimeType,
  parseGeneratedGoogleDriveFileId,
  parseGoogleDriveFile,
  parseGoogleDriveFileSearchResult,
  parseGoogleDriveFolder,
  parseGoogleDriveFolderFilePage,
} from "./google-drive.client.js";

test("Google Drive folder metadata is runtime validated", () => {
  assert.deepEqual(
    parseGoogleDriveFolder({
      capabilities: { canAddChildren: true },
      id: "folder-id",
      mimeType: googleDriveFolderMimeType,
      modifiedTime: "2026-07-22T12:00:00.000Z",
      name: "tAsk workspace",
      parents: ["parent-id"],
      trashed: false,
      version: "42",
      webViewLink: "https://drive.google.com/drive/folders/folder-id",
    }),
    {
      id: "folder-id",
      mimeType: googleDriveFolderMimeType,
      modifiedAt: "2026-07-22T12:00:00.000Z",
      name: "tAsk workspace",
      parentId: "parent-id",
      version: "42",
      webViewLink: "https://drive.google.com/drive/folders/folder-id",
    },
  );
});

test("Google Drive file metadata is runtime validated", () => {
  assert.deepEqual(
    parseGoogleDriveFile({
      appProperties: { tAskAttachmentId: "attachment-id" },
      id: "file-id",
      mimeType: "application/pdf",
      modifiedTime: "2026-07-22T12:00:00.000Z",
      name: "brief.pdf",
      parents: ["folder-id"],
      trashed: false,
      version: "7",
      webViewLink: "https://drive.google.com/file/d/file-id/view",
    }),
    {
      appProperties: { tAskAttachmentId: "attachment-id" },
      id: "file-id",
      mimeType: "application/pdf",
      modifiedAt: "2026-07-22T12:00:00.000Z",
      name: "brief.pdf",
      parentId: "folder-id",
      version: "7",
      webViewLink: "https://drive.google.com/file/d/file-id/view",
    },
  );
  assert.throws(
    () => parseGoogleDriveFile({ id: "file-id", mimeType: "application/pdf", name: "x" }),
    GoogleDriveApiError,
  );
});

test("Google Drive search results and query literals are runtime safe", () => {
  assert.equal(escapeGoogleDriveQueryLiteral("quinn's paper\\essay"), "quinn\\'s paper\\\\essay");
  assert.deepEqual(
    parseGoogleDriveFileSearchResult({
      files: [
        {
          id: "file-id",
          mimeType: "application/pdf",
          name: "brief.pdf",
          trashed: false,
        },
      ],
      incompleteSearch: true,
    }),
    {
      files: [
        {
          appProperties: {},
          id: "file-id",
          mimeType: "application/pdf",
          modifiedAt: null,
          name: "brief.pdf",
          parentId: null,
          version: null,
          webViewLink: null,
        },
      ],
      incomplete: true,
    },
  );
  assert.throws(() => parseGoogleDriveFileSearchResult({ files: [{}] }), GoogleDriveApiError);
});

test("Google Drive file search sends a bounded escaped full-text query", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  let requestedUrl = "";
  globalThis.fetch = async (input) => {
    requestedUrl = input instanceof Request ? input.url : input.toString();
    return Response.json({ files: [], incompleteSearch: false });
  };

  await new GoogleDriveClient().searchFiles("access-token", {
    limit: 12,
    query: "producer's brief",
  });

  const url = new URL(requestedUrl);
  assert.equal(url.searchParams.get("pageSize"), "12");
  assert.equal(
    url.searchParams.get("q"),
    "fullText contains 'producer\\'s brief' and trashed = false",
  );
  assert.equal(url.searchParams.get("orderBy"), "modifiedTime desc");
});

test("Google Drive folder files are paginated and scoped to direct children", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  let requestedUrl = "";
  globalThis.fetch = async (input) => {
    requestedUrl = input instanceof Request ? input.url : input.toString();
    return Response.json({ files: [], nextPageToken: "next-page" });
  };

  const page = await new GoogleDriveClient().listFolderFiles(
    "access-token",
    "task_folder_123",
    "current-page",
  );

  const url = new URL(requestedUrl);
  assert.equal(url.searchParams.get("q"), "'task_folder_123' in parents and trashed = false");
  assert.equal(url.searchParams.get("pageSize"), "1000");
  assert.equal(url.searchParams.get("pageToken"), "current-page");
  assert.equal(page.nextPageToken, "next-page");
  assert.deepEqual(page.files, []);
});

test("Google Drive folder pages reject incomplete searches and malformed cursors", () => {
  assert.throws(
    () => parseGoogleDriveFolderFilePage({ files: [], incompleteSearch: true }),
    GoogleDriveApiError,
  );
  assert.throws(
    () => parseGoogleDriveFolderFilePage({ files: [], nextPageToken: "" }),
    GoogleDriveApiError,
  );
});

test("Google Drive file upload treats a pre-generated ID conflict as an idempotent retry", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  const requests: Array<{ body: RequestInit["body"]; method: string }> = [];
  globalThis.fetch = async (input, init) => {
    const method = init?.method ?? (input instanceof Request ? input.method : "GET");
    requests.push({ body: init?.body, method });
    if (method === "POST") return new Response(null, { status: 409 });
    return Response.json({
      appProperties: { tAskAttachmentId: "attachment-id" },
      id: "generated_file_123",
      mimeType: "text/plain",
      name: "note.txt",
      parents: ["task_folder_123"],
      trashed: false,
      webViewLink: "https://drive.google.com/file/d/generated_file_123/view",
    });
  };

  const file = await new GoogleDriveClient().uploadFile("access-token", {
    appProperties: { tAskAttachmentId: "attachment-id" },
    bytes: new TextEncoder().encode("hello"),
    fileId: "generated_file_123",
    mimeType: "text/plain",
    name: "note.txt",
    parentId: "task_folder_123",
  });

  assert.equal(file.id, "generated_file_123");
  assert.deepEqual(
    requests.map((request) => request.method),
    ["POST", "GET"],
  );
  const uploadBody = requests[0]?.body;
  assert.ok(uploadBody instanceof Blob);
  assert.match(await uploadBody.text(), /hello/u);
});

test("Google Drive folder creation treats a pre-generated ID conflict as an idempotent retry", async (context) => {
  const originalFetch = globalThis.fetch;
  context.after(() => {
    globalThis.fetch = originalFetch;
  });
  const requests: Array<{ method: string; url: string }> = [];
  const fakeFetch: typeof fetch = async (input, init) => {
    const url = input instanceof Request ? input.url : input.toString();
    const method = init?.method ?? (input instanceof Request ? input.method : "GET");
    requests.push({ method, url });
    if (method === "POST") return new Response(null, { status: 409 });
    return Response.json({
      capabilities: { canAddChildren: true },
      id: "generated_folder_123",
      mimeType: googleDriveFolderMimeType,
      name: "TASK-42 Folder",
      parents: ["root_folder_123"],
      trashed: false,
      webViewLink: "https://drive.google.com/drive/folders/generated_folder_123",
    });
  };
  globalThis.fetch = fakeFetch;

  const folder = await new GoogleDriveClient().createFolder("access-token", {
    appProperties: { tAskTaskId: "task-id" },
    folderId: "generated_folder_123",
    name: "TASK-42 Folder",
    parentId: "root_folder_123",
  });

  assert.equal(folder.id, "generated_folder_123");
  assert.deepEqual(
    requests.map((request) => request.method),
    ["POST", "GET"],
  );
});

test("Google Drive generated file IDs are runtime validated", () => {
  assert.equal(
    parseGeneratedGoogleDriveFileId({ ids: ["generated_folder_123"] }),
    "generated_folder_123",
  );
  assert.throws(() => parseGeneratedGoogleDriveFileId({ ids: [] }), GoogleDriveApiError);
  assert.throws(
    () => parseGeneratedGoogleDriveFileId({ ids: ["invalid folder id"] }),
    GoogleDriveApiError,
  );
});

test("Google Drive root selection rejects files and read-only folders", () => {
  const base = {
    capabilities: { canAddChildren: true },
    id: "file-id",
    mimeType: googleDriveFolderMimeType,
    name: "Folder",
    trashed: false,
  };
  assert.throws(
    () => parseGoogleDriveFolder({ ...base, mimeType: "application/pdf" }),
    GoogleDriveApiError,
  );
  assert.throws(
    () => parseGoogleDriveFolder({ ...base, capabilities: { canAddChildren: false } }),
    GoogleDriveApiError,
  );
  assert.throws(
    () => parseGoogleDriveFolder({ ...base, webViewLink: "javascript:alert(1)" }),
    GoogleDriveApiError,
  );
});
