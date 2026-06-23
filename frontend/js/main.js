let masters = [];

function lsGet(key) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch { return null; }
}

function lsSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function lsRemove(key) {
    try { localStorage.removeItem(key); } catch {}
}


function getCurrentUser() {
    return lsGet("sw_current_user");
}

function logout() {
    lsRemove("sw_current_user");
    updateHeader();

    if (window.location.pathname.includes("profile")) {
        window.location.href = "../index.html";
    } else {
        window.location.reload();
    }
}

function updateHeader() {
    const user = getCurrentUser();
    const authLinks = document.querySelectorAll(".nav-auth-link");
    const mobileAuthLinks = document.querySelectorAll(".mobile-auth-link");

    const inSubfolder = window.location.pathname.includes("/html/");
    const profileHref = inSubfolder ? "profile.html" : "html/profile.html";
    const loginHref   = inSubfolder ? "login.html"   : "html/login.html";

    authLinks.forEach(link => {
        if (user) {
            link.innerHTML = `
                <a href="${profileHref}" class="nav-profile-btn">👤 ${user.name.split(" ")[0]}</a>
                <button class="nav-logout-btn" id="nav-logout">Выйти</button>
            `;
        } else {
            link.innerHTML = `<a href="${loginHref}" class="nav-login-link">Войти</a>`;
        }
    });

    mobileAuthLinks.forEach(link => {
        if (user) {
            link.innerHTML = `
                <a href="${profileHref}">👤 ${user.name.split(" ")[0]}</a>
                <a href="#" class="mobile-logout">Выйти</a>
            `;
        } else {
            link.innerHTML = `<a href="${loginHref}">Войти</a>`;
        }
    });

    document.querySelectorAll("#nav-logout, .mobile-logout").forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            logout();
        });
    });
}


function saveFilters() {
    const genderVal = (document.querySelector('input[name="f-gender"]:checked') || {}).value || "all";
    const sortVal   = (document.querySelector('input[name="f-sort"]:checked')   || {}).value || "default";
    const tagVal    = (document.querySelector('input[name="f-tag"]:checked')    || {}).value || "all";
    const searchVal = (document.getElementById("master-search") || {}).value || "";

    lsSet("sw_filters", { gender: genderVal, sort: sortVal, tag: tagVal, search: searchVal });
}

function restoreFilters() {
    const saved = lsGet("sw_filters");
    if (!saved) return;

    const genderRadio = document.querySelector(`input[name="f-gender"][value="${saved.gender}"]`);
    const sortRadio   = document.querySelector(`input[name="f-sort"][value="${saved.sort}"]`);
    const tagRadio    = document.querySelector(`input[name="f-tag"][value="${saved.tag}"]`);
    const searchInput = document.getElementById("master-search");

    if (genderRadio) genderRadio.checked = true;
    if (sortRadio)   sortRadio.checked   = true;
    if (tagRadio)    tagRadio.checked    = true;
    if (searchInput && saved.search) searchInput.value = saved.search;
}


function getFavorites() {
    return lsGet("sw_favorites") || [];
}

function toggleFavorite(masterName) {
    let favs = getFavorites();
    if (favs.includes(masterName)) {
        favs = favs.filter(n => n !== masterName);
    } else {
        favs.push(masterName);
    }
    lsSet("sw_favorites", favs);
    return favs.includes(masterName);
}

function isFavorite(masterName) {
    return getFavorites().includes(masterName);
}


const mastersGrid = document.getElementById("masters-grid");

