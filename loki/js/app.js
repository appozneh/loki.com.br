// State Management
const state = {
    currentUser: null,
    transactions: [],
    clients: [],
    theme: 'dark'
};

// DOM Elements
const app = document.getElementById('app');

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    console.log('Loki Gestão Financeira Initialized');
    loadState();
    render();
});

function loadState() {
    const savedUser = localStorage.getItem('loki_user');
    if (savedUser) {
        state.currentUser = JSON.parse(savedUser);
    }

    const savedTransactions = localStorage.getItem('loki_transactions');
    if (savedTransactions) {
        state.transactions = JSON.parse(savedTransactions);
    }

    const savedClients = localStorage.getItem('loki_clients');
    if (savedClients) {
        state.clients = JSON.parse(savedClients);
    }

    const savedTheme = localStorage.getItem('loki_theme');
    if (savedTheme) {
        state.theme = savedTheme;
    }
    applyTheme(state.theme);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);

    // Update CSS variables based on theme
    if (theme === 'light') {
        document.documentElement.style.setProperty('--bg-color', '#f0f2f5');
        document.documentElement.style.setProperty('--text-primary', '#1a202c');
        document.documentElement.style.setProperty('--text-secondary', '#4a5568');
        document.documentElement.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.9)');
        document.documentElement.style.setProperty('--glass-border', 'rgba(0, 0, 0, 0.1)');
        document.documentElement.style.setProperty('--glass-shadow', '0 8px 32px 0 rgba(31, 38, 135, 0.1)');
    } else {
        document.documentElement.style.setProperty('--bg-color', '#0C1F17');
        document.documentElement.style.setProperty('--text-primary', '#ffffff');
        document.documentElement.style.setProperty('--text-secondary', '#a0aec0');
        document.documentElement.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.05)');
        document.documentElement.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.1)');
        document.documentElement.style.setProperty('--glass-shadow', '0 8px 32px 0 rgba(0, 0, 0, 0.37)');
    }
}

function render() {
    if (!state.currentUser) {
        renderAuth();
    } else {
        renderDashboard();
    }
}

// Auth Logic
function login(email, password) {
    const users = JSON.parse(localStorage.getItem('loki_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        state.currentUser = user;
        localStorage.setItem('loki_user', JSON.stringify(user));
        render();
        return true;
    }
    return false;
}

function register(name, email, password) {
    const users = JSON.parse(localStorage.getItem('loki_users') || '[]');

    if (users.find(u => u.email === email)) {
        alert('Email já cadastrado!');
        return false;
    }

    const newUser = {
        id: Date.now().toString(),
        name,
        email,
        password, // In a real app, hash this!
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    localStorage.setItem('loki_users', JSON.stringify(users));

    // Auto login after register
    state.currentUser = newUser;
    localStorage.setItem('loki_user', JSON.stringify(newUser));
    render();
    return true;
}

function logout() {
    state.currentUser = null;
    localStorage.removeItem('loki_user');
    render();
}

// Render Functions
function renderAuth(view = 'login') {
    const html = `
        <div class="auth-container flex-center">
            <div class="glass auth-box">
                <div class="text-center mb-4">
                    <div style="display: flex; justify-content: center; margin-bottom: 1.5rem;">
                        <img src="assets/logo.png" alt="Loki Logo" class="logo-login" style="max-width: 100px;">
                    </div>
                    <p class="text-secondary">Gestão Financeira Inteligente</p>
                </div>

                ${view === 'login' ? renderLoginForm() : renderRegisterForm()}
            </div>
        </div>
    `;
    app.innerHTML = html;

    // Add Event Listeners
    if (view === 'login') {
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const email = e.target.email.value;
            const password = e.target.password.value;
            if (!login(email, password)) {
                alert('Credenciais inválidas!');
            }
        });
        document.getElementById('showRegister').addEventListener('click', (e) => {
            e.preventDefault();
            renderAuth('register');
        });
    } else {
        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const name = e.target.name.value;
            const email = e.target.email.value;
            const password = e.target.password.value;
            register(name, email, password);
        });
        document.getElementById('showLogin').addEventListener('click', (e) => {
            e.preventDefault();
            renderAuth('login');
        });
    }
}

