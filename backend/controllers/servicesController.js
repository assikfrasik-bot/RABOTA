const db = require('../database/db');

const getServices = (req, res) => {
    db.all("SELECT * FROM services", [], (err, rows) => {
        if(err) return res.status(500).json({message: err.message});
        res.json(rows);
    });
};

const getServicesById = (req, res) => {
    const id = parseInt(req.params.id);
    db.get("SELECT * FROM services WHERE id = ?", [id], (err, row) => {
        if (err) return res.status(500).json({ message: err.message });
        if (!row) return res.status(404).json({ message: "Услуга не найдена" });
        res.json(row);
    });
};

const createService = (req, res) => {
    const { title, price, duration, desc } = req.body;
    db.run(
        "INSERT INTO services (title, price, duration, desc) VALUES (?, ?, ?, ?)",
        [title, price, duration, desc],
        function(err) {
            if (err) return res.status(500).json({ message: err.message });
            res.json({ id: this.lastID, message: "Услуга добавлена" });
        }
    );
};

const updateService = (req, res) => {
    const id = parseInt(req.params.id);
    const { title, price, duration, desc } = req.body;
    db.run(
        "UPDATE services SET title=?, price=?, duration=?, desc=? WHERE id=?",
        [title, price, duration, desc, id],
        function(err) {
            if (err) return res.status(500).json({ message: err.message });
            res.json({ message: "Услуга обновлена" });
        }
    );
};

const deleteService = (req, res) => {
    const id = parseInt(req.params.id);
    db.run("DELETE FROM services WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ message: err.message });
        res.json({ message: "Услуга удалена" });
    });
};

module.exports = { getServices, getServicesById, createService, updateService, deleteService };