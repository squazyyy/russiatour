function isEmailValid(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showMessages(boxId, messages, good) {
    var box = document.getElementById(boxId);
    if (!box) return;

    box.innerHTML = '';
    box.className = good ? 'message-list good' : 'message-list';

    messages.forEach(function(message) {
        var p = document.createElement('p');
        p.textContent = message;
        if (good) p.className = 'good';
        box.appendChild(p);
    });
}

function clearMessages(boxId) {
    var box = document.getElementById(boxId);
    if (box) box.innerHTML = '';
}

function validateRegisterFields(email, login, password) {
    var errors = [];

    if (!isEmailValid(email)) {
        errors.push('Введите корректную почту.');
    }

    if (login.length < 5) {
        errors.push('Логин должен быть не менее 5 символов.');
    }

    if (password.length < 8) {
        errors.push('Пароль должен быть не менее 8 символов.');
    }

    return errors;
}

function validateLoginFields(login, password) {
    var errors = [];

    if (login.length === 0) {
        errors.push('Введите логин.');
    }

    if (password.length === 0) {
        errors.push('Введите пароль.');
    }

    return errors;
}

function sendForm(url, form) {
    return fetch(url, {
        method: 'POST',
        body: new FormData(form),
        credentials: 'same-origin'
    }).then(function(response) {
        return response.json();
    });
}

function initAuthSwitch() {
    var loginBtn = document.getElementById('showLogin');
    var registerBtn = document.getElementById('showRegister');
    var loginForm = document.getElementById('loginForm');
    var registerForm = document.getElementById('registerForm');

    if (!loginBtn || !registerBtn || !loginForm || !registerForm) return;

    function showLogin() {
        loginBtn.classList.add('active');
        registerBtn.classList.remove('active');
        loginForm.classList.remove('hidden');
        registerForm.classList.add('hidden');
        clearMessages('loginMessages');
        clearMessages('registerMessages');
    }

    function showRegister() {
        registerBtn.classList.add('active');
        loginBtn.classList.remove('active');
        registerForm.classList.remove('hidden');
        loginForm.classList.add('hidden');
        clearMessages('loginMessages');
        clearMessages('registerMessages');
    }

    loginBtn.addEventListener('click', showLogin);
    registerBtn.addEventListener('click', showRegister);
}

function initRegisterForm() {
    var form = document.getElementById('registerForm');
    if (!form) return;

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        var email = document.getElementById('regEmail').value.trim();
        var login = document.getElementById('regLogin').value.trim();
        var password = document.getElementById('regPassword').value;
        var errors = validateRegisterFields(email, login, password);

        if (errors.length > 0) {
            showMessages('registerMessages', errors, false);
            return;
        }

        sendForm('php/register.php', form).then(function(data) {
            if (data.success) {
                window.location.href = 'profile.html';
            } else {
                showMessages('registerMessages', data.errors || ['Ошибка регистрации.'], false);
            }
        }).catch(function() {
            showMessages('registerMessages', ['Не удалось выполнить запрос. Проверьте запуск сайта через локальный сервер.'], false);
        });
    });
}

function initLoginForm() {
    var form = document.getElementById('loginForm');
    if (!form) return;

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        var login = document.getElementById('loginName').value.trim();
        var password = document.getElementById('loginPassword').value;
        var errors = validateLoginFields(login, password);

        if (errors.length > 0) {
            showMessages('loginMessages', errors, false);
            return;
        }

        sendForm('php/login.php', form).then(function(data) {
            if (data.success) {
                window.location.href = 'profile.html';
            } else {
                showMessages('loginMessages', data.errors || ['Ошибка входа.'], false);
            }
        }).catch(function() {
            showMessages('loginMessages', ['Не удалось выполнить запрос. Проверьте запуск сайта через локальный сервер.'], false);
        });
    });
}

function showContactMessage() {
    var name = document.getElementById('contactName').value.trim();
    var email = document.getElementById('contactEmail').value.trim();
    var text = document.getElementById('contactText').value.trim();
    var errors = [];

    if (name.length < 2) {
        errors.push('Введите имя.');
    }

    if (!isEmailValid(email)) {
        errors.push('Введите корректную почту.');
    }

    if (text.length < 10) {
        errors.push('Сообщение должно быть не короче 10 символов.');
    }

    if (errors.length > 0) {
        showMessages('contactMessages', errors, false);
        return false;
    }

    showMessages('contactMessages', ['Сообщение отправлено. Мы свяжемся с вами по указанной почте.'], true);
    document.getElementById('contactName').value = '';
    document.getElementById('contactEmail').value = '';
    document.getElementById('contactText').value = '';
    return false;
}

function updateAuthLinks() {
    var authLinks = document.querySelectorAll('[data-auth-link]');
    var logoutLinks = document.querySelectorAll('[data-logout-link]');

    fetch('php/session.php', { credentials: 'same-origin' })
        .then(function(response) { return response.json(); })
        .then(function(data) {
            authLinks.forEach(function(link) {
                link.textContent = data.loggedIn ? 'Профиль' : 'Вход / Регистрация';
                link.href = data.loggedIn ? 'profile.html' : 'auth.html';
            });

            logoutLinks.forEach(function(link) {
                link.style.display = data.loggedIn ? 'inline-block' : 'none';
            });

            if (document.body.dataset.page === 'profile') {
                renderProfile(data);
            }
        })
        .catch(function() {
            if (document.body.dataset.page === 'profile') {
                renderProfile({ loggedIn: false });
            }
        });
}

function renderProfile(data) {
    var profileContent = document.getElementById('profileContent');
    if (!profileContent) return;

    if (!data.loggedIn || !data.user) {
        profileContent.innerHTML = '<div class="empty-state"><h2>Вы не вошли в аккаунт</h2><p>Чтобы увидеть профиль, нужно авторизоваться или зарегистрироваться.</p><a class="btn" href="auth.html">Перейти ко входу</a></div>';
        return;
    }

    profileContent.innerHTML = '' +
        '<div class="profile-card">' +
            '<div class="avatar">👤</div>' +
            '<div>' +
                '<h2>' + escapeHtml(data.user.login) + '</h2>' +
                '<p><strong>Email:</strong> ' + escapeHtml(data.user.email) + '</p>' +
                '<p><strong>Дата регистрации:</strong> ' + escapeHtml(data.user.createdAt || 'не указана') + '</p>' +
                '<a class="btn" href="#" data-logout-link>Выйти из профиля</a>' +
            '</div>' +
        '</div>';

    initLogoutLinks();
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function initLogoutLinks() {
    document.querySelectorAll('[data-logout-link]').forEach(function(link) {
        if (link.dataset.ready === 'true') return;
        link.dataset.ready = 'true';

        link.addEventListener('click', function(event) {
            event.preventDefault();
            fetch('php/logout.php', {
                method: 'POST',
                credentials: 'same-origin'
            }).then(function() {
                window.location.href = 'index.html';
            }).catch(function() {
                window.location.href = 'index.html';
            });
        });
    });
}

document.addEventListener('DOMContentLoaded', function() {
    initAuthSwitch();
    initRegisterForm();
    initLoginForm();
    initLogoutLinks();
    updateAuthLinks();
});