function renderMasters(list) {
    if (!mastersGrid) return;
    mastersGrid.innerHTML = "";

    if (list.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "Мастера не найдены";
        empty.className = "masters-empty";
        mastersGrid.append(empty);
        return;
    }

    list.forEach(master => {
        const card     = document.createElement("div");
        const img      = document.createElement("img");
        const name     = document.createElement("h2");
        const role     = document.createElement("p");
        const desc     = document.createElement("p");
        const tagsDiv  = document.createElement("div");
        const actions  = document.createElement("div");
        const link     = document.createElement("a");
        const favBtn   = document.createElement("button");

        img.src  = master.img;
        img.alt  = master.name;
        name.textContent = master.name;
        role.textContent = master.role;
        const exp = document.createElement("p");
        const e = master.experience;
        const word = e === 1 ? 'год' : e < 5 ? 'года' : 'лет';
        exp.textContent = e ? `Опыт: ${e} ${word}` : '';
        desc.textContent = master.desc;

        link.href        = "booking.html";
        link.textContent = "Записаться";

        const starred = isFavorite(master.name);
        favBtn.className   = "fav-btn" + (starred ? " fav-active" : "");
        favBtn.title       = starred ? "Убрать из избранного" : "В избранное";
        favBtn.textContent = starred ? "★" : "☆";
        favBtn.setAttribute("aria-label", "Избранное");

        favBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const nowFav = toggleFavorite(master.name);
            favBtn.textContent = nowFav ? "★" : "☆";
            favBtn.title       = nowFav ? "Убрать из избранного" : "В избранное";
            favBtn.classList.toggle("fav-active", nowFav);
        });

        (master.tags ? master.tags.split(',') : master.service || []).forEach(tag => {
            const span = document.createElement("span");
            span.textContent = tag;
            tagsDiv.append(span);
        });

        actions.className = "master-actions";
        actions.append(favBtn, link);

        card.append(img, name, role, exp, desc, tagsDiv, actions);
        mastersGrid.append(card);

        link.addEventListener("click", (e) => {
            e.preventDefault();
            openModal(master.name);
        });
    });
}

function applyFilters() {
    const search = document.getElementById("master-search");
    const searchVal = search ? search.value.trim().toLowerCase() : "";

    const genderVal = (document.querySelector('input[name="f-gender"]:checked') || {}).value || "all";
    const sortVal   = (document.querySelector('input[name="f-sort"]:checked')   || {}).value || "default";
    const tagVal    = (document.querySelector('input[name="f-tag"]:checked')    || {}).value || "all";

    let result = masters.filter(m => {
        const matchSearch = m.name.toLowerCase().includes(searchVal);
        const matchGender = genderVal === "all" || m.gender === genderVal;
        const tags = m.tags || m.service || [];
        const matchTag    = tagVal === "all" || tags.includes(tagVal);
        return matchSearch && matchGender && matchTag;
    });

    if (sortVal === "asc")  result = result.slice().sort((a, b) => a.experience - b.experience);
    if (sortVal === "desc") result = result.slice().sort((a, b) => b.experience - a.experience);

    renderMasters(result);

    const badge = document.getElementById("filter-badge");
    if (badge) {
        let count = 0;
        if (genderVal !== "all")   count++;
        if (sortVal !== "default") count++;
        if (tagVal !== "all")      count++;
        badge.textContent = count;
        badge.style.display = count > 0 ? "inline-flex" : "none";
    }

    saveFilters();
}

async function loadMasters() {
    if (!mastersGrid) return;
    try {
        const response = await fetch('/api/masters');
        const data = await response.json();
        masters = data;
        restoreFilters();
        applyFilters();
    } catch (err) {
        console.error("Ошибка загрузки мастеров:", err);
        mastersGrid.innerHTML = "<p>Не удалось загрузить мастеров</p>";
    }
}

if (mastersGrid) {
    loadMasters();

    const searchInput = document.getElementById("master-search");
    if (searchInput) searchInput.addEventListener("input", applyFilters);

    const filterBtn   = document.getElementById("filter-btn");
    const filterModal = document.getElementById("filter-modal");
    const filterClose = document.getElementById("filter-modal-close");
    const filterApply = document.getElementById("filter-apply");
    const filterReset = document.getElementById("filter-reset");

    if (filterBtn)   filterBtn.addEventListener("click",  () => filterModal.classList.add("open"));
    if (filterClose) filterClose.addEventListener("click", () => filterModal.classList.remove("open"));
    if (filterModal) filterModal.addEventListener("click", e => { if (e.target === filterModal) filterModal.classList.remove("open"); });

    if (filterApply) filterApply.addEventListener("click", () => {
        applyFilters();
        filterModal.classList.remove("open");
    });

    if (filterReset) filterReset.addEventListener("click", () => {
        document.querySelectorAll('input[name="f-gender"]').forEach(r => r.checked = r.value === "all");
        document.querySelectorAll('input[name="f-sort"]').forEach(r => r.checked = r.value === "default");
        document.querySelectorAll('input[name="f-tag"]').forEach(r => r.checked = r.value === "all");
        const si = document.getElementById("master-search");
        if (si) si.value = "";
        applyFilters();
        lsRemove("sw_filters");
    });

    document.querySelectorAll(".acc-head").forEach(head => {
        head.addEventListener("click", () => head.closest(".acc-item").classList.toggle("open"));
    });
}


