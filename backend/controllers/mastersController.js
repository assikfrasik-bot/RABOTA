const db = require('../database/db');

const getMasters = (req, res) => {
    db.all("SELECT * FROM masters", [], (err, rows) => {
        if(err) return res.status(500).json({message: err.message});
        res.json(rows);
    });
};

const getMasterById = (req, res) => {
    const id = parseInt(req.params.id);
    db.get("SELECT * FROM masters WHERE id = ?", [id], (err, row) => {
        if (err) return res.status(500).json({ message: err.message });
        if (!row) return res.status(404).json({ message: "Мастер не найден" });
        res.json(row);
    });
};

const createMaster = (req, res) => {
    const { name, gender, experience, photo, img, role, desc } = req.body;
    db.run(
        "INSERT INTO masters (name, gender, experience, photo, img, role, desc) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [name, gender, experience, photo, img, role, desc],
        function(err) {
            if (err) return res.status(500).json({ message: err.message });
            res.json({ id: this.lastID, message: "Мастер добавлен" });
        }
    );
};
const updateMaster = (req, res) => {
    const id = parseInt(req.params.id);
    const { name, gender, experience, photo, img, role, desc } = req.body;
    db.run(
        "UPDATE masters SET name=?, gender=?, experience=?, photo=?, img=?, role=?, desc=? WHERE id=?",
        [name, gender, experience, photo, img, role, desc, id],
        function(err) {
            if (err) return res.status(500).json({ message: err.message });
            res.json({ message: "Мастер обновлён" });
        }
    );
};

const deleteMaster = (req, res) => {
    const id = parseInt(req.params.id);
    db.run("DELETE FROM masters WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ message: err.message });
        res.json({ message: "Мастер удалён" });
    });
};

module.exports = { getMasters, getMasterById, createMaster, updateMaster, deleteMaster };