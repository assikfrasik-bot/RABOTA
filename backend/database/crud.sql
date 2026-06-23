INSERT INTO users (name, phone, password) VALUES
('Юлия Алерова', '+77479391120', 'pass123'),
('Иван Петров', '+77011234567', 'pass456'),
('Мария Сидорова', '+77779876543', 'pass789');

INSERT INTO masters (name, gender, experience, photo) VALUES
('Анна Иванова', 'female', 5, 'anna.jpg'),
('Аркадий Паромен', 'male', 3, 'arkady.jpg'),
('Алексей Смирнов', 'male', 7, 'alexey.jpg');

INSERT INTO services (title, price, duration) VALUES
('Стрижка', 3000, '45 мин'),
('Окрашивание', 12000, '2 часа'),
('Борода', 2500, '30 мин'),
('Стрижка + Борода', 5000, '1 час');

INSERT INTO bookings (user_id, master_id, service_id, date, time, status) VALUES
(1, 1, 1, '2026-06-10', '12:00', 'active'),
(2, 3, 3, '2026-06-11', '14:00', 'active'),
(1, 2, 2, '2026-04-20', '14:00', 'done');

SELECT * FROM masters;

SELECT * FROM users;

SELECT * FROM services;

SELECT * FROM bookings;

SELECT * FROM masters WHERE gender = 'male';

SELECT * FROM bookings WHERE status = 'active';

SELECT * FROM masters ORDER BY experience DESC;

SELECT * FROM services ORDER BY price ASC;

UPDATE masters SET experience = 6 WHERE id = 2;

DELETE FROM bookings WHERE id = 3;