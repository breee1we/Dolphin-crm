/*
 * app.js - router and shared helpers (P2)
 *
 * HOW TO ADD A PAGE
 *   In your own file, add a view. The name must match the ROUTES table below.
 *
 *     Views.users = {
 *         render(container, params) {
 *             container.innerHTML = '<h1>Users</h1>';
 *         }
 *     };
 *
 *   container  an empty <div> for your page. Always draw inside it and look
 *              things up with container.querySelector(), not document.
 *   params     values from the URL. For #/contact/5 it is { id: '5' }.
 *   render can also be async.
 *
 * HELPERS EVERYONE CAN USE
 *   api(url, options)                  Calls a PHP file and gives back its JSON.
 *       const res = await api('api/users_list.php');
 *       const res = await api('api/users_add.php',
 *                             { method: 'POST', body: new FormData(form) });
 *       It never throws. If something breaks you get success: false.
 *
 *   showMessage(container, type, text) Shows a banner at the top of container.
 *       type is 'success' or 'error'. text is a string or an array of strings:
 *       showMessage(container, 'error', res.errors);
 *
 *   esc(text)                          Makes text safe to put inside innerHTML.
 *
 *   App.user                           { id, name, role }, or null if logged out.
 *   App.go('#/dashboard')              Moves to another page.
 */

window.Views = {};

window.App = {
    user: null,

    // Asks PHP who is logged in and saves the answer in App.user.
    async loadSession() {
        const res = await api('api/session.php');
        const data = res.data || {};
        const user = data.user || data;   // works for data.user or plain data

        if (res.success && data.logged_in !== false && user.id) {
            App.user = { id: Number(user.id), name: user.name, role: user.role };
        } else {
            App.user = null;
        }
        return res;
    },

    go(hash) {
        if (location.hash === hash) {
            router();                // same hash, so hashchange would not fire
        } else {
            location.hash = hash;    // fires hashchange, which runs router()
        }
    }
};

/* ---------- Shared helpers ---------- */

async function api(url, options = {}) {
    let response;
    let result;

    try {
        response = await fetch(url, { cache: 'no-store', ...options });
        result = await response.json();
    } catch (err) {
        // No connection, or PHP printed something that is not JSON.
        console.error('api() failed for ' + url, err);
        return {
            success: false,
            message: 'Could not get a proper reply from the server. Please try again.',
            data: null,
            errors: [],
            failed: true
        };
    }

    // The session ended while the person was using the app.
    if (response.status === 401 && App.user) {
        App.user = null;
        App.go('#/login');
    }
    return result;
}

function showMessage(container, type, text) {
    const old = container.querySelector('.msg');
    if (old) old.remove();

    const box = document.createElement('div');
    box.className = 'msg ' + (type === 'success' ? 'msg-success' : 'msg-error');
    box.setAttribute('role', type === 'success' ? 'status' : 'alert');

    if (Array.isArray(text) && text.length > 1) {
        const list = document.createElement('ul');
        text.forEach(line => {
            const item = document.createElement('li');
            item.textContent = line;
            list.appendChild(item);
        });
        box.appendChild(list);
    } else {
        box.textContent = Array.isArray(text) ? (text[0] || 'Something went wrong.') : text;
    }
    container.prepend(box);
}

function esc(text) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(text ?? '').replace(/[&<>"']/g, ch => map[ch]);
}

/* ---------- Router ---------- */

// The part after "#/" -> which view draws it
const ROUTES = {
    'login':       { view: 'login',      title: 'Login' },
    'dashboard':   { view: 'dashboard',  title: 'Dashboard' },
    'new-contact': { view: 'newContact', title: 'New Contact' },
    'users':       { view: 'users',      title: 'Users',    adminOnly: true },
    'new-user':    { view: 'newUser',    title: 'New User', adminOnly: true },
    'contact':     { view: 'contact',    title: 'Contact',  needsId: true }
};

async function router() {
    // '#/contact/5' -> name 'contact', id '5'
    const [name, id] = location.hash.replace(/^#\/?/, '').split('/');

    // Logged out: only the login page. Logged in: no need for the login page.
    if (!App.user && name !== 'login') return App.go('#/login');
    if (App.user && (name === 'login' || name === '')) return App.go('#/dashboard');

    updateSidebar(name);

    // Each page gets a new <div>. If a slow request from the previous page
    // finishes late, it draws into the old div and can't mess up this one.
    const container = document.createElement('div');
    document.getElementById('content').replaceChildren(container);
    window.scrollTo(0, 0);

    const route = Object.hasOwn(ROUTES, name) ? ROUTES[name] : null;
    document.title = (route ? route.title : 'Not found') + ' | Dolphin CRM';

    if (!route || (route.needsId && !/^\d+$/.test(id || ''))) {
        return showNotice(container, 'Page not found', 'There is nothing at this address.');
    }
    // This only hides the page. The real protection is require_admin() in PHP.
    if (route.adminOnly && App.user.role !== 'Admin') {
        return showNotice(container, 'Admins only', 'You do not have access to this page.');
    }

    const view = Views[route.view];
    if (!view) {
        return showNotice(container, route.title, 'Coming soon.');
    }

    try {
        await view.render(container, route.needsId ? { id } : {});
    } catch (err) {
        console.error('Error in Views.' + route.view, err);
        showMessage(container, 'error', 'Something went wrong while loading this page.');
    }
}

function updateSidebar(currentName) {
    document.getElementById('sidebar').hidden = !App.user;
    document.getElementById('nav-users').hidden = !App.user || App.user.role !== 'Admin';

    document.querySelectorAll('#sidebar a').forEach(link => {
        if (link.getAttribute('href') === '#/' + currentName) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

function showNotice(container, heading, text) {
    container.innerHTML =
        `<h1>${esc(heading)}</h1><div class="card"><p>${esc(text)}</p></div>`;
}

/* ---------- Logout and start-up ---------- */

async function logout() {
    const res = await api('api/logout.php');
    if (res.failed) {
        showMessage(document.getElementById('content'), 'error', 'Could not log out. Please try again.');
        return;
    }
    App.user = null;
    App.go('#/login');
}

async function start() {
    document.getElementById('logout-btn').addEventListener('click', logout);

    const res = await App.loadSession();
    if (!App.user) {
        history.replaceState(null, '', '#/login');   // go to login before the first draw
    }
    window.addEventListener('hashchange', router);
    router();

    if (res.failed) {
        showMessage(document.getElementById('content'), 'error', res.message);
    }
}

// Runs after every script has loaded, so all the Views exist by then.
document.addEventListener('DOMContentLoaded', start);
