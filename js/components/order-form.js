const OrderForm = {
  props: {
    userRole: { type: String, required: true },
    userName: { type: String, required: true },
    userNim: { type: String, default: '' },
    userEmail: { type: String, default: '' }
  },
  get template() {
    return document.querySelector('#tpl-order') ? '#tpl-order' : `
  <div>
    <!-- 1. FOR MAHASISWA: Single-Screen Order Creation Form -->
    <div v-if="userRole === 'Mahasiswa'" class="card p-6 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-lg shadow-lg border-t-4 border-t-accent transition-colors">
      <h2 class="text-xs font-black font-sans text-primary dark:text-secondary uppercase tracking-widest mb-6 flex items-center gap-2">
        <span class="material-symbols-outlined">add_circle</span>
        Pemesanan Bahan Ajar Baru
      </h2>
      
      <form @submit.prevent="createNewDelivery" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <!-- NIM -->
        <div class="space-y-1">
          <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest font-mono">NIM Mahasiswa *</label>
          <input type="text" v-model="nim" placeholder="Masukkan 9 Digit NIM..." class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-2 border-slate-100 dark:border-slate-700/50 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary" @keydown.enter="createNewDelivery">
          <span v-if="formErrors.nim" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ formErrors.nim }}</span>
        </div>

        <!-- NAMA MAHASISWA -->
        <div class="space-y-1">
          <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Nama Lengkap Mahasiswa *</label>
          <input type="text" v-model="nama" placeholder="Masukkan nama mahasiswa..." class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-2 border-slate-100 dark:border-slate-700/50 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary" @keydown.enter="createNewDelivery">
          <span v-if="formErrors.nama" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ formErrors.nama }}</span>
        </div>

        <!-- TANGGAL KIRIM -->
        <div class="space-y-1">
          <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Tanggal Kirim *</label>
          <input type="date" v-model="tanggalKirim" class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-2 border-slate-100 dark:border-slate-700/50 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary" @keydown.enter="createNewDelivery">
        </div>

        <!-- UT DAERAH (UPBJJ) -->
        <div class="space-y-1">
          <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">UT-Daerah (UPBJJ) *</label>
          <select v-model="selectedUPBJJ" class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-2 border-slate-100 dark:border-slate-700/50 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary">
            <option value="">-- Pilih UT Daerah --</option>
            <option v-for="u in upbjjs" :key="u.id" :value="u.id">{{ u.nama }}</option>
          </select>
          <span v-if="formErrors.upbjj" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ formErrors.upbjj }}</span>
        </div>

        <!-- EKSPEDISI (Dependent on UPBJJ selection) -->
        <div class="space-y-1">
          <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Ekspedisi Cargo *</label>
          <select v-model="ekspedisi" :disabled="!selectedUPBJJ" class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-2 border-slate-100 dark:border-slate-700/50 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed">
            <option value="">-- Pilih Ekspedisi --</option>
            <option v-for="exp in availableEkspedisi" :key="exp" :value="exp">{{ exp }}</option>
          </select>
          <span v-if="formErrors.ekspedisi" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ formErrors.ekspedisi }}</span>
        </div>

        <!-- PAKET BAHAN AJAR -->
        <div class="space-y-1">
          <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Paket Bahan Ajar *</label>
          <select v-model="selectedPaketKode" class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-2 border-slate-100 dark:border-slate-700/50 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary">
            <option value="">-- Pilih Paket Akademik --</option>
            <option v-for="pkt in packages" :key="pkt.kode" :value="pkt.kode">{{ pkt.kode }} - {{ pkt.nama }}</option>
          </select>
          <span v-if="formErrors.paket" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ formErrors.paket }}</span>
        </div>

        <!-- DYNAMIC DETAIL PREVIEW -->
        <div class="col-span-1 md:col-span-2 lg:col-span-3 bg-amber-500/10 dark:bg-accent/5 p-4 rounded border-l-4 border-accent" v-if="selectedPaketDetails">
          <h4 class="text-xs font-black text-slate-700 dark:text-amber-500 uppercase tracking-wider mb-2 font-sans font-bold">
            Rincian & Komposisi Paket [{{ selectedPaketDetails.kode }}]
          </h4>
          <ul class="text-[11px] font-medium space-y-1.5 text-slate-600 dark:text-slate-300">
            <li v-for="(item, idx) in selectedPaketDetails.detail" :key="idx" class="flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[11px] text-emerald-500 font-bold">check_circle</span>
              {{ item }}
            </li>
          </ul>
          <div class="mt-3 text-xs font-black text-primary dark:text-white tracking-wide border-t dark:border-slate-800 pt-2 flex justify-between">
            <span>TOTAL HARGA PAKET (calculated):</span>
            <span class="text-amber-500 text-sm font-sans font-bold">{{ formatToRupiah(selectedPaketDetails.harga) }}</span>
          </div>
        </div>

        <!-- ALAMAT PENGIRIMAN -->
        <div class="col-span-1 md:col-span-2 lg:col-span-3 space-y-1">
          <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Alamat Pengiriman Lengkap *</label>
          <textarea v-model="alamat" rows="2" placeholder="Masukkan alamat lengkap tujuan pengiriman (Jalan, RT/RW, Kecamatan, Kota, dsb)..." class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border-2 border-slate-100 dark:border-slate-700/50 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary"></textarea>
          <span v-if="formErrors.alamat" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ formErrors.alamat }}</span>
        </div>

        <div class="col-span-1 md:col-span-2 lg:col-span-3 flex justify-end">
          <button type="submit" class="bg-primary text-white font-black px-8 py-2.5 rounded shadow-lg text-[10px] uppercase tracking-widest hover:scale-[1.01] active:scale-95 transition-all">
            Kirim Pengajuan Pesanan
          </button>
        </div>
      </form>
    </div>

    <!-- 2. FOR ADMIN & STAFF: Order Confirmation Panel with Filter -->
    <div v-else class="space-y-6">
      <div class="card bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-lg shadow-lg overflow-hidden border-t-4 border-t-primary transition-colors">
        <div class="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 class="text-xs font-black font-sans text-primary dark:text-secondary uppercase tracking-wider">Konfirmasi & Persetujuan Pesanan Mahasiswa</h2>
            <p class="text-[10px] text-slate-400 mt-1">Lakukan audit berkas, persetujuan, dan konfirmasi pengiriman Delivery Order secara terpusat.</p>
          </div>
          
          <div class="flex gap-2">
            <select v-model="adminFilterStatus" class="bg-white dark:bg-slate-800 border dark:border-slate-700 px-3 py-1.5 rounded text-[10px] font-bold outline-none dark:text-white">
              <option value="Pending Approval">Menunggu Konfirmasi</option>
              <option value="Confirmed">Telah Dikonfirmasi</option>
              <option value="All">Semua Pesanan</option>
            </select>
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full min-w-[900px] text-left text-xs">
            <thead class="bg-slate-50 dark:bg-slate-800/80 sticky top-0 uppercase text-[9px] font-black tracking-widest text-slate-500 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th class="px-6 py-4">No. DO</th>
                <th class="px-6 py-4">Mahasiswa (NIM)</th>
                <th class="px-6 py-4">Bahan Ajar Paket</th>
                <th class="px-6 py-4">Lokasi UT / Alamat</th>
                <th class="px-6 py-4 text-right">Total Tagihan</th>
                <th class="px-6 py-4 text-center">Status</th>
                <th class="px-6 py-4 text-center">Tindakan</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-800/80">
              <tr v-if="filteredAdminOrders.length === 0">
                <td colspan="7" class="px-6 py-12 text-center text-slate-400 font-medium">
                  <span class="material-symbols-outlined text-4xl mb-2 text-slate-300 font-bold">assignment_late</span>
                  <p>Tidak ada pesanan mahasiswa dengan status {{ adminFilterStatus }} saat ini.</p>
                </td>
              </tr>
              <tr v-for="order in filteredAdminOrders" :key="order.doNum" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors duration-200">
                <td class="px-6 py-4">
                  <span class="font-mono text-[10px] font-bold text-primary dark:text-secondary tracking-wider block bg-blue-50 dark:bg-blue-950/20 px-2 py-0.5 rounded w-max">
                    {{ order.doNum }}
                  </span>
                  <span class="text-[9px] text-slate-400 font-bold block mt-1 font-mono">{{ order.date }}</span>
                </td>
                <td class="px-6 py-4">
                  <div class="font-sans font-bold text-slate-850 dark:text-slate-100">{{ order.studentName }}</div>
                  <div class="text-[10px] text-slate-400 font-mono mt-0.5">NIM: {{ order.nim }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="font-sans font-bold text-slate-700 dark:text-slate-300">{{ order.packageName }}</div>
                  <div class="text-[10px] text-slate-400 mt-0.5 font-mono">{{ order.moduleCode }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="max-w-xs truncate font-medium text-slate-600 dark:text-slate-400" :title="order.address">
                    {{ order.address }}
                  </div>
                  <div class="text-[10px] font-bold text-indigo-500 font-mono mt-0.5">{{ order.ekspedisi }}</div>
                </td>
                <td class="px-6 py-4 text-right font-mono font-bold text-slate-800 dark:text-slate-100">
                  {{ order.total }}
                </td>
                <td class="px-6 py-4 text-center">
                  <span class="px-2.5 py-1 rounded text-[8px] font-black uppercase inline-block"
                        :class="{
                          'bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400': order.status === 'Pending Approval',
                          'bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400': order.status === 'Confirmed',
                          'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/20 dark:text-indigo-400': order.status === 'In Transit',
                          'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400': order.status === 'Finished' || order.status === 'Delivered',
                          'bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400': order.status === 'Cancelled'
                        }">
                    {{ order.status }}
                  </span>
                </td>
                <td class="px-6 py-4 text-center">
                  <div class="flex items-center justify-center gap-1.5" v-if="order.status === 'Pending Approval'">
                    <button @click="confirmOrder(order.doNum)" class="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-black uppercase text-[9px] tracking-wider rounded transition-all flex items-center gap-1 shadow" title="Lolos Audit & Konfirmasi">
                      <span class="material-symbols-outlined text-xs font-bold">check_circle</span>
                      KONFIRMASI
                    </button>
                    <button @click="cancelOrder(order.doNum)" class="px-2 py-1.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 font-bold uppercase text-[9px] rounded transition-all flex items-center gap-1 border border-red-500/20" title="Tolak Pesanan">
                      <span class="material-symbols-outlined text-xs">cancel</span>
                      BATALKAN
                    </button>
                  </div>
                  <div v-else class="text-[9px] text-slate-400 font-bold uppercase font-sans tracking-wide">
                    {{ order.status === 'Cancelled' ? 'DIBATALKAN' : 'TERPROSES' }}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
    `;
  },
  data() {
    return {
      upbjjs: [],
      packages: [],
      orders: [],
      adminFilterStatus: 'Pending Approval',
      
      // Fields state
      nim: '',
      nama: '',
      selectedUPBJJ: '',
      ekspedisi: '',
      selectedPaketKode: '',
      tanggalKirim: new Date().toISOString().split('T')[0],
      alamat: '',
      formErrors: {}
    };
  },
  created() {
    this.loadData();
    this.prefillIfStudent();
  },
  watch: {
    // If UPBJJ changes, reset the selected expedition!
    selectedUPBJJ() {
      this.ekspedisi = '';
    },
    userRole() {
      this.prefillIfStudent();
    },
    userNim() {
      this.prefillIfStudent();
    }
  },
  computed: {
    availableEkspedisi() {
      const found = this.upbjjs.find(u => u.id === this.selectedUPBJJ);
      return found ? found.ekspedisi : [];
    },
    selectedPaketDetails() {
      if (!this.selectedPaketKode) return null;
      return this.packages.find(p => p.kode === this.selectedPaketKode) || null;
    },
    filteredAdminOrders() {
      let list = [...this.orders];
      if (this.adminFilterStatus !== 'All') {
        list = list.filter(o => o.status === this.adminFilterStatus);
      }
      return list.reverse(); // Newest first
    }
  },
  methods: {
    prefillIfStudent() {
      // User requested student nim and nama fields to be input manually, not auto-filled!
      this.nim = '';
      this.nama = '';
    },
    loadData() {
      this.upbjjs = ApiService.getUpbjjList();
      this.packages = ApiService.getPackages();
      this.loadOrders();
    },
    loadOrders() {
      this.orders = ApiService.getOrders();
    },
    formatToRupiah(value) {
      if (value === undefined || value === null) return 'Rp 0';
      return 'Rp ' + Number(value).toLocaleString('id-ID');
    },

    confirmOrder(doNum) {
      const allOrders = ApiService.getOrders();
      const idx = allOrders.findIndex(o => o.doNum === doNum);
      if (idx !== -1) {
        allOrders[idx].status = 'Confirmed';
        
        // Add journey update
        if (!allOrders[idx].perjalanan) {
          allOrders[idx].perjalanan = [];
        }
        
        ApiService.saveOrders(allOrders);
        this.loadOrders();
        
        this.notify(`Pesanan ${doNum} berhasil dikonfirmasi!`, 'success');
        this.$emit('order-created'); // Trigger statistics recalculation

        // Broadcast to do-tracking component or anyone listening
        window.dispatchEvent(new CustomEvent('order-created', { detail: { doNum } }));
      }
    },

    cancelOrder(doNum) {
      if (confirm(`Apakah Anda yakin ingin membatalkan/menolak pesanan ${doNum}?`)) {
        const allOrders = ApiService.getOrders();
        const idx = allOrders.findIndex(o => o.doNum === doNum);
        if (idx !== -1) {
          allOrders[idx].status = 'Cancelled';
          
          if (!allOrders[idx].perjalanan) {
            allOrders[idx].perjalanan = [];
          }
          allOrders[idx].perjalanan.push({
            waktu: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' WIB',
            keterangan: 'Pesanan ditolak/dibatalkan oleh Administrator.'
          });

          ApiService.saveOrders(allOrders);
          this.loadOrders();
          
          this.notify(`Pesanan ${doNum} berhasil dibatalkan.`, 'info');
          this.$emit('order-created');
          
          window.dispatchEvent(new CustomEvent('order-created', { detail: { doNum } }));
        }
      }
    },

    createNewDelivery() {
      this.formErrors = {};

      if (!this.nim.trim()) {
        this.formErrors.nim = 'NIM Mahasiswa wajib diisi!';
      } else if (!/^[0-9]{9}$/.test(this.nim.trim())) {
        this.formErrors.nim = 'NIM harus terdiri dari tepat 9 digit angka!';
      }

      if (!this.nama.trim()) {
        this.formErrors.nama = 'Nama lengkap mahasiswa wajib diisi!';
      }

      if (!this.selectedUPBJJ) {
        this.formErrors.upbjj = 'Pilih Cabang UT-Daerah!';
      }

      if (!this.ekspedisi) {
        this.formErrors.ekspedisi = 'Pilih Ekspedisi Cargo!';
      }

      if (!this.selectedPaketKode) {
        this.formErrors.paket = 'Pilih paket bahan ajar!';
      }

      if (!this.alamat.trim()) {
        this.formErrors.alamat = 'Alamat pengiriman lengkap wajib diisi!';
      }

      // Check errors length
      if (Object.keys(this.formErrors).length > 0) {
        this.notify('Harap koreksi kesalahan pengisian form.', 'error');
        return;
      }

      // Scan standard DO numbers (DO2026-xxx) and get next sequence number
      const currentOrders = ApiService.getOrders();
      let nextSeq = 1;
      currentOrders.forEach(o => {
        const match = o.doNum ? o.doNum.match(/^DO2026-(\d{3})$/) : null;
        if (match) {
          const num = parseInt(match[1], 10);
          if (num >= nextSeq) {
            nextSeq = num + 1;
          }
        }
      });
      const generatedDO = `DO2026-${String(nextSeq).padStart(3, '0')}`;

      const pkg = this.selectedPaketDetails;
      const newDOItem = {
        id: generatedDO,
        doNum: generatedDO,
        nim: this.nim.trim(),
        studentName: this.nama.trim(),
        creator: this.userName,
        creatorEmail: this.userEmail,
        date: this.tanggalKirim,
        moduleCode: pkg.kode,
        packageName: pkg.nama,
        status: 'Pending Approval',
        address: `${this.alamat.trim()} (UT ${this.selectedUPBJJ})`,
        ekspedisi: this.ekspedisi,
        total: this.formatToRupiah(pkg.harga),
        perjalanan: [
          {
            waktu: `${this.tanggalKirim} 12:00:00`,
            keterangan: `Pengajuan pesanan berhasil dibuat oleh Mahasiswa. Menunggu persetujuan.`
          }
        ]
      };

      // Read, push, save
      const orders = ApiService.getOrders();
      orders.push(newDOItem);
      ApiService.saveOrders(orders);
      
      // Keep track of student-created DO number in local storage to guarantee visibility
      const storedCreatedLocal = JSON.parse(safeStorage.getItem('student_created_orders_list') || '[]');
      storedCreatedLocal.push(generatedDO);
      safeStorage.setItem('student_created_orders_list', JSON.stringify(storedCreatedLocal));

      this.loadOrders();

      this.notify(`Pesanan Anda berhasil dikirim dengan nomor ${generatedDO}!`, 'success');
      this.$emit('order-created', newDOItem);

      // Broadcast order creation event globally so tracking etc are notified
      window.dispatchEvent(new CustomEvent('order-created', { detail: newDOItem }));

      // Clean form fields (manual inputs cleaned for everyone)
      this.nim = '';
      this.nama = '';
      this.selectedUPBJJ = '';
      this.ekspedisi = '';
      this.selectedPaketKode = '';
      this.alamat = '';
    },

    notify(msg, type = 'info') {
      this.$emit('notify', { text: msg, type: type });
    }
  }
};

if (typeof window !== 'undefined') {
  window.OrderForm = OrderForm;
}

if (typeof Vue !== 'undefined' && typeof Vue.component === 'function') {
  Vue.component('order-form', OrderForm);
}
