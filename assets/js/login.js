/*
 * login.js - the login page, route #/login (P2)
 */
Views.login = {
    render(container) {
        container.innerHTML = `
            <section class="login">
                <h1>Login</h1>
                <form id="login-form" novalidate>
                    <label class="sr-only" for="login-email">Email address</label>
                    <input type="email" id="login-email" name="email"
                           placeholder="Email address" autocomplete="username">

                    <label class="sr-only" for="login-password">Password</label>
                    <input type="password" id="login-password" name="password"
                           placeholder="Password" autocomplete="current-password">

                    <button type="submit" class="btn">Login</button>
                </form>
                <footer>Copyright &copy; ${new Date().getFullYear()} Dolphin CRM</footer>
            </section>`;

        const form = container.querySelector('#login-form');
        const button = form.querySelector('button');
        form.email.focus();

        form.addEventListener('submit', async event => {
            event.preventDefault();   // stops the normal submit, which would refresh the page

            // Quick check in the browser. login.php still does the real check.
            const errors = [];
            if (!/^\S+@\S+\.\S+$/.test(form.email.value.trim())) {
                errors.push('Enter a valid email address.');
            }
            if (form.password.value === '') {
                errors.push('Enter your password.');
            }
            if (errors.length > 0) {
                showMessage(form, 'error', errors);
                return;
            }

            button.disabled = true;   // no double clicks while we wait
            const res = await api('api/login.php', {
                method: 'POST',
                body: new FormData(form)
            });

            if (res.success) {
                await App.loadSession();
                if (App.user) {
                    App.go('#/dashboard');
                    return;
                }
            }

            button.disabled = false;
            form.password.value = '';
            showMessage(form, 'error', res.success
                ? 'Your session could not be started. Please try again.'
                : res.message || 'Incorrect email or password.');
            form.password.focus();
        });
    }
};
