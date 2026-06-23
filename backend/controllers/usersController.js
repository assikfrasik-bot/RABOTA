const db = require('../database/db');

const registerUser = (req, res) => {
    const { name, phone, password } = req.body;
    if (!name || !phone || !password) {
        return res.status(400).json({ message: 'Заполните все поля' });
    }
    db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, row) => {
        if (err) return res.status(500).json({ message: err.message });
        if (row) return res.status(400).json({ message: 'Пользователь с таким номером телефона уже существует' });
        db.run('INSERT INTO users (name, phone, password) VALUES (?, ?, ?)', [name, phone, password], function(err) {
            if (err) return res.status(500).json({ message: err.message });
            res.status(201).json({ message: 'Пользователь успешно зарегистрирован', userId: this.lastID });
        });
    });
};

const loginUser = (req, res) => {
    const { phone, password } = req.body;
    if (!phone || !password) {
        return res.status(400).json({ message: 'Заполните все поля' });
    }
    db.get('SELECT * FROM users WHERE phone = ?', [phone], (err, row) => {
        if (err) return res.status(500).json({ message: err.message });
        if (!row) return res.status(404).json({ message: 'Пользователь не найден' });
        if (row.password !== password) return res.status(401).json({ message: 'Неверный пароль' });
        res.json({ message: 'Вход выполнен', user: { id: row.id, name: row.name, phone: row.phone, role: row.role } });
    });
};

module.exports = { registerUser, loginUser };