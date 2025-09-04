const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    alwaysOnTop: false,
    title: "Duplicate File Finder",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  mainWindow.loadFile("index.html");
  mainWindow.webContents.openDevTools();
  
}

app.whenReady().then(createWindow);

//  Hash a file
function createHash(filePath) {
  const hash = crypto.createHash("sha256");
  const fileBuffer = fs.readFileSync(filePath);
  hash.update(fileBuffer);
  return hash.digest("hex");
}

//  Walk directory
function walkDir(dir, callback) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkDir(fullPath, callback);
    } else {
      callback(fullPath);
    }
  }
}

// open folder picker
ipcMain.handle("select-folder", async () => {
  const result = await dialog.showOpenDialog({ properties: ["openDirectory"] });
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

//   scan folder for duplicates
ipcMain.handle("scan-folder", async (_, folderPath) => {
  const map = new Map();
  walkDir(folderPath, (filePath) => {
    const hash = createHash(filePath);
    if (!map.has(hash)) map.set(hash, []);
    map.get(hash).push(filePath);
  });

  const result = [];
  for (const [hash, files] of map.entries()) {
    if (files.length > 1) result.push({ hash, files });
  }
  return result;
});

//   delete selected files
ipcMain.handle("delete-files", async (_, filesToDelete) => {
  for (const file of filesToDelete) {
    try {
      fs.unlinkSync(file);
    } catch (err) {
      console.error("Error deleting:", file, err);
    }
  }
  return "Deleted";
});


/*
let childWindow = new BrowserWindow({parent:mainWindow});
child.loadFile('child.html');
child.show();///without any event just open it 
<a  href="child.html" >Go to Child Page</a>    you can also do here target="blank: so new page//event based  child window trigger 
*/