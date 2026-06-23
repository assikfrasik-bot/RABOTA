const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'project.db'));

db.serialize(() => {

  db.run("PRAGMA foreign_keys = ON");

  db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        name     TEXT    NOT NULL,
        phone    TEXT    NOT NULL UNIQUE,
        password TEXT    NOT NULL,
        role     TEXT    DEFAULT 'user'
      )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS masters (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      gender     TEXT    NOT NULL,
      experience INTEGER NOT NULL,
      photo      TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS services (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      title    TEXT    NOT NULL,
      price    INTEGER NOT NULL,
      duration TEXT    NOT NULL
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS bookings (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      master_id  INTEGER NOT NULL,
      service_id INTEGER NOT NULL,
      date       TEXT    NOT NULL,
      time       TEXT    NOT NULL,
      status     TEXT    DEFAULT 'pending',
      FOREIGN KEY (user_id)    REFERENCES users(id),
      FOREIGN KEY (master_id)  REFERENCES masters(id),
      FOREIGN KEY (service_id) REFERENCES services(id)
    )
  `);

});

db.close();