async function loadServices() {
    const servicesList = document.querySelector("#services ul");
    if (!servicesList) return;
    try {
        const response = await fetch('/api/services');
        const data = await response.json();
        servicesList.innerHTML = '';

        data.forEach(service => {
            const li    = document.createElement("li");
            const info  = document.createElement("div");
            const title = document.createElement("h3");
            const desc  = document.createElement("p");
            const price = document.createElement("span");

            title.textContent = service.title;
            desc.textContent  = service.desc || service.duration || "";
            price.textContent = service.price ? `от ${service.price} тг` : "";

            info.append(title, desc);
            li.append(info, price);

            li.addEventListener("mouseenter", () => li.classList.add("hovered"));
            li.addEventListener("mouseleave", () => li.classList.remove("hovered"));

            servicesList.append(li);
        });
    } catch (err) {
        console.error("Ошибка загрузки услуг:", err);
    }
}

loadServices();


const modal      = document.getElementById("modal");
const modalClose = document.getElementById("modal-close");
const modalName  = document.getElementById("modal-master-name");

function openModal(masterName) {
    if (!modal) return;
    if (modalName) modalName.textContent = "Записаться к " + masterName;
    modal.classList.add("open");
}
function closeModal() {
    if (modal) modal.classList.remove("open");
    const fm = document.getElementById("filter-modal");
    if (fm) fm.classList.remove("open");
}

if (modalClose) modalClose.addEventListener("click", closeModal);
if (modal) modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });


const burger     = document.querySelector(".burger");
const mobileMenu = document.querySelector(".mobile-menu");

if (burger && mobileMenu) {
    burger.addEventListener("click", () => mobileMenu.classList.toggle("open"));
    document.addEventListener("click", e => {
        if (!burger.contains(e.target) && !mobileMenu.contains(e.target)) {
            mobileMenu.classList.remove("open");
        }
    });
}


document.querySelectorAll('a[href*="#"]').forEach(link => {
    link.addEventListener("click", function(e) {
        const href      = this.getAttribute("href");
        const hashIndex = href.indexOf("#");
        if (hashIndex === -1) return;

        const hash     = href.slice(hashIndex);
        const pagePart = href.slice(0, hashIndex);
        const isCurrent = !pagePart || pagePart === window.location.pathname.split("/").pop();

        if (isCurrent) {
            const target = document.querySelector(hash);
            if (target) { e.preventDefault(); target.scrollIntoView({ behavior: "smooth" }); }
        }
    });
});


document.querySelectorAll('.service-card input[type="radio"]').forEach(radio => {
    radio.addEventListener("change", () => {
        document.querySelectorAll(".service-card").forEach(c => c.classList.remove("selected"));
        radio.closest(".service-card").classList.add("selected");
    });
});

function showError(input, message) {
    input.classList.add("input-error");
    let error = input.nextElementSibling;
    if (!error || !error.classList.contains("error-msg")) {
        error = document.createElement("span");
        error.classList.add("error-msg");
        input.after(error);
    }
    error.textContent = message;
}

function clearError(input) {
    input.classList.remove("input-error");
    const error = input.nextElementSibling;
    if (error && error.classList.contains("error-msg")) error.remove();
}

function isValidPhone(phone) {
    return /^\+7[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/.test(phone.trim());
}

const loginForm = document.getElementById("login-form");

if (loginForm) {
    const phoneInput    = document.getElementById("login-phone");
    const passwordInput = document.getElementById("login-password");

    phoneInput.addEventListener("input",    () => clearError(phoneInput));
    passwordInput.addEventListener("input", () => clearError(passwordInput));

    loginForm.addEventListener("submit", async e => {
        e.preventDefault();
        let valid = true;

        if (!phoneInput.value.trim()) {
            showError(phoneInput, "Введите номер телефона"); valid = false;
        } else if (!isValidPhone(phoneInput.value)) {
            showError(phoneInput, "Неверный формат телефона"); valid = false;
        } else {
            clearError(phoneInput);
        }

        if (!passwordInput.value) {
            showError(passwordInput, "Введите пароль"); valid = false;
        } else if (passwordInput.value.length < 6) {
            showError(passwordInput, "Пароль слишком короткий (минимум 6 символов)"); valid = false;
        } else {
            clearError(passwordInput);
        }

        if (!valid) return;

        const phone = phoneInput.value.trim();

        const response = await fetch('/api/users/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, password: passwordInput.value })
        });

        const data = await response.json();

        if (!response.ok) {
            showError(phoneInput, data.message);
            return;
        }

        lsSet("sw_current_user", { id: data.user.id, name: data.user.name, phone: data.user.phone, role: data.user.role });
        window.location.href = "../html/profile.html";
    });
}

const registerForm = document.getElementById("register-form");

if (registerForm) {
    const nameInput  = document.getElementById("reg-name");
    const phoneInput = document.getElementById("reg-phone");
    const pass1      = document.getElementById("reg-password");
    const pass2      = document.getElementById("reg-password2");

    [nameInput, phoneInput, pass1, pass2].forEach(input => {
        input.addEventListener("input", () => clearError(input));
    });

    registerForm.addEventListener("submit", async e => {
        e.preventDefault();
        let valid = true;

        if (!nameInput.value.trim()) {
            showError(nameInput, "Введите имя"); valid = false;
        } else if (nameInput.value.trim().length < 2) {
            showError(nameInput, "Имя слишком короткое"); valid = false;
        } else { clearError(nameInput); }

        if (!phoneInput.value.trim()) {
            showError(phoneInput, "Введите номер телефона"); valid = false;
        } else if (!isValidPhone(phoneInput.value)) {
            showError(phoneInput, "Неверный формат телефона"); valid = false;
        } else { clearError(phoneInput); }

        if (!pass1.value) {
            showError(pass1, "Введите пароль"); valid = false;
        } else if (pass1.value.length < 6) {
            showError(pass1, "Пароль слишком короткий (минимум 6 символов)"); valid = false;
        } else { clearError(pass1); }

        if (!pass2.value) {
            showError(pass2, "Повторите пароль"); valid = false;
        } else if (pass1.value !== pass2.value) {
            showError(pass2, "Пароли не совпадают"); valid = false;
        } else { clearError(pass2); }

        if (!valid) return;

        const phone = phoneInput.value.trim();

        const response = await fetch('/api/users/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: nameInput.value.trim(), phone, password: pass1.value })
        });

        const data = await response.json();

        if (!response.ok) {
            showError(phoneInput, data.message);
            return;
        }

        lsSet("sw_current_user", { id: data.userId, name: nameInput.value.trim(), phone });
        window.location.href = "../html/profile.html";
    });
}

const profileSection = document.getElementById("profile");

if (profileSection) {
    const user = getCurrentUser();

    if (!user) {
        window.location.href = "login.html";
    } else {
        const nameEl  = document.querySelector("#profile-header h1");
        const phoneEl = document.querySelector("#user-info p:last-of-type");
        const imgEl   = document.querySelector("#profile-header img");

        if (nameEl)  nameEl.textContent  = user.name;
        if (phoneEl) phoneEl.textContent = user.phone;
        const savedAvatar = lsGet("sw_avatar_" + user.id);
if (imgEl) {
    imgEl.src = savedAvatar || "../img/user-avatar.jpg";
    imgEl.style.cursor = "pointer";
    imgEl.title = "Нажмите чтобы сменить фото";
    imgEl.addEventListener("click", () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.addEventListener("change", () => {
            const file = input.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                imgEl.src = e.target.result;
                lsSet("sw_avatar_" + user.id, e.target.result);
            };
            reader.readAsDataURL(file);
        });
        input.click();
    });
}

        // Загружаем записи пользователя из API
        async function loadUserBookings() {
            try {
                const res = await fetch(`/api/bookings/user/${user.id}`);
                if (!res.ok) return;
                const bookings = await res.json();
                const appointmentsDiv = document.getElementById('appointments');
                if (!appointmentsDiv) return;

                appointmentsDiv.innerHTML = '<h2>Мои записи</h2>';

                if (bookings.length === 0) {
                    appointmentsDiv.innerHTML += '<p style="color:#888;font-size:14px;">У вас пока нет записей</p>';
                    return;
                }

                bookings.forEach(b => {
    const item = document.createElement('div');
    item.innerHTML = `
        <div>
            <h3>${b.service_title}</h3>
            <p>${b.master_name} · ${b.date}, ${b.time}</p>
        </div>
        <div>
            <span>${b.status === 'active' ? 'Активна' : b.status === 'cancelled' ? 'Отменена' : 'Завершена'}</span>
            ${b.status === 'active' ? `<button class="cancel-btn" data-id="${b.id}">Отменить</button>` : ''}
        </div>
    `;
    appointmentsDiv.append(item);
});

appointmentsDiv.querySelectorAll('.cancel-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
        const id = btn.dataset.id;
        const res = await fetch(`/api/bookings/${id}/cancel`, { method: 'PUT' });
        if (res.ok) {
            alert('Запись отменена');
            loadUserBookings();
        }
    });
});
            } catch(err) {
                console.error('Ошибка загрузки записей:', err);
            }
        }

        loadUserBookings();

        const favs = getFavorites();
        const favSection = document.createElement("div");
        favSection.id = "fav-masters";
        favSection.innerHTML = `<h2>Избранные мастера</h2>`;

        if (favs.length === 0) {
            favSection.innerHTML += `<p style="font-size:14px;color:#888;">Вы ещё не добавили мастеров в избранное</p>`;
        } else {
            const ul = document.createElement("ul");
            ul.style.cssText = "list-style:none;display:flex;flex-direction:column;gap:8px;";
            favs.forEach(name => {
                const li = document.createElement("li");
                li.style.cssText = "padding:10px 16px;background:#fff8ee;border-radius:8px;font-size:14px;border:1px solid #e0d8cc;";
                li.textContent = "★ " + name;
                ul.append(li);
            });
            favSection.append(ul);
        }

        const profileBody = document.getElementById("profile-body");
        if (profileBody) {
            const leftCol = profileBody.querySelector("div:first-child");
            if (leftCol) leftCol.append(favSection);
        }
    }
}


const bookingSection = document.getElementById('booking');

if (bookingSection) {
    let currentStep = 1;
    let selectedService = null;
    let selectedMaster = null;
    let selectedDate = null;
    let selectedTime = null;

    function goToStep(step) {
        document.querySelectorAll('.step-content').forEach(el => el.style.display = 'none');
        document.getElementById('step-' + step).style.display = 'block';
        document.querySelectorAll('#steps .step').forEach((el, i) => {
            el.classList.toggle('active', i + 1 === step);
        });
        currentStep = step;
    }

    // Клик по шагам — только назад
    document.querySelectorAll('#steps .step').forEach((el, i) => {
        el.addEventListener('click', () => {
            if (i + 1 < currentStep) goToStep(i + 1);
        });
    });

    document.querySelectorAll('.btn-next').forEach(btn => {
        btn.addEventListener('click', () => {
            if (currentStep === 1) {
                const selected = document.querySelector('input[name="service"]:checked');
                if (!selected) { alert('Выберите услугу'); return; }
                selectedService = selected.value;
                goToStep(2);
                loadBookingMasters();
            } else if (currentStep === 2) {
                if (!selectedMaster) { alert('Выберите мастера'); return; }
                goToStep(3);
            } else if (currentStep === 3) {
                selectedDate = document.getElementById('booking-date').value;
                if (!selectedDate) { alert('Выберите дату'); return; }
                if (!selectedTime) { alert('Выберите время'); return; }
                fillSummary();
                goToStep(4);
            }
        });
    });

    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', () => goToStep(currentStep - 1));
    });

    document.querySelectorAll('.time-slot').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.time-slot').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedTime = btn.dataset.time;
        });
    });

    async function loadBookingMasters() {
        const grid = document.getElementById('booking-masters');
        grid.innerHTML = '<p>Загрузка...</p>';
        const res = await fetch('/api/masters');
        const data = await res.json();
        grid.innerHTML = '';
        data.forEach(master => {
            const label = document.createElement('label');
            label.className = 'service-card';
            label.innerHTML = `
                <input type="radio" name="master" value="${master.id}">
                <div class="card-content"><h3>${master.name}</h3><p>Опыт: ${master.experience} лет</p></div>
            `;
            label.querySelector('input').addEventListener('change', () => {
                selectedMaster = master;
                document.querySelectorAll('#booking-masters .service-card').forEach(c => c.classList.remove('selected'));
                label.classList.add('selected');
            });
            grid.append(label);
        });
    }

    function fillSummary() {
        const serviceLabel = document.querySelector('input[name="service"]:checked').closest('label').querySelector('h3').textContent;
        document.getElementById('summary-service').textContent = serviceLabel;
        document.getElementById('summary-master').textContent = selectedMaster.name;
        document.getElementById('summary-date').textContent = selectedDate;
        document.getElementById('summary-time').textContent = selectedTime;
    }

    const confirmBtn = document.getElementById('btn-confirm');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', async () => {
            const user = getCurrentUser();
            if (!user) { alert('Войдите в аккаунт'); window.location.href = 'login.html'; return; }

            const res = await fetch('/api/bookings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: user.id,
                    master_id: selectedMaster.id,
                    service_id: parseInt(selectedService),
                    date: selectedDate,
                    time: selectedTime
                })
            });

            if (res.ok) {
                alert('Запись успешно создана!');
                window.location.href = 'profile.html';
            } else {
                const err = await res.json();
                alert('Ошибка: ' + err.message);
            }
        });
    }
}

const adminSection = document.getElementById('admin');

if (adminSection) {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
        window.location.href = 'profile.html';
    }

    const masterModal  = document.getElementById('master-modal');
    const serviceModal = document.getElementById('service-modal');

    document.getElementById('master-modal-close').addEventListener('click', () => masterModal.classList.remove('open'));
    document.getElementById('service-modal-close').addEventListener('click', () => serviceModal.classList.remove('open'));
    masterModal.addEventListener('click', e => { if (e.target === masterModal) masterModal.classList.remove('open'); });
    serviceModal.addEventListener('click', e => { if (e.target === serviceModal) serviceModal.classList.remove('open'); });

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
            btn.classList.add('active');
            document.getElementById('tab-' + btn.dataset.tab).style.display = 'block';
        });
    });

    async function loadMastersTable() {
        const res = await fetch('/api/masters');
        const data = await res.json();
        const tbody = document.getElementById('masters-tbody');
        tbody.innerHTML = '';
        data.forEach(m => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${m.id}</td>
                <td>${m.name}</td>
                <td>${m.gender === 'female' ? 'Женский' : 'Мужской'}</td>
                <td>${m.experience} лет</td>
                <td>${m.role || '—'}</td>
                <td>${m.photo || '—'}</td>
                <td>
                    <button class="btn-edit">✏️</button>
                    <button class="btn-delete">🗑</button>
                </td>
            `;
            tr.querySelector('.btn-edit').addEventListener('click', () => openMasterModal(m));
            tr.querySelector('.btn-delete').addEventListener('click', () => deleteMaster(m.id));
            tbody.append(tr);
        });
    }

    function openMasterModal(master = null) {
        document.getElementById('master-modal-title').textContent = master ? 'Редактировать мастера' : 'Добавить мастера';
        document.getElementById('master-id').value         = master ? master.id : '';
        document.getElementById('master-name').value       = master ? master.name : '';
        document.getElementById('master-gender').value     = master ? master.gender : 'female';
        document.getElementById('master-experience').value = master ? master.experience : '';
        document.getElementById('master-role').value       = master ? master.role || '' : '';
        document.getElementById('master-photo').value      = master ? master.photo || '' : '';
        document.getElementById('master-desc').value       = master ? master.desc || '' : '';
        masterModal.classList.add('open');
    }

    document.getElementById('add-master-btn').addEventListener('click', () => openMasterModal());

    document.getElementById('master-save-btn').addEventListener('click', async () => {
        const id         = document.getElementById('master-id').value;
        const name       = document.getElementById('master-name').value.trim();
        const gender     = document.getElementById('master-gender').value;
        const experience = parseInt(document.getElementById('master-experience').value);
        const role       = document.getElementById('master-role').value.trim();
        const photo      = document.getElementById('master-photo').value.trim();
        const desc       = document.getElementById('master-desc').value.trim();

        if (!name || !experience) { alert('Заполните имя и опыт'); return; }

        const method = id ? 'PUT' : 'POST';
        const url    = id ? `/api/masters/${id}` : '/api/masters';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json', 'x-role': user.role },
            body: JSON.stringify({ name, gender, experience, role, photo, img: `../img/masters/${photo}`, desc })
        });

        if (res.ok) {
            masterModal.classList.remove('open');
            loadMastersTable();
        } else {
            alert('Ошибка сохранения');
        }
    });

    async function deleteMaster(id) {
        if (!confirm('Удалить мастера?')) return;
        const res = await fetch(`/api/masters/${id}`, {
            method: 'DELETE',
            headers: { 'x-role': user.role }
        });
        if (res.ok) loadMastersTable();
        else alert('Ошибка удаления');
    }

    async function loadServicesTable() {
        const res = await fetch('/api/services');
        const data = await res.json();
        const tbody = document.getElementById('services-tbody');
        tbody.innerHTML = '';
        data.forEach(s => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${s.id}</td>
                <td>${s.title}</td>
                <td>${s.price} тг</td>
                <td>${s.duration}</td>
                <td>
                    <button class="btn-edit">✏️</button>
                    <button class="btn-delete">🗑</button>
                </td>
            `;
            tr.querySelector('.btn-edit').addEventListener('click', () => openServiceModal(s));
            tr.querySelector('.btn-delete').addEventListener('click', () => deleteService(s.id));
            tbody.append(tr);
        });
    }

    function openServiceModal(service = null) {
        document.getElementById('service-modal-title').textContent = service ? 'Редактировать услугу' : 'Добавить услугу';
        document.getElementById('service-id').value       = service ? service.id : '';
        document.getElementById('service-title').value    = service ? service.title : '';
        document.getElementById('service-price').value    = service ? service.price : '';
        document.getElementById('service-duration').value = service ? service.duration : '';
        document.getElementById('service-desc').value     = service ? service.desc || '' : '';
        serviceModal.classList.add('open');
    }

    document.getElementById('add-service-btn').addEventListener('click', () => openServiceModal());

    document.getElementById('service-save-btn').addEventListener('click', async () => {
        const id       = document.getElementById('service-id').value;
        const title    = document.getElementById('service-title').value.trim();
        const price    = parseInt(document.getElementById('service-price').value);
        const duration = document.getElementById('service-duration').value.trim();
        const desc     = document.getElementById('service-desc').value.trim();

        if (!title || !price || !duration) { alert('Заполните все поля'); return; }

        const method = id ? 'PUT' : 'POST';
        const url    = id ? `/api/services/${id}` : '/api/services';

        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, price, duration, desc })
        });

        if (res.ok) {
            serviceModal.classList.remove('open');
            loadServicesTable();
        } else {
            alert('Ошибка сохранения');
        }
    });

    async function deleteService(id) {
        if (!confirm('Удалить услугу?')) return;
        const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
        if (res.ok) loadServicesTable();
        else alert('Ошибка удаления');
    }

    loadMastersTable();
    loadServicesTable();
}
updateHeader();