function renderLoginForm() {
    return `
        <form id="loginForm">
            <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" class="glass-input w-full" required placeholder="seu@email.com">
            </div>
            <div class="form-group">
                <label>Senha</label>
                <input type="password" name="password" class="glass-input w-full" required placeholder="******">
            </div>
            <button type="submit" class="btn-loki w-full mb-4">Entrar</button>
            <p class="text-center text-sm">
                Não tem conta? <a href="#" id="showRegister" class="text-accent">Cadastre-se</a>
            </p>
        </form>
    `;
}

function renderRegisterForm() {
    return `
        <form id="registerForm">
            <div class="form-group">
                <label>Nome</label>
                <input type="text" name="name" class="glass-input w-full" required placeholder="Seu Nome">
            </div>
            <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" class="glass-input w-full" required placeholder="seu@email.com">
            </div>
            <div class="form-group">
                <label>Senha</label>
                <input type="password" name="password" class="glass-input w-full" required placeholder="******">
            </div>
            <button type="submit" class="btn-loki w-full mb-4">Criar Conta</button>
            <p class="text-center text-sm">
                Já tem conta? <a href="#" id="showLogin" class="text-accent">Faça Login</a>
            </p>
        </form>
    `;
}

// Navigation
function navigateTo(view) {
    const views = {
        'dashboard': renderDashboard,
        'clients': renderClients,
        'finance': renderFinancial,
        'reports': renderReports,
        'invoice': renderInvoice,
        'settings': renderSettings
    };

    if (views[view]) {
        views[view]();
        updateActiveNavItem(view);
    }
}

function updateActiveNavItem(view) {
    document.querySelectorAll('.nav-links li').forEach(li => {
        li.classList.remove('active');
        if (li.dataset.view === view) {
            li.classList.add('active');
        }
    });
}

function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

// Render Sidebar
function renderSidebar(activeView) {
    return `
        <nav class="sidebar glass">
            <div class="logo mb-4" style="display: flex; align-items: center; gap: 0.75rem;">
                <img src="assets/logo.png" alt="Loki Logo" style="max-width: 50px;">
                <h2 class="logo-name" style="font-size: 1.5rem; margin: 0;">Loki</h2>
            </div>
            <ul class="nav-links">
                <li class="${activeView === 'dashboard' ? 'active' : ''}" onclick="navigateTo('dashboard')">
                    <i class="fas fa-home"></i> Dashboard
                </li>
                <li class="${activeView === 'finance' ? 'active' : ''}" onclick="navigateTo('finance')">
                    <i class="fas fa-wallet"></i> Financeiro
                </li>
                <li class="${activeView === 'clients' ? 'active' : ''}" onclick="navigateTo('clients')">
                    <i class="fas fa-users"></i> Clientes
                </li>
                <li class="${activeView === 'reports' ? 'active' : ''}" onclick="navigateTo('reports')">
                    <i class="fas fa-chart-pie"></i> Relatórios
                </li>
                <li class="${activeView === 'invoice' ? 'active' : ''}" onclick="navigateTo('invoice')">
                    <i class="fas fa-file-invoice"></i> Simulador NF
                </li>
                <li class="${activeView === 'settings' ? 'active' : ''}" onclick="navigateTo('settings')">
                    <i class="fas fa-cog"></i> Configurações
                </li>
            </ul>
            <div class="user-profile mt-auto">
                <div class="avatar">
                    ${state.currentUser.name.charAt(0)}
                </div>
                <div class="user-info">
                    <span>${state.currentUser.name}</span>
                    <small onclick="logout()" style="cursor:pointer; color: var(--verde-acentuado);">Sair</small>
                </div>
            </div>
        </nav>
    `;
}

// Dashboard Logic
function getDashboardData() {
    const transactions = state.transactions;
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => acc + Number(t.amount), 0);
    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => acc + Number(t.amount), 0);

    return {
        income,
        expense,
        total: income - expense
    };
}

