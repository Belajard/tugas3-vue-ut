// User dataset for checking login credentials
const dataPengguna = [
  { id: 2, nama: "Agus Pranoto", email: "agus@ut.ac.id", password: "agus123", role: "UPBJJ-UT", lokasi: "UPBJJ Makassar" },
  { id: 3, nama: "Siti Marlina", email: "siti@ut.ac.id", password: "siti123", role: "Puslaba", lokasi: "Pusat" },
  { id: 4, nama: "Doni Setiawan", email: "doni@ut.ac.id", password: "doni123", role: "Fakultas", lokasi: "FISIP" },
  { id: 5, nama: "Admin SITTA", email: "admin@ut.ac.id", password: "admin123", role: "Admin", lokasi: "Pusat" },
  { id: 6, nama: "Mahasiswa", nim: "041234567", email: "student@ecampus.ut.ac.id", password: "student123", role: "Mahasiswa", lokasi: "UPBJJ Jakarta" },
  { id: 7, nama: "Mahasiswa", nim: "041234567", email: "mahasiswa@ut.ac.id", password: "mahasiswa123", role: "Mahasiswa", lokasi: "UPBJJ Jakarta" }
];

function appendTemplate(html) {
  const div = document.createElement('div');
  div.innerHTML = html.trim();
  const template = div.querySelector('template');
  if (template) {
    document.body.appendChild(template);
  }
}

