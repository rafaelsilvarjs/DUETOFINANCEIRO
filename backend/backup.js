const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, '../data');
const dbPath = path.join(dataDir, 'gastos.db');
const backupDir = path.join(__dirname, '../backups');
const MAX_BACKUPS = 30;
const AUTO_BACKUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

function ensureBackupDir() {
  if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
  }
}

function getTimestamp() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mi = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${yyyy}${mm}${dd}-${hh}${mi}${ss}`;
}

function pruneBackups() {
  const backups = fs
    .readdirSync(backupDir)
    .filter((file) => file.endsWith('.json'))
    .sort()
    .reverse();

  backups.slice(MAX_BACKUPS).forEach((file) => {
    fs.unlinkSync(path.join(backupDir, file));
  });
}

function createBackup(reason = 'manual') {
  ensureBackupDir();

  if (!fs.existsSync(dbPath)) {
    console.warn(`[backup] Banco ainda não existe. Backup ignorado (${reason}).`);
    return Promise.resolve(null);
  }

  const backupFile = path.join(backupDir, `gastos-${reason}-${getTimestamp()}.json`);
  return new Promise((resolve, reject) => {
    const backupDb = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (openError) => {
      if (openError) {
        reject(openError);
        return;
      }

      backupDb.all(
        `SELECT * FROM gastos ORDER BY data DESC, criado_em DESC`,
        [],
        (queryError, rows) => {
          backupDb.close();

          if (queryError) {
            reject(queryError);
            return;
          }

          const payload = {
            createdAt: new Date().toISOString(),
            reason,
            totalRegistros: rows.length,
            gastos: rows,
          };

          fs.writeFileSync(backupFile, JSON.stringify(payload, null, 2), 'utf8');
          pruneBackups();
          console.log(`[backup] Backup criado em ${backupFile}`);
          resolve(backupFile);
        }
      );
    });
  });
}

function startAutoBackup() {
  ensureBackupDir();
  createBackup('startup').catch((error) => {
    console.error('[backup] Falha no backup inicial:', error);
  });

  return setInterval(() => {
    createBackup('auto').catch((error) => {
      console.error('[backup] Falha ao criar backup automático:', error);
    });
  }, AUTO_BACKUP_INTERVAL_MS);
}

module.exports = {
  backupDir,
  createBackup,
  startAutoBackup,
};
