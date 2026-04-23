const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { exec } = require('child_process');
const axios = require('axios');

function createWindow() {
    const win = new BrowserWindow({
        width: 1000,
        height: 700,
        frame: false,
        transparent: true,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        }
    });

    win.loadFile('index.html');
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Automation Commands
ipcMain.on('execute-command', (event, command) => {
    console.log(`Executing: ${command}`);
    
    if (command.toLowerCase().includes('open chrome')) {
        exec('start chrome', (err) => {
            if (err) event.reply('command-response', 'Failed to open Chrome.');
            else event.reply('command-response', 'Opening Chrome.');
        });
    } else if (command.match(/open (.+) in vs code|open (.+) in vscode|open (.+) in code/i)) {
        const match = command.match(/open (.+) in (?:vs code|vscode|code)/i);
        const folderName = match[1] || match[2] || match[3];
        exec(`code "${folderName}"`, (err) => {
            if (err) event.reply('command-response', `Could not find folder: ${folderName}`);
            else event.reply('command-response', `Initializing VS Code in: ${folderName}`);
        });
    } else if (command.toLowerCase().includes('open vs code') || command.toLowerCase().includes('open vscode')) {
        exec('code .', (err) => {
            if (err) event.reply('command-response', 'VS Code protocol failed.');
            else event.reply('command-response', 'Launching VS Code in current directory.');
        });
    } else if (command.toLowerCase().includes('open downloads')) {
        shell.openPath(path.join(process.env.USERPROFILE, 'Downloads'));
        event.reply('command-response', 'Opening Downloads folder.');
    } else {
        // Forward to Python Backend for Intelligent Response
        axios.post('http://127.0.0.1:5000/ask', { query: command }, { timeout: 30000 })
            .then(res => {
                event.reply('command-response', res.data.response);
            })
            .catch(err => {
                let errorMsg = "Intelligence link failure, Sir.";
                if (err.code === 'ECONNREFUSED') {
                    errorMsg = "The Python backend is offline. Ensure app.py is running.";
                } else {
                    errorMsg = `Connection Error: ${err.message}`;
                }
                event.reply('command-response', errorMsg);
                console.error("Backend Error Detail:", err);
            });
    }
});