function renderDashboard() {
    const data = getDashboardData();
    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('dashboard')}
            <main class="content">
                <header class="glass mb-4">
                    <h2>Dashboard</h2>
                </header>
                
                <div class="grid-cards mb-4">
                    <div class="glass card">
                        <h3>Receitas</h3>
                        <p class="text-success text-xl">${formatCurrency(data.income)}</p>
                    </div>
                    <div class="glass card">
                        <h3>Despesas</h3>
                        <p class="text-danger text-xl">${formatCurrency(data.expense)}</p>
                    </div>
                    <div class="glass card">
                        <h3>Saldo</h3>
                        <p class="text-xl" style="color: ${data.total >= 0 ? 'var(--verde-acentuado)' : 'var(--text-danger)'}">
                            ${formatCurrency(data.total)}
                        </p>
                    </div>
                </div>

                <div class="glass card">
                    <h3>Visão Geral</h3>
                    <div style="height: 300px;">
                        <canvas id="dashboardChart"></canvas>
                    </div>
                </div>
            </main>
        </div>
    `;

    setTimeout(renderDashboardChart, 100);
}

function renderDashboardChart() {
    const ctx = document.getElementById('dashboardChart').getContext('2d');

    // Get last 7 days
    const dates = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dates.push(d.toISOString().split('T')[0]);
    }

    const incomeData = dates.map(date => {
        return state.transactions
            .filter(t => t.date === date && t.type === 'income')
            .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const expenseData = dates.map(date => {
        return state.transactions
            .filter(t => t.date === date && t.type === 'expense')
            .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const isDark = state.theme === 'dark';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const textColor = isDark ? '#a0aec0' : '#4a5568';

    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dates.map(d => new Date(d).toLocaleDateString('pt-BR', { weekday: 'short' })),
            datasets: [
                {
                    label: 'Receitas',
                    data: incomeData,
                    backgroundColor: 'rgba(42, 255, 183, 0.5)',
                    borderColor: '#2AFFB7',
                    borderWidth: 1
                },
                {
                    label: 'Despesas',
                    data: expenseData,
                    backgroundColor: 'rgba(255, 85, 85, 0.5)',
                    borderColor: '#FF5555',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { labels: { color: textColor } }
            },
            scales: {
                y: {
                    grid: { color: gridColor },
                    ticks: { color: textColor }
                },
                x: {
                    grid: { color: gridColor },
                    ticks: { color: textColor }
                }
            }
        }
    });
}

// Financial Logic
function addTransaction(transaction) {
    state.transactions.push(transaction);
    saveTransactions();
    renderFinancial();
}

function deleteTransaction(id) {
    if (confirm('Tem certeza que deseja excluir?')) {
        state.transactions = state.transactions.filter(t => t.id !== id);
        saveTransactions();
        renderFinancial();
    }
}

function saveTransactions() {
    localStorage.setItem('loki_transactions', JSON.stringify(state.transactions));
}

// Render Financial
function renderFinancial() {
    const transactions = state.transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('finance')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Financeiro</h2>
                    <button class="btn-loki" onclick="showTransactionModal()">
                        <i class="fas fa-plus"></i> Nova Transação
                    </button>
                </header>

                <!-- Filters -->
                <div class="glass mb-4 p-4 flex-between" style="padding: 1rem;">
                    <div class="flex-center" style="gap: 1rem;">
                        <input type="text" id="search" placeholder="Buscar..." class="glass-input" onkeyup="filterTransactions()">
                        <select id="filterType" class="glass-input" onchange="filterTransactions()">
                            <option value="all">Todos</option>
                            <option value="income">Receitas</option>
                            <option value="expense">Despesas</option>
                        </select>
                    </div>
                </div>

                <!-- Table -->
                <div class="glass" style="overflow-x: auto;">
                    <table class="w-full">
                        <thead>
                            <tr>
                                <th>Data</th>
                                <th>Descrição</th>
                                <th>Categoria</th>
                                <th>Valor</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody id="transactionTableBody">
                            ${transactions.map(t => renderTransactionRow(t)).join('')}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
        ${renderTransactionModal()}
    `;
}

function renderTransactionRow(t) {
    return `
        <tr>
            <td>${new Date(t.date).toLocaleDateString('pt-BR')}</td>
            <td>${t.description}</td>
            <td><span class="badge badge-${t.type}">${t.category}</span></td>
            <td class="${t.type === 'income' ? 'text-success' : 'text-danger'}">
                ${formatCurrency(t.amount)}
            </td>
            <td>
                <button class="btn-icon" onclick="deleteTransaction('${t.id}')">
                    <i class="fas fa-trash text-danger"></i>
                </button>
            </td>
        </tr>
    `;
}

