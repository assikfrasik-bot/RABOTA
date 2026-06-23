const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(
    path.join(__dirname, 'project.db'),

    (err) => {
        if (err){
            console.error('Ошибка подключвения к базе данных', err.message);
        } else {
            console.log('БД подключена!');
        }
    }
)

module.exports = db;