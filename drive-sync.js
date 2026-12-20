/* Atlas Studio — Real Google Drive Sync (GIS + Drive REST API v3) */
(function (global) {
  "use strict";

  const CLIENT_ID_KEY = "atlas_studio_oauth_client_id";
  const FOLDER_NAME = "Atlas_Studio";
  const STATE_FILENAME = "atlas_studio_state.json";
  const SCOPE = "https://www.googleapis.com/auth/drive.file";
  const DRIVE_API = "https://www.googleapis.com/drive/v3";
  const UPLOAD_API = "https://www.googleapis.com/upload/drive/v3";

  let tokenClient = null;
  let accessToken = null;
  let tokenExpiresAt = 0;
  let cachedFolderId = null;
  let cachedFileId = null;
  let cachedRemoteModified = null;
  let onStatusChange = null;

  function setStatus(state, message) {
    if (typeof onStatusChange === "function") {
      onStatusChange({ state, message, fileId: cachedFileId, remoteModified: cachedRemoteModified });
    }
  }

  function getClientId() {
    try {
      return (localStorage.getItem(CLIENT_ID_KEY) || "").trim();
    } catch (_) {
      return "";
    }
  }

  function saveClientId(clientId) {
    const clean = (clientId || "").trim();
    try {
      localStorage.setItem(CLIENT_ID_KEY, clean);
    } catch (_) {
      /* ignore storage errors */
    }
    tokenClient = null;
    accessToken = null;
    tokenExpiresAt = 0;
    return clean;
  }

  function isGisReady() {
    return !!(global.google && global.google.accounts && global.google.accounts.oauth2);
  }

  function hasValidToken() {
    return !!accessToken && Date.now() < tokenExpiresAt - 30000;
  }

  function initTokenClient(clientId) {
    const id = clientId || getClientId();
    if (!id) {
      throw new Error("ابتدا Google OAuth Client ID را وارد و ذخیره کنید.");
    }
    if (!isGisReady()) {
      throw new Error("کتابخانه Google Identity Services هنوز بارگذاری نشده است (اتصال اینترنت را بررسی کنید).");
    }
    tokenClient = global.google.accounts.oauth2.initTokenClient({
      client_id: id,
      scope: SCOPE,
      callback: () => {}
    });
    return tokenClient;
  }

  function requestAccessToken(promptMode) {
    return new Promise((resolve, reject) => {
      try {
        const client = tokenClient || initTokenClient();
        client.callback = (resp) => {
          if (resp && resp.error) {
            setStatus("error", "خطای احراز هویت گوگل: " + resp.error);
            reject(new Error(resp.error_description || resp.error));
            return;
          }
          accessToken = resp.access_token;
          const expiresInSec = Number(resp.expires_in) || 3500;
          tokenExpiresAt = Date.now() + expiresInSec * 1000;
          resolve(accessToken);
        };
        client.requestAccessToken({ prompt: promptMode || "" });
      } catch (err) {
        reject(err);
      }
    });
  }

  async function ensureToken(interactive) {
    if (hasValidToken()) return accessToken;
    return requestAccessToken(interactive ? "consent" : "");
  }

  async function apiFetch(url, options) {
    const token = await ensureToken(false);
    const headers = Object.assign({}, (options && options.headers) || {}, {
      Authorization: "Bearer " + token
    });
    const res = await fetch(url, Object.assign({}, options, { headers }));
    if (!res.ok) {
      let detail = res.status + " " + res.statusText;
      try {
        const errJson = await res.json();
        if (errJson && errJson.error && errJson.error.message) {
          detail = errJson.error.message;
        }
      } catch (_) {
        /* ignore */
      }
      throw new Error("خطای Google Drive API: " + detail);
    }
    return res;
  }

  async function findFolderId() {
    if (cachedFolderId) return cachedFolderId;
    const q = encodeURIComponent(
      "name = '" + FOLDER_NAME + "' and mimeType = 'application/vnd.google-apps.folder' and trashed = false"
    );
    const res = await apiFetch(
      DRIVE_API + "/files?q=" + q + "&fields=files(id,name)&pageSize=5"
    );
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      cachedFolderId = data.files[0].id;
      return cachedFolderId;
    }
    return null;
  }

  async function createFolder() {
    const res = await apiFetch(DRIVE_API + "/files?fields=id,name", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: FOLDER_NAME,
        mimeType: "application/vnd.google-apps.folder"
      })
    });
    const data = await res.json();
    cachedFolderId = data.id;
    return cachedFolderId;
  }

  async function findOrCreateFolder() {
    return (await findFolderId()) || (await createFolder());
  }

  async function findStateFile(folderId) {
    const parentClause = folderId ? " and '" + folderId + "' in parents" : "";
    const q = encodeURIComponent(
      "name = '" + STATE_FILENAME + "' and trashed = false" + parentClause
    );
    const res = await apiFetch(
      DRIVE_API + "/files?q=" + q + "&fields=files(id,name,modifiedTime,size)&pageSize=5"
    );
    const data = await res.json();
    if (data.files && data.files.length > 0) {
      cachedFileId = data.files[0].id;
      cachedRemoteModified = data.files[0].modifiedTime || null;
      return data.files[0];
    }
    return null;
  }

  async function connect() {
    setStatus("syncing", "در حال اتصال به گوگل درایو...");
    try {
      initTokenClient();
      await requestAccessToken("consent");
      const folderId = await findOrCreateFolder();
      const file = await findStateFile(folderId);
      setStatus(
        "synced",
        file ? "متصل به درایو (فایل state پیدا شد)" : "متصل به درایو (آماده ایجاد فایل)"
      );
      return { connected: true, folderId, file };
    } catch (err) {
      setStatus("error", err.message || "اتصال ناموفق بود.");
      throw err;
    }
  }

  async function pullState() {
    setStatus("syncing", "در حال دریافت از گوگل درایو...");
    try {
      const folderId = await findOrCreateFolder();
      const file = await findStateFile(folderId);
      if (!file) {
        setStatus("local", "فایل atlas_studio_state.json هنوز در درایو وجود ندارد.");
        return { exists: false, state: null, modifiedTime: null };
      }
      const res = await apiFetch(
        DRIVE_API + "/files/" + encodeURIComponent(file.id) + "?alt=media"
      );
      const state = await res.json();
      cachedRemoteModified = file.modifiedTime || (state && state.updatedAt) || null;
      setStatus("synced", "دریافت از درایو با موفقیت انجام شد.");
      return { exists: true, state, modifiedTime: cachedRemoteModified, fileId: file.id };
    } catch (err) {
      setStatus("error", err.message || "خطا در دریافت از درایو.");
      throw err;
    }
  }

  async function checkRemoteMeta() {
    const folderId = await findFolderId();
    if (!folderId) return null;
    return findStateFile(folderId);
  }

  function buildMultipartBody(metadata, contentStr, boundary) {
    return (
      "--" + boundary + "\r\n" +
      "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
      JSON.stringify(metadata) + "\r\n" +
      "--" + boundary + "\r\n" +
      "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
      contentStr + "\r\n" +
      "--" + boundary + "--"
    );
  }

  async function pushState(stateObj, options) {
    const force = !!(options && options.force);
    setStatus("syncing", "در حال همگام‌سازی با گوگل درایو...");
    try {
      const folderId = await findOrCreateFolder();
      const existing = await findStateFile(folderId);

      // Timestamp conflict check
      if (!force && existing && existing.modifiedTime && cachedRemoteModified) {
        const remoteTs = new Date(existing.modifiedTime).getTime();
        const knownTs = new Date(cachedRemoteModified).getTime();
        if (remoteTs > knownTs + 2000) {
          setStatus("conflict", "تعارض نسخه: فایل درایو جدیدتر است.");
          return { conflict: true, remoteModified: existing.modifiedTime, fileId: existing.id };
        }
      }

      const contentStr = JSON.stringify(stateObj, null, 2);
      const boundary = "-------AtlasStudioBoundary" + Date.now();

      let res;
      if (existing) {
        const metadata = { name: STATE_FILENAME, mimeType: "application/json" };
        const body = buildMultipartBody(metadata, contentStr, boundary);
        res = await apiFetch(
          UPLOAD_API + "/files/" + encodeURIComponent(existing.id) + "?uploadType=multipart&fields=id,name,modifiedTime",
          {
            method: "PATCH",
            headers: { "Content-Type": "multipart/related; boundary=" + boundary },
            body
          }
        );
      } else {
        const metadata = {
          name: STATE_FILENAME,
          mimeType: "application/json",
          parents: [folderId]
        };
        const body = buildMultipartBody(metadata, contentStr, boundary);
        res = await apiFetch(
          UPLOAD_API + "/files?uploadType=multipart&fields=id,name,modifiedTime",
          {
            method: "POST",
            headers: { "Content-Type": "multipart/related; boundary=" + boundary },
            body
          }
        );
      }

      const saved = await res.json();
      cachedFileId = saved.id;
      cachedRemoteModified = saved.modifiedTime || new Date().toISOString();
      setStatus("synced", "در گوگل درایو ذخیره شد.");
      return {
        conflict: false,
        fileId: cachedFileId,
        modifiedTime: cachedRemoteModified
      };
    } catch (err) {
      setStatus("error", err.message || "خطا در ذخیره روی درایو.");
      throw err;
    }
  }

  function disconnect() {
    if (accessToken && global.google && global.google.accounts && global.google.accounts.oauth2) {
      try {
        global.google.accounts.oauth2.revoke(accessToken, () => {});
      } catch (_) {
        /* ignore */
      }
    }
    accessToken = null;
    tokenExpiresAt = 0;
    cachedFolderId = null;
    cachedFileId = null;
    cachedRemoteModified = null;
    setStatus("local", "حالت محلی (قطع اتصال از درایو)");
  }

  global.AtlasDriveSync = {
    FOLDER_NAME,
    STATE_FILENAME,
    SCOPE,
    getClientId,
    saveClientId,
    isGisReady,
    hasValidToken,
    connect,
    disconnect,
    pullState,
    pushState,
    checkRemoteMeta,
    setListener: function (fn) {
      onStatusChange = fn;
    }
  };
})(window);