function renderTransactionModal() {
    return `
        <div id="transactionModal" class="modal hidden">
            <div class="modal-content glass">
                <div class="flex-between mb-4">
                    <h3>Nova Transação</h3>
                    <button class="btn-icon" onclick="closeTransactionModal()"><i class="fas fa-times"></i></button>
                </div>
                <form id="transactionForm" onsubmit="handleTransactionSubmit(event)">
                    <div class="form-group">
                        <label>Tipo</label>
                        <select name="type" class="glass-input w-full" required>
                            <option value="income">Receita</option>
                            <option value="expense">Despesa</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Descrição</label>
                        <input type="text" name="description" class="glass-input w-full" required>
                    </div>
                    <div class="form-group">
                        <label>Valor</label>
                        <input type="number" step="0.01" name="amount" class="glass-input w-full" required>
                    </div>
                    <div class="form-group">
                        <label>Categoria</label>
                        <input type="text" name="category" class="glass-input w-full" required>
                    </div>
                    <div class="form-group">
                        <label>Data</label>
                        <input type="date" name="date" class="glass-input w-full" required value="${new Date().toISOString().split('T')[0]}">
                    </div>
                    <button type="submit" class="btn-loki w-full">Salvar</button>
                </form>
            </div>
        </div>
    `;
}

// Modal & Form Handlers
window.showTransactionModal = () => {
    document.getElementById('transactionModal').classList.remove('hidden');
};

window.closeTransactionModal = () => {
    document.getElementById('transactionModal').classList.add('hidden');
};

window.handleTransactionSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const transaction = {
        id: Date.now().toString(),
        type: form.type.value,
        description: form.description.value,
        amount: Number(form.amount.value),
        category: form.category.value,
        date: form.date.value
    };

    addTransaction(transaction);
    closeTransactionModal();
};

window.filterTransactions = () => {
    const search = document.getElementById('search').value.toLowerCase();
    const type = document.getElementById('filterType').value;

    const filtered = state.transactions.filter(t => {
        const matchesSearch = t.description.toLowerCase().includes(search) || t.category.toLowerCase().includes(search);
        const matchesType = type === 'all' || t.type === type;
        return matchesSearch && matchesType;
    });

    const tbody = document.getElementById('transactionTableBody');
    tbody.innerHTML = filtered.map(t => renderTransactionRow(t)).join('');
};