async function initVueApp() {
  // Pre-fetch and inject templates from separate HTML files inside /templates directory
  try {
    await Promise.all([
      fetch('./templates/status-badge.html').then(r => r.text()).then(html => appendTemplate(html)),
      fetch('./templates/app-modal.html').then(r => r.text()).then(html => appendTemplate(html)),
      fetch('./templates/stock-table.html').then(r => r.text()).then(html => appendTemplate(html)),
      fetch('./templates/order-form.html').then(r => r.text()).then(html => appendTemplate(html)),
      fetch('./templates/do-tracking.html').then(r => r.text()).then(html => appendTemplate(html))
    ]);
  } catch (err) {
    console.warn('Could not preload external templates, using inline fallback:', err);
  }

  // 1. Core dataset initializer
  await ApiService.loadInitialData();

  // 1b. Sanitize/migrate old orders to standardized DO numbers
  if (typeof ApiService.sanitizeOrders === 'function') {
    ApiService.sanitizeOrders();
  }

  // 3. Instantiate the Vue single-page controller
  const app = Vue.createApp({
    data() {
      return {
        // App states
        isLoggedIn: false,
        userName: 'User',
        userRole: 'Guest',
        userNim: '',
        userEmail: '',
        userInitial: 'U',
        userLocation: 'Pusat',
        isDark: false,
        
        // Navigation states inside SPA
        activeTab: 'dashboard',
        
        // Login panel forms
        loginEmail: '',
        loginPassword: '',
        loginRole: 'student', // student | admin tabs
        showLupaModal: false,
        showDaftarModal: false,

        // Global Notifications banner
        notificationsList: [],
        showNotifBox: false,

        // Laporan Masalah (Report) forms and logs
        newLaporan: {
          kategori: 'Kerusakan',
          judul: '',
          deskripsi: '',
          prioritas: 'Medium'
        },
        laporanLogs: [],

        // Statistics cached or derived
        totalStocksCount: 0,
        lowStocksCount: 0,
        emptyStocksCount: 0,
        totalUnitCount: 0,
        recentOrders: [],
        orders: []
      };
    },

    created() {
      this.checkLoginSession();
      this.initDisplayStatistics();
      this.initTheme();
      this.loadLaporanLogs();

      // Listener for inventory stok changes to keep summary stats reactive across modules
      window.addEventListener('stocks-updated', () => {
        this.initDisplayStatistics();
      });

      // Listener for real-time order creation to update the reactive orders state instantly
      window.addEventListener('order-created', () => {
        this.initDisplayStatistics();
      });
    },

    computed: {
      userGreeting() {
        const hour = new Date().getHours();
        if (hour < 11) return 'Selamat Pagi';
        if (hour < 15) return 'Selamat Siang';
        if (hour < 19) return 'Selamat Sore';
        return 'Selamat Malam';
      },
      currentDateIndo() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        return now.toLocaleDateString('id-ID', options);
      },
      filteredLaporanLogs() {
        if (this.userRole === 'Admin') {
          return this.laporanLogs;
        }
        return this.laporanLogs.filter(log => log.user === this.userName);
      },
      filteredOrdersForHistory() {
        if (this.userRole === 'Mahasiswa') {
          const emailLower = (this.userEmail || '').toLowerCase();
          const nameLower = this.userName.toLowerCase();
          return this.orders.filter(o => {
            // Show if it belongs to current student via creator, student name, or NIM
            const emailMatch = o.creatorEmail && emailLower && o.creatorEmail.toLowerCase() === emailLower;
            const creatorMatch = o.creator && nameLower && o.creator.toLowerCase() === nameLower;
            const nameMatch = o.studentName && o.studentName.toLowerCase() === nameLower;
            const nimMatch = o.nim && this.userNim && o.nim === this.userNim;
            return emailMatch || creatorMatch || nameMatch || nimMatch;
          });
        }
        return this.orders;
      }
    },

    methods: {
      trackOrderDirectly(doNum) {
        this.activeTab = 'tracking';
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('track-order', { detail: { doNum } }));
        }, 80);
      },
      checkLoginSession() {
        const storedName = safeSessionStorage.getItem('userName');
        const storedRole = safeSessionStorage.getItem('userRole');
        const storedLoc = safeSessionStorage.getItem('userLocation');
        const storedNim = safeSessionStorage.getItem('userNim');
        const storedEmail = safeSessionStorage.getItem('userEmail');

        if (storedName && storedRole) {
          this.isLoggedIn = true;
          this.userName = storedName;
          this.userRole = storedRole;
          this.userInitial = storedName.charAt(0).toUpperCase();
          this.userLocation = storedLoc || 'Pusat';
          this.userNim = storedNim || '';
          this.userEmail = storedEmail || '';
        } else {
          // Force guest redirect
          this.isLoggedIn = false;
        }
      },

      initDisplayStatistics() {
        const stocks = ApiService.getStocks();
        this.totalStocksCount = stocks.length;
        this.lowStocksCount = stocks.filter(s => s.qty > 0 && s.qty < s.safety).length;
        this.emptyStocksCount = stocks.filter(s => s.qty === 0).length;
        this.totalUnitCount = stocks.reduce((acc, s) => acc + (s.qty || 0), 0);

        this.orders = ApiService.getOrders();

        let orders = [...this.orders];
        if (this.userRole === 'Mahasiswa') {
          const emailLower = (this.userEmail || '').toLowerCase();
          const nameLower = this.userName.toLowerCase();
          orders = orders.filter(o => {
            // Show if it belongs to current student via creator, student name, or NIM
            const emailMatch = o.creatorEmail && emailLower && o.creatorEmail.toLowerCase() === emailLower;
            const creatorMatch = o.creator && nameLower && o.creator.toLowerCase() === nameLower;
            const nameMatch = o.studentName && o.studentName.toLowerCase() === nameLower;
            const nimMatch = o.nim && this.userNim && o.nim === this.userNim;
            return emailMatch || creatorMatch || nameMatch || nimMatch;
          });
        }
        this.recentOrders = orders.slice(-3).reverse();
      },

      initTheme() {
        const savedTheme = safeStorage.getItem('theme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
          document.documentElement.classList.add('dark');
          this.isDark = true;
        } else {
          document.documentElement.classList.remove('dark');
          this.isDark = false;
        }
      },

      toggleTheme() {
        this.isDark = !this.isDark;
        if (this.isDark) {
          document.documentElement.classList.add('dark');
          safeStorage.setItem('theme', 'dark');
        } else {
          document.documentElement.classList.remove('dark');
          safeStorage.setItem('theme', 'light');
        }
        this.triggerNotification('Mode tema visual berhasil diperbaharui.', 'success');
      },

      setRoleTab(role) {
        this.loginRole = role;
        if (role === 'student') {
          this.loginEmail = 'mahasiswa@ut.ac.id';
          this.loginPassword = 'mahasiswa123';
        } else {
          this.loginEmail = 'admin@ut.ac.id';
          this.loginPassword = 'admin123';
        }
      },

      handleLoginSubmit() {
        const email = this.loginEmail.trim().toLowerCase();
        const pwd = this.loginPassword;

        // Custom validation account checker
        const user = dataPengguna.find(u => u.email.toLowerCase() === email && u.password === pwd);

        if (user) {
          safeSessionStorage.setItem('userName', user.nama);
          safeSessionStorage.setItem('userRole', user.role);
          safeSessionStorage.setItem('userLocation', user.lokasi);
          safeSessionStorage.setItem('userNim', user.nim || '');
          safeSessionStorage.setItem('userEmail', user.email.toLowerCase());

          this.userName = user.nama;
          this.userRole = user.role;
          this.userInitial = user.nama.charAt(0).toUpperCase();
          this.userLocation = user.lokasi;
          this.userNim = user.nim || '';
          this.userEmail = user.email.toLowerCase();
          this.isLoggedIn = true;
          this.activeTab = 'dashboard';
          this.loginPassword = '';
          this.initDisplayStatistics();
          this.triggerNotification({ text: `Selamat datang kembali, ${user.nama}!`, type: 'success' });
        } else {
          this.triggerNotification({ text: 'Kombinasi Email / Password yang Anda masukkan tidak terdaftar.', type: 'error' });
        }
      },

      handleLogout() {
        safeSessionStorage.removeItem('userName');
        safeSessionStorage.removeItem('userRole');
        safeSessionStorage.removeItem('userLocation');
        safeSessionStorage.removeItem('userNim');
        safeSessionStorage.removeItem('userEmail');
        
        this.isLoggedIn = false;
        this.userName = 'User';
        this.userRole = 'Guest';
        this.userNim = '';
        this.userEmail = '';
        this.activeTab = 'dashboard';
        this.initDisplayStatistics();
        this.triggerNotification({ text: 'Sesi akun Anda berhasil dihentikan. Sampai jumpa kembali!', type: 'info' });
        setTimeout(() => {
          window.location.replace('./index.html');
        }, 800);
      },

      triggerNotification(payload, fallbackType = 'info') {
        let text = '';
        let type = fallbackType;
        if (typeof payload === 'object' && payload !== null) {
          text = payload.text || '';
          type = payload.type || fallbackType;
        } else {
          text = String(payload);
        }

        this.notificationsList.push({
          text: text,
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        });
        
        // Show Toast banner
        const toast = document.getElementById('toast');
        const msgEl = document.getElementById('toast-message');
        if (toast && msgEl) {
          msgEl.innerText = text;
          toast.classList.remove('translate-y-20', 'opacity-0');
          setTimeout(() => {
            toast.classList.add('translate-y-20', 'opacity-0');
          }, 4000);
        }
      },

      clearNotifications() {
        this.notificationsList = [];
        this.triggerNotification({ text: 'Log notifikasi berhasil dibersihkan.', type: 'success' });
      },

      // Laporan Masalah logs logic
      loadLaporanLogs() {
        this.laporanLogs = JSON.parse(safeStorage.getItem('ut_laporan_logs') || '[]');
      },

      submitLaporan() {
        if (!this.newLaporan.judul.trim() || !this.newLaporan.deskripsi.trim()) {
          this.triggerNotification({ text: 'Judul dan rincian deskripsi masalah wajib diisi!', type: 'error' });
          return;
        }

        const dateStr = new Date().toISOString().split('T')[0];
        const newLog = {
          id: `RPT-${Math.floor(1000 + Math.random() * 9000)}`,
          user: this.userName,
          role: this.userRole,
          kategori: this.newLaporan.kategori,
          judul: this.newLaporan.judul.trim(),
          deskripsi: this.newLaporan.deskripsi.trim(),
          prioritas: this.newLaporan.prioritas,
          tanggal: dateStr,
          status: 'Open'
        };

        this.laporanLogs.push(newLog);
        safeStorage.setItem('ut_laporan_logs', JSON.stringify(this.laporanLogs));
        
        // Reset form
        this.newLaporan.judul = '';
        this.newLaporan.deskripsi = '';
        this.newLaporan.prioritas = 'Medium';
        
        this.triggerNotification({ text: `Laporan masalah ${newLog.id} berhasil terkirim ke IT Helpdesk!`, type: 'success' });
      },

      updateLaporanStatus(reportId, status) {
        const idx = this.laporanLogs.findIndex(l => l.id === reportId);
        if (idx !== -1) {
          this.laporanLogs[idx].status = status;
          safeStorage.setItem('ut_laporan_logs', JSON.stringify(this.laporanLogs));
          this.triggerNotification({ text: `Status laporan ${reportId} diubah menjadi ${status}`, type: 'success' });
        }
      }
    }
  });

  // 4. Bind imported custom sub-components
  app.component('status-badge', StatusBadge);
  app.component('app-modal', AppModal);
  app.component('ba-stock-table', StockTable);
  app.component('order-form', OrderForm);
  app.component('do-tracking', DoTracking);

  // 5. Mount the application
  app.mount('#app');
}

document.addEventListener('DOMContentLoaded', () => {
  initVueApp();
});
