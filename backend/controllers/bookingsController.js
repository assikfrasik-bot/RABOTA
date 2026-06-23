const db = require ('../database/db');

const getBooking = (req, res) => {
    db.all("SELECT * FROM bookings", [], (err, rows) => {
        if(err) return res.status(500).json({message: err.message});
        res.json(rows);
    })
}
const getBookingById = (req, res) => {
    const id = parseInt(req.params.id);
    db.get("SELECT * FROM bookings WHERE id = ?", [id], (err, row) => {
        if (err) {
            return res.status(500).json({ message: err.message });
        }
        if (!row) {
            return res.status(404).json({ message: "Запись не найдена" });
        }
        res.json(row);
    });
};
const createBooking = (req, res) => {
    const { user_id, master_id, service_id, date, time } = req.body;
    if (!user_id || !master_id || !service_id || !date || !time) {
        return res.status(400).json({ message: 'Заполните все поля' });
    }
    db.run(
        'INSERT INTO bookings (user_id, master_id, service_id, date, time, status) VALUES (?, ?, ?, ?, ?, ?)',
        [user_id, master_id, service_id, date, time, 'active'],
        function(err) {
            if (err) return res.status(500).json({ message: err.message });
            res.status(201).json({ message: 'Запись создана', id: this.lastID });
        }
    );
};
const getBookingsByUser = (req, res) => {
    const user_id = parseInt(req.params.id);
    db.all(`
        SELECT bookings.*,
               masters.name as master_name,
               services.title as service_title
        FROM bookings
        JOIN masters ON bookings.master_id = masters.id
        JOIN services ON bookings.service_id = services.id
        WHERE bookings.user_id = ?
    `, [user_id], (err, rows) => {
        if (err) return res.status(500).json({ message: err.message });
        res.json(rows);
    });
};

const cancelBooking = (req, res) => {
    const id = parseInt(req.params.id);
    db.run("UPDATE bookings SET status = 'cancelled' WHERE id = ?", [id], function(err) {
        if (err) return res.status(500).json({ message: err.message });
        res.json({ message: "Запись отменена" });
    });
};

module.exports = { getBooking, getBookingById, createBooking, getBookingsByUser, cancelBooking };