// Reports Logic
function renderReports() {
    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('reports')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Relatórios</h2>
                    <button class="btn-loki" onclick="exportCSV()">
                        <i class="fas fa-download"></i> Exportar CSV
                    </button>
                </header>

                <div class="grid-cards mb-4">
                    <div class="glass card" style="grid-column: span 2;">
                        <h3>Fluxo Financeiro</h3>
                        <div style="height: 300px;">
                            <canvas id="financeChart"></canvas>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    `;

    setTimeout(renderChart, 100);
}

function renderChart() {
    const ctx = document.getElementById('financeChart').getContext('2d');

    // Group data by date
    const transactions = state.transactions.sort((a, b) => new Date(a.date) - new Date(b.date));
    const dates = [...new Set(transactions.map(t => t.date))];

    const incomeData = dates.map(date => {
        return transactions
            .filter(t => t.date === date && t.type === 'income')
            .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const expenseData = dates.map(date => {
        return transactions
            .filter(t => t.date === date && t.type === 'expense')
            .reduce((acc, t) => acc + Number(t.amount), 0);
    });

    const isDark = state.theme === 'dark';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
    const textColor = isDark ? '#a0aec0' : '#4a5568';

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: dates.map(d => new Date(d).toLocaleDateString('pt-BR')),
            datasets: [
                {
                    label: 'Receitas',
                    data: incomeData,
                    borderColor: '#2AFFB7',
                    backgroundColor: 'rgba(42, 255, 183, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Despesas',
                    data: expenseData,
                    borderColor: '#FF5555',
                    backgroundColor: 'rgba(255, 85, 85, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: textColor
                    }
                }
            },
            scales: {
                y: {
                    grid: {
                        color: gridColor
                    },
                    ticks: {
                        color: textColor
                    }
                },
                x: {
                    grid: {
                        color: gridColor
                    },
                    ticks: {
                        color: textColor
                    }
                }
            }
        }
    });
}

window.exportCSV = () => {
    const transactions = state.transactions;
    const headers = ['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor'];
    const csvContent = [
        headers.join(','),
        ...transactions.map(t => [
            t.date,
            `"${t.description}"`,
            `"${t.category}"`,
            t.type,
            t.amount
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'loki_financeiro.csv';
    link.click();
};

// Clients Logic
function addClient(client) {
    state.clients.push(client);
    saveClients();
    renderClients();
}

function deleteClient(id) {
    if (confirm('Tem certeza que deseja excluir este cliente?')) {
        state.clients = state.clients.filter(c => c.id !== id);
        saveClients();
        renderClients();
    }
}

function saveClients() {
    localStorage.setItem('loki_clients', JSON.stringify(state.clients));
}

function renderClients() {
    const clients = state.clients.sort((a, b) => a.name.localeCompare(b.name));

    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('clients')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Gestão de Clientes</h2>
                    <button class="btn-loki" onclick="showClientModal()">
                        <i class="fas fa-plus"></i> Novo Cliente
                    </button>
                </header>

                <div class="glass" style="overflow-x: auto;">
                    <table class="w-full">
                        <thead>
                            <tr>
                                <th>Nome / Razão Social</th>
                                <th>CPF / CNPJ</th>
                                <th>Email</th>
                                <th>Telefone</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${clients.length ? clients.map(c => `
                                <tr>
                                    <td>${c.name}</td>
                                    <td>${c.doc}</td>
                                    <td>${c.email || '-'}</td>
                                    <td>${c.phone || '-'}</td>
                                    <td>
                                        <button class="btn-icon" onclick="deleteClient('${c.id}')">
                                            <i class="fas fa-trash text-danger"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('') : '<tr><td colspan="5" class="text-center p-4">Nenhum cliente cadastrado.</td></tr>'}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
        ${renderClientModal()}
    `;
}

function renderClientModal() {
    return `
        <div id="clientModal" class="modal hidden">
            <div class="modal-content glass">
                <div class="flex-between mb-4">
                    <h3>Novo Cliente</h3>
                    <button class="btn-icon" onclick="closeClientModal()"><i class="fas fa-times"></i></button>
                </div>
                
                <div class="mb-4">
                    <label class="mb-2 block text-secondary">Tipo de Pessoa</label>
                    <div class="flex-center" style="gap: 1rem; justify-content: flex-start;">
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="radio" name="personType" value="pf" checked onchange="toggleClientType()"> Pessoa Física (CPF)
                        </label>
                        <label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer;">
                            <input type="radio" name="personType" value="pj" onchange="toggleClientType()"> Pessoa Jurídica (CNPJ)
                        </label>
                    </div>
                </div>

                <form id="clientForm" onsubmit="handleClientSubmit(event)">
                    <div class="form-group">
                        <label id="docLabel">CPF</label>
                        <div style="position: relative;">
                            <input type="text" name="doc" id="clientDoc" class="glass-input w-full" required oninput="applyDocMask(this)" onblur="checkDoc(this)">
                            <button type="button" onclick="checkDoc(document.getElementById('clientDoc'))" style="position: absolute; right: 10px; top: 10px; border: none; background: transparent; color: var(--verde-acentuado); cursor: pointer; font-size: 1.2rem;" title="Buscar Dados">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                        <small id="docFeedback" class="text-secondary" style="display: block; margin-top: 5px; min-height: 20px;"></small>
                    </div>

                    <div class="form-group">
                        <label>Nome Completo / Razão Social</label>
                        <input type="text" name="name" id="clientName" class="glass-input w-full" required>
                    </div>

                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" name="email" id="clientEmail" class="glass-input w-full">
                    </div>

                    <div class="form-group">
                        <label>Telefone</label>
                        <input type="text" name="phone" id="clientPhone" class="glass-input w-full" oninput="applyPhoneMask(this)">
                    </div>

                    <div class="form-group">
                        <label>Endereço</label>
                        <input type="text" name="address" id="clientAddress" class="glass-input w-full">
                    </div>

                    <button type="submit" class="btn-loki w-full">Salvar Cliente</button>
                </form>
            </div>
        </div>
    `;
}

window.showClientModal = () => {
    document.getElementById('clientModal').classList.remove('hidden');
    toggleClientType(); // Reset state
};

window.closeClientModal = () => {
    document.getElementById('clientModal').classList.add('hidden');
};

window.toggleClientType = () => {
    const type = document.querySelector('input[name="personType"]:checked').value;
    const docLabel = document.getElementById('docLabel');
    const docInput = document.getElementById('clientDoc');
    const docFeedback = document.getElementById('docFeedback');

    docInput.value = '';
    docFeedback.textContent = '';

    if (type === 'pf') {
        docLabel.textContent = 'CPF';
        docInput.placeholder = '000.000.000-00';
        docInput.maxLength = 14;
    } else {
        docLabel.textContent = 'CNPJ (Busca Automática)';
        docInput.placeholder = '00.000.000/0000-00';
        docInput.maxLength = 18;
    }
};

window.applyDocMask = (input) => {
    let value = input.value.replace(/\D/g, '');
    const type = document.querySelector('input[name="personType"]:checked').value;

    if (type === 'pf') {
        if (value.length > 11) value = value.slice(0, 11);
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d)/, '$1.$2');
        value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    } else {
        if (value.length > 14) value = value.slice(0, 14);
        value = value.replace(/^(\d{2})(\d)/, '$1.$2');
        value = value.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
        value = value.replace(/\.(\d{3})(\d)/, '.$1/$2');
        value = value.replace(/(\d{4})(\d)/, '$1-$2');
    }

    input.value = value;
};

window.applyPhoneMask = (input) => {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);

    if (value.length > 10) {
        value = value.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3');
    } else {
        value = value.replace(/^(\d{2})(\d{4})(\d{0,4}).*/, '($1) $2-$3');
    }

    input.value = value;
};

window.checkDoc = async (input) => {
    const type = document.querySelector('input[name="personType"]:checked').value;
    const value = input.value.replace(/\D/g, '');
    const feedback = document.getElementById('docFeedback');

    // Feedback inicial
    feedback.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verificando...';
    feedback.style.color = 'var(--verde-acentuado)';

    // Pequeno delay para UX
    await new Promise(r => setTimeout(r, 300));

    if (type === 'pj') {
        if (value.length === 14) {
            feedback.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Buscando dados na Receita...';
            feedback.style.color = 'var(--verde-acentuado)';

            try {
                const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${value}`);

                if (!response.ok) {
                    throw new Error('CNPJ não encontrado na base de dados.');
                }

                const data = await response.json();
                console.log('Dados recebidos:', data);

                document.getElementById('clientName').value = data.razao_social || data.nome_fantasia || '';
                document.getElementById('clientEmail').value = data.email || '';

                if (data.ddd_telefone_1) {
                    const ddd = data.ddd_telefone_1;
                    const tel = data.telefone_1;
                    document.getElementById('clientPhone').value = `(${ddd}) ${tel}`;
                }

                const address = `${data.logradouro}, ${data.numero} ${data.complemento || ''} - ${data.bairro}, ${data.municipio} - ${data.uf}`;
                document.getElementById('clientAddress').value = address;

                feedback.innerHTML = '<i class="fas fa-check-circle"></i> Empresa encontrada com sucesso!';
                feedback.style.color = 'var(--text-success)';
            } catch (error) {
                console.error('Erro na busca:', error);
                feedback.innerHTML = '<i class="fas fa-exclamation-circle"></i> ' + error.message;
                feedback.style.color = 'var(--text-danger)';
            }
        } else {
            feedback.innerHTML = '<i class="fas fa-exclamation-circle"></i> Digite o CNPJ completo (14 números).';
            feedback.style.color = 'var(--text-danger)';
        }
    } else {
        // Validação de CPF
        if (value.length === 11) {
            if (validateCPF(value)) {
                // Buscar CPF nos clientes já cadastrados
                const existingClient = state.clients.find(c => c.doc.replace(/\D/g, '') === value);

                if (existingClient) {
                    // Cliente já existe - preencher dados automaticamente
                    feedback.innerHTML = '<i class="fas fa-check-circle"></i> CPF encontrado! Dados preenchidos automaticamente';
                    feedback.style.color = 'var(--text-success)';

                    document.getElementById('clientName').value = existingClient.name || '';
                    document.getElementById('clientEmail').value = existingClient.email || '';
                    document.getElementById('clientPhone').value = existingClient.phone || '';
                    document.getElementById('clientAddress').value = existingClient.address || '';
                } else {
                    // CPF válido mas não cadastrado
                    feedback.innerHTML = '<i class="fas fa-check-circle"></i> CPF Válido - Preencha os dados abaixo';
                    feedback.style.color = 'var(--text-success)';

                    const nameField = document.getElementById('clientName');
                    setTimeout(() => {
                        nameField.focus();
                    }, 100);
                }
            } else {
                feedback.innerHTML = '<i class="fas fa-times-circle"></i> CPF Inválido';
                feedback.style.color = 'var(--text-danger)';
            }
        } else {
            feedback.innerHTML = '<i class="fas fa-exclamation-circle"></i> Digite o CPF completo (11 números).';
            feedback.style.color = 'var(--text-danger)';
        }
    }
};

