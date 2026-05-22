const { app, BrowserWindow, ipcMain, dialog } = require("electron");
const path = require("path");

let mainWindow = null;

function createWindow() {
  // Create a sleek, wide-framed desktop window
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1000,
    minHeight: 700,
    title: "Study App",
    // Link to our custom glowing book icon
    icon: path.join(__dirname, "public", "icon.png"),
    backgroundColor: "#07090e", // Match dark design system background
    show: false, // Prevents white flash before load
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Load the running Next.js server url
  mainWindow.loadURL("http://localhost:3000");

  // Premium feel: only show the window when the page is fully drawn
  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
    mainWindow.focus();
  });

  // Handle window close
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Electron lifecycle events
app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  // On OS X it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// IPC Handler for native folder selection dialog
ipcMain.handle("select-folder", async () => {
  if (!mainWindow) return null;
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Select Notes Location Folder",
    properties: ["openDirectory", "createDirectory"],
  });

  if (result.canceled) {
    return null;
  } else {
    return result.filePaths[0];
  }
});