function validateCPF(cpf) {
    cpf = cpf.replace(/[^\d]+/g, '');
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
    let soma = 0, resto;
    for (let i = 1; i <= 9; i++) soma += parseInt(cpf.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(9, 10))) return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(cpf.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if ((resto === 10) || (resto === 11)) resto = 0;
    if (resto !== parseInt(cpf.substring(10, 11))) return false;
    return true;
}

window.handleClientSubmit = (e) => {
    e.preventDefault();
    const form = e.target;
    const type = document.querySelector('input[name="personType"]:checked').value;

    const client = {
        id: Date.now().toString(),
        type,
        name: form.name.value,
        doc: form.doc.value,
        email: form.email.value,
        phone: form.phone.value,
        address: form.address.value,
        createdAt: new Date().toISOString()
    };

    addClient(client);
    closeClientModal();
    form.reset();
};

// Invoice Logic
function renderInvoice() {
    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('invoice')}
            <main class="content">
                <header class="glass mb-4 flex-between">
                    <h2>Simulador de Nota Fiscal</h2>
                </header>

                <div class="glass card p-4" style="max-width: 800px; margin: 0 auto;">
                    <form id="invoiceForm" onsubmit="generatePDF(event)">
                        <h3 class="mb-4">Dados do Emitente</h3>
                        <div class="form-group">
                            <label>Nome da Empresa</label>
                            <input type="text" name="companyName" class="glass-input w-full" value="${state.currentUser.name}" required>
                        </div>

                        <h3 class="mb-4 mt-4">Dados do Cliente</h3>
                        <div class="form-group">
                            <label>Nome do Cliente</label>
                            <input type="text" name="clientName" class="glass-input w-full" required>
                        </div>
                        <div class="form-group">
                            <label>CNPJ/CPF</label>
                            <input type="text" name="clientDoc" class="glass-input w-full" required>
                        </div>

                        <h3 class="mb-4 mt-4">Serviço</h3>
                        <div class="form-group">
                            <label>Descrição do Serviço</label>
                            <textarea name="description" class="glass-input w-full" rows="3" required></textarea>
                        </div>
                        <div class="form-group">
                            <label>Valor Total (R$)</label>
                            <input type="number" step="0.01" name="amount" class="glass-input w-full" required>
                        </div>

                        <button type="submit" class="btn-loki w-full mt-4">
                            <i class="fas fa-file-pdf"></i> Gerar PDF
                        </button>
                    </form>
                </div>
            </main>
        </div>
    `;
}

window.generatePDF = (e) => {
    e.preventDefault();
    const form = e.target;
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // Colors
    const primaryColor = '#1A8F6A';

    // Header
    doc.setFillColor(primaryColor);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text('NOTA FISCAL DE SERVIÇO', 105, 25, { align: 'center' });

    // Content
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);

    let y = 60;

    // Emitente
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.text('EMITENTE', 20, y);
    y += 10;
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(form.companyName.value, 20, y);

    y += 20;

    // Cliente
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.text('TOMADOR DO SERVIÇO', 20, y);
    y += 10;
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.text(`Nome: ${form.clientName.value}`, 20, y);
    y += 7;
    doc.text(`CPF / CNPJ: ${form.clientDoc.value}`, 20, y);

    y += 20;

    // Serviço
    doc.setFillColor(240, 240, 240);
    doc.rect(20, y, 170, 10, 'F');
    doc.setFontSize(10);
    doc.text('DESCRIÇÃO DO SERVIÇO', 25, y + 7);
    doc.text('VALOR', 160, y + 7);

    y += 15;
    doc.setFontSize(12);
    doc.text(form.description.value, 25, y);
    doc.text(`R$ ${Number(form.amount.value).toFixed(2)}`, 160, y);

    // Total
    y += 50;
    doc.setDrawColor(primaryColor);
    doc.line(20, y, 190, y);
    y += 10;
    doc.setFontSize(14);
    doc.setTextColor(primaryColor);
    doc.text(`TOTAL A PAGAR: R$ ${Number(form.amount.value).toFixed(2)}`, 190, y, { align: 'right' });

    // Footer
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text('Este documento é uma simulação gerada pelo Loki Gestão Financeira', 105, 280, { align: 'center' });

    doc.save('nota-fiscal-loki.pdf');
};

// Settings Logic
function renderSettings() {
    app.innerHTML = `
        <div class="dashboard-layout">
            ${renderSidebar('settings')}
            <main class="content">
                <header class="glass mb-4"><h2>Configurações</h2></header>

                <div class="grid-cards">
                    <div class="glass card">
                        <h3 class="mb-4">Perfil do Usuário</h3>
                        <form onsubmit="updateProfile(event)">
                            <div class="form-group">
                                <label>Nome</label>
                                <input type="text" name="name" class="glass-input w-full" value="${state.currentUser.name}" required>
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" name="email" class="glass-input w-full" value="${state.currentUser.email}" readonly style="opacity: 0.7; cursor: not-allowed;">
                            </div>
                            <button type="submit" class="btn-loki">Salvar Alterações</button>
                        </form>
                    </div>

                    <div class="glass card">
                        <h3 class="mb-4">Aparência</h3>
                        <div class="flex-between">
                            <span>Tema Escuro</span>
                            <label class="switch">
                                <input type="checkbox" id="themeToggle" ${state.theme === 'dark' ? 'checked' : ''} onchange="toggleTheme()">
                                <span class="slider round"></span>
                            </label>
                        </div>
                    </div>

                    <div class="glass card">
                        <h3 class="mb-4">Dados e Backup</h3>
                        <p class="text-secondary mb-4">Seus dados são salvos automaticamente no navegador. Faça um backup regular para garantir.</p>
                        <button onclick="downloadBackup()" class="btn-loki w-full">
                            <i class="fas fa-download"></i> Baixar Backup dos Dados
                        </button>
                        <input type="file" id="restoreFile" style="display: none" onchange="restoreBackup(this)">
                        <button onclick="document.getElementById('restoreFile').click()" class="btn-loki w-full mt-4" style="background: transparent; border: 1px solid var(--verde-loki);">
                            <i class="fas fa-upload"></i> Restaurar Backup
                        </button>
                    </div>

                    <div class="glass card">
                        <h3 class="mb-4 text-danger">Zona de Perigo</h3>
                        <button onclick="logout()" class="btn-loki" style="background: var(--text-danger);">
                            <i class="fas fa-sign-out-alt"></i> Sair da Conta
                        </button>
                    </div>
                </div>
            </main>
        </div>
    `;
}

window.updateProfile = (e) => {
    e.preventDefault();
    const name = e.target.name.value;

    state.currentUser.name = name;
    localStorage.setItem('loki_user', JSON.stringify(state.currentUser));

    // Update users array
    const users = JSON.parse(localStorage.getItem('loki_users') || '[]');
    const userIndex = users.findIndex(u => u.email === state.currentUser.email);
    if (userIndex !== -1) {
        users[userIndex].name = name;
        localStorage.setItem('loki_users', JSON.stringify(users));
    }

    alert('Perfil atualizado com sucesso!');
    renderSettings(); // Re-render to update sidebar name
};

window.toggleTheme = () => {
    const newTheme = state.theme === 'dark' ? 'light' : 'dark';
    state.theme = newTheme;
    localStorage.setItem('loki_theme', newTheme);
    applyTheme(newTheme);
};

window.downloadBackup = () => {
    const data = {
        users: JSON.parse(localStorage.getItem('loki_users') || '[]'),
        transactions: JSON.parse(localStorage.getItem('loki_transactions') || '[]'),
        theme: localStorage.getItem('loki_theme') || 'dark',
        currentUser: state.currentUser,
        backupDate: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `loki_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
};

window.restoreBackup = (input) => {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);

            if (data.users) localStorage.setItem('loki_users', JSON.stringify(data.users));
            if (data.transactions) localStorage.setItem('loki_transactions', JSON.stringify(data.transactions));
            if (data.theme) localStorage.setItem('loki_theme', data.theme);

            alert('Backup restaurado com sucesso! A página será recarregada.');
            location.reload();
        } catch (err) {
            alert('Erro ao restaurar backup: Arquivo inválido.');
            console.error(err);
        }
    };
    reader.readAsText(file);
};
