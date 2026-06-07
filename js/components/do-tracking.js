const DoTracking = {
  props: {
    userRole: { type: String, required: true },
    userName: { type: String, required: true },
    userNim: { type: String, default: '' },
    userEmail: { type: String, default: '' }
  },
  get template() {
    return document.querySelector('#tpl-tracking') ? '#tpl-tracking' : `
  <div class="space-y-8">
    <!-- Search Box Section -->
    <section class="card p-6 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-lg shadow-lg transition-colors">
      <h1 class="text-sm font-bold font-sans text-primary dark:text-secondary uppercase mb-6 flex items-center gap-2">
        <span class="material-symbols-outlined text-accent">search_check</span>
        Cari / Lacak Delivery Order (DO) Terdaftar
      </h1>
      
      <div class="flex flex-col sm:flex-row gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
        <input type="text" v-model="searchQuery" @keyup.enter="triggerSearch" @keyup.esc="resetSearch" placeholder="Masukkan No. DO atau NIM (Contoh: DO2026-001 / 041234567)" class="flex-grow pl-4 py-2 bg-transparent outline-none font-bold text-primary dark:text-white placeholder:text-gray-300 text-xs dark:placeholder:text-slate-500">
        <button @click="triggerSearch" class="bg-primary text-white px-8 py-2 rounded font-bold text-xs hover:brightness-110 active:scale-95 transition-all">CARI RECORD</button>
      </div>
    </section>

    <!-- Admin List Orders (Visible for Administrations) -->
    <section v-if="userRole === 'Admin'" class="space-y-4">
      <div class="flex justify-between items-center mb-1">
        <h3 class="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Semua Pengiriman Aktif (Admin Log)</h3>
        <div class="flex gap-2">
          <select v-model="statusFilter" class="bg-white dark:bg-slate-800 border dark:border-slate-700 px-3 py-1.5 rounded text-[10px] font-bold outline-none dark:text-white">
            <option value="">Semua Status</option>
            <option>Pending Approval</option>
            <option>Confirmed</option>
            <option>In Transit</option>
            <option>Delivered</option>
            <option>Finished</option>
          </select>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="item in filteredOrders" :key="item.doNum" 
             @click="selectOrderCard(item)"
             class="card p-5 border-l-4 rounded-lg flex flex-col justify-between hover:border-accent dark:hover:border-accent transition-all cursor-pointer group shadow-sm bg-white dark:bg-slate-900 border"
             :class="{ 
               'border-l-amber-500': item.status === 'Pending Approval', 
               'border-l-blue-500': item.status === 'Confirmed', 
               'border-l-indigo-500': item.status === 'In Transit', 
               'border-l-emerald-500': item.status === 'Finished' || item.status === 'Delivered'
             }">
          <div class="flex items-start gap-4">
            <div class="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-primary dark:text-blue-400 group-hover:scale-105 transition-transform flex-shrink-0">
              <span class="material-symbols-outlined text-sm">local_shipping</span>
            </div>
            <div class="min-w-0 flex-grow">
              <p class="text-[10px] font-bold text-primary dark:text-blue-400 font-mono tracking-tight">{{ item.doNum }}</p>
              <p class="text-xs font-bold text-slate-850 dark:text-white uppercase truncate">{{ item.studentName }}</p>
              <p class="text-[9px] text-orange-600 dark:text-amber-500 font-bold font-mono tracking-tight">NIM: {{ item.nim || '-' }}</p>
              <p class="text-[9px] text-slate-400 font-medium font-mono uppercase mt-1">{{ item.moduleCode }} • UT {{ item.address.split('(')[1]?.replace(')', '') || '-' }}</p>
            </div>
            <span class="px-2 py-0.5 rounded text-[8px] font-black uppercase text-right flex-shrink-0"
                  :class="{ 
                    'bg-amber-100 text-amber-700': item.status === 'Pending Approval', 
                    'bg-blue-100 text-blue-700': item.status === 'Confirmed', 
                    'bg-indigo-100 text-indigo-700': item.status === 'In Transit', 
                    'bg-emerald-100 text-emerald-700': item.status === 'Finished' || item.status === 'Delivered' 
                  }">
              {{ item.status }}
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- Searched Order Results (Interactive detail layout) -->
    <section v-if="selectedOrder" class="space-y-6">
      <div class="card p-6 relative overflow-hidden bg-white dark:bg-slate-900 border dark:border-slate-800 transition-colors rounded-lg shadow-xl">
        <!-- New Top Bar Header (Never overlaps, fully responsive!) -->
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
          <div class="flex items-center gap-2">
            <span class="material-symbols-outlined text-[#003d79] dark:text-accent">history</span>
            <span class="text-xs font-black uppercase tracking-widest text-[#003d79] dark:text-accent font-sans font-bold">Rincian Paket & Delivery Order (DO)</span>
          </div>
          <div class="flex items-center gap-2 self-start sm:self-auto">
            <span class="px-2.5 py-1 rounded text-[10px] font-black uppercase bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400 font-mono font-bold">
              STATUS: {{ selectedOrder.status }}
            </span>
            <button v-if="userRole === 'Admin'" @click="deleteActiveOrder" title="Hapus Record" class="text-red-500 hover:scale-110 transition-transform p-1 hover:bg-red-50 dark:hover:bg-red-950/30 rounded flex items-center justify-center">
              <span class="material-symbols-outlined text-sm">delete</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div class="space-y-4 text-xs">
            <div class="border-b border-slate-100 dark:border-slate-800 pb-2">
              <label class="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest block font-bold">No. Delivery Order</label>
              <h2 class="text-lg font-black text-primary dark:text-accent font-mono tracking-tight">{{ selectedOrder.doNum }}</h2>
            </div>

            <div class="border-b border-slate-100 dark:border-slate-800 pb-2">
              <label class="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-black tracking-widest block font-bold">Nama Mahasiswa (NIM)</label>
              <h3 class="text-sm font-bold text-slate-850 dark:text-white uppercase">{{ selectedOrder.studentName }}</h3>
              <p class="text-[10px] text-slate-400 font-mono mt-0.5">NIM: {{ selectedOrder.nim }}</p>
            </div>

            <!-- Status updates for Admin -->
            <div v-if="userRole === 'Admin'" class="space-y-2 py-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border dark:border-slate-700">
              <label class="text-[9px] text-slate-500 uppercase font-black tracking-widest block font-bold">Update Status (Admin Actions)</label>
              <div class="flex flex-wrap gap-1.5">
                <button @click="updateOrderStatus('Confirmed')" class="px-2.5 py-1 bg-white border dark:bg-slate-800 dark:text-white dark:border-slate-700 text-[9px] font-black uppercase rounded hover:bg-primary hover:text-white transition-colors">CONFIRM</button>
                <button @click="updateOrderStatus('In Transit')" class="px-2.5 py-1 bg-white border dark:bg-slate-800 dark:text-white dark:border-slate-700 text-[9px] font-black uppercase rounded hover:bg-primary hover:text-white transition-colors">TRANSIT/SHIP</button>
                <button @click="updateOrderStatus('Delivered')" class="px-2.5 py-1 bg-white border dark:bg-slate-800 dark:text-white dark:border-slate-700 text-[9px] font-black uppercase rounded hover:bg-primary hover:text-white transition-colors">ARRIVED</button>
                <button @click="updateOrderStatus('Finished')" class="px-2.5 py-1 bg-white border dark:bg-slate-800 dark:text-white dark:border-slate-700 text-[9px] font-black uppercase rounded hover:bg-primary hover:text-white transition-colors">FINISH/DOC</button>
              </div>
            </div>

            <!-- Add custom trajectory/history for Admin -->
            <div v-if="userRole === 'Admin' && selectedOrder.status !== 'Pending Approval'" class="space-y-2 py-3 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg border dark:border-slate-700 mt-2">
              <label class="text-[9px] text-slate-500 uppercase font-black tracking-widest block font-bold">Tambah Progress Perjalanan (Admin Only)</label>
              <div class="flex gap-2">
                <input type="text" v-model="newKeteranganPerjalanan" placeholder="Keterangan perjalanan baru..." class="flex-grow px-3 py-1.5 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded text-[10px] outline-none" @keyup.enter="addTrajectory">
                <button @click="addTrajectory" class="px-3 py-1.5 bg-primary text-white text-[9px] font-black uppercase rounded hover:brightness-110 active:scale-95 transition-all text-nowrap">+ TAMBAH</button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4 pt-2">
              <div>
                <label class="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest block">Ekspedisi Cargo</label>
                <div class="text-xs font-semibold text-slate-700 dark:text-slate-300">{{ selectedOrder.ekspedisi || 'Internal Courier' }}</div>
              </div>
              <div>
                <label class="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest block">Biaya / Harga Paket</label>
                <div class="text-xs font-black text-amber-500 font-sans font-bold">{{ selectedOrder.total || 'Free' }}</div>
              </div>
              <div class="col-span-2">
                <label class="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest block">Tanggal Pengiriman</label>
                <div class="text-xs font-semibold text-slate-700 dark:text-slate-300">{{ formatIndoDate(selectedOrder.date) }}</div>
              </div>
            </div>

            <div class="pt-2">
              <label class="text-[9px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest block font-sans font-bold">Alamat Pengiriman Tujuan</label>
              <div class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">{{ selectedOrder.address }}</div>
            </div>
          </div>

          <!-- Milestones Area -->
          <div class="space-y-6 flex flex-col justify-start">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 dark:bg-slate-840 px-3 py-2 rounded border dark:border-slate-700">
              <h4 class="font-bold text-slate-800 dark:text-white text-[11px] uppercase tracking-wider font-sans font-semibold">Progress Shipping Milestone</h4>
              <span class="text-xs font-bold text-emerald-600 dark:text-emerald-400 font-sans tracking-wide font-bold bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded">{{ trackingPercentage }} Selesai</span>
            </div>
            <div class="status-bar dark:bg-slate-850 rounded-full overflow-hidden">
              <div class="status-progress rounded-full" :style="{ width: trackingPercentage }"></div>
            </div>
            
            <!-- Interactive milestones list -->
            <div class="space-y-5 relative pl-4 border-l-2 border-slate-200 dark:border-slate-700 ml-2">
              <div v-for="(step, i) in displayedMilestones" :key="i" class="flex items-start gap-4">
                <div class="mt-1 w-3 h-3 rounded-full bg-primary ring-4 ring-slate-100 dark:ring-slate-800 z-10 flex-shrink-0 animate-pulse"></div>
                <div>
                  <span class="text-xs font-bold leading-tight block" :class="{ 'text-primary dark:text-blue-400': i === 0, 'text-slate-500 dark:text-slate-400': i !== 0 }">
                    {{ step.title }}
                  </span>
                  <p class="text-[10px] text-slate-400 dark:text-slate-500 mt-1 leading-snug font-sans font-medium">{{ step.desc }}</p>
                  <p class="text-[9px] text-slate-400 font-mono tracking-tight uppercase mt-1">Waktu: {{ step.time }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Seek Prompt Empty state -->
    <section v-else id="emptyState" class="text-center py-20 bg-white dark:bg-slate-900 border dark:border-slate-800 border-dashed rounded-lg transition-colors">
      <span class="material-symbols-outlined text-[64px] text-slate-200 dark:text-slate-700">manage_search</span>
      <p class="text-slate-400 dark:text-slate-500 text-xs font-black uppercase tracking-widest mt-4">Pilih atau Masukkan No. DO pada kotak di atas untuk melihat status</p>
    </section>
  </div>
    `;
  },
  data() {
    return {
      orders: [],
      searchQuery: '',
      selectedOrder: null,
      statusFilter: '',
      newKeteranganPerjalanan: ''
    };
  },
  created() {
    this.loadOrders();
    
    // Listen to global order creation
    this.$windowListener = (e) => {
      if (e.detail && e.detail.doNum) {
        this.loadOrders();
      }
    };
    window.addEventListener('order-created', this.$windowListener);

    // Listen to direct track-order events
    this.$trackListener = (e) => {
      if (e.detail && e.detail.doNum) {
        this.loadOrders();
        this.searchQuery = e.detail.doNum;
        this.triggerSearch();
      }
    };
    window.addEventListener('track-order', this.$trackListener);
  },
  unmounted() {
    if (this.$windowListener) {
      window.removeEventListener('order-created', this.$windowListener);
    }
    if (this.$trackListener) {
      window.removeEventListener('track-order', this.$trackListener);
    }
  },
  computed: {
    filteredOrders() {
      let list = [...this.orders];
      if (this.statusFilter) {
        list = list.filter(o => o.status === this.statusFilter);
      }
      return list.reverse(); // Newest first
    },
    trackingPercentage() {
      if (!this.selectedOrder) return '0%';
      const maps = {
        'Pending Approval': '20%',
        'Confirmed': '40%',
        'In Transit': '70%',
        'Delivered': '90%',
        'Finished': '100%'
      };
      return maps[this.selectedOrder.status] || '10%';
    },
    displayedMilestones() {
      if (!this.selectedOrder) return [];
      
      const states = ['Pending Approval', 'Confirmed', 'In Transit', 'Delivered', 'Finished'];
      const currentIdx = states.indexOf(this.selectedOrder.status);
      
      const autoList = [];
      const descriptions = {
        'Pending Approval': 'Pesanan Dibuat, menunggu Approval oleh petugas UT-Daerah.',
        'Confirmed': 'Pesanan terkonfirmasi, barang dipersiapkan di Loket UT Pusat.',
        'In Transit': `Paket diserahkan ke ${this.selectedOrder.ekspedisi || 'Kurir'}, sedang dikirim ke Hub Logistik Utama.`,
        'Delivered': `Paket tiba di alamat tujuan (${this.selectedOrder.address.split('(')[0] || 'Alamat Mahasiswa'}).`,
        'Finished': `Selesai. Bahan Ajar diterima langsung oleh ${this.selectedOrder.studentName}.`
      };

      for (let i = 0; i <= currentIdx; i++) {
        const stateName = states[i];
        
        // Find custom trajectory for this state if matches, or push default
        const travelDetail = descriptions[stateName];
        autoList.push({
          status: stateName,
          title: this.getStatusMilestoneTitle(stateName),
          desc: travelDetail,
          time: this.selectedOrder.date ? `${this.selectedOrder.date} 1${i}:00 WIB` : 'Hari ini'
        });
      }

      // Merge manually-defined trajectory logs (if any) at the beginning (newest first)
      const customTraj = this.selectedOrder.status === 'Pending Approval'
        ? []
        : (this.selectedOrder.perjalanan || [])
            .filter(p => p.keterangan && !p.keterangan.includes('Pengajuan pesanan') && !p.keterangan.includes('Pesanan dikonfirmasi oleh Administrator'))
            .map(p => ({
              status: 'Custom',
              title: p.keterangan,
              desc: '',
              time: p.waktu || 'Baru-baru ini'
            }));

      // Return custom logs first, followed by default states backwards (newest milestone on top)
      return [...customTraj.reverse(), ...autoList.reverse()];
    }
  },
  methods: {
     loadOrders() {
      let orders = ApiService.getOrders();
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
      this.orders = orders;
    },
    getStatusMilestoneTitle(status) {
      const titles = {
        'Pending Approval': 'Pesanan Dibuat',
        'Confirmed': 'Pesanan Terkonfirmasi',
        'In Transit': 'Sedang Dikirim',
        'Delivered': 'Tiba di Tujuan',
        'Finished': 'Selesai Diterima'
      };
      return titles[status] || status;
    },
    formatIndoDate(dateStr) {
      if (!dateStr) return '-';
      try {
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        const months = [
          'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
          'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
        ];
        return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
      } catch (e) {
        return dateStr;
      }
    },
    triggerSearch() {
      const query = this.searchQuery.trim().toUpperCase();
      if (!query) {
        this.notify('Harap masukkan No. DO atau NIM untuk melacak!', 'info');
        return;
      }

      const found = this.orders.find(o => 
        o.doNum.toUpperCase() === query || 
        o.nim === query
      );

      if (found) {
        this.selectedOrder = found;
        this.notify(`Data Delivery Order ${found.doNum} berhasil ditemukan!`, 'success');
      } else {
        this.selectedOrder = null;
        this.notify('Maaf, nomor DO atau NIM tersebut tidak ditemukan pada log!', 'error');
      }
    },
    resetSearch() {
      this.searchQuery = '';
      this.selectedOrder = null;
    },
    selectOrderCard(item) {
      this.selectedOrder = item;
      this.searchQuery = item.doNum;
    },

    updateOrderStatus(newStatus) {
      if (!this.selectedOrder) return;
      
      const orders = ApiService.getOrders();
      const idx = orders.findIndex(o => o.doNum === this.selectedOrder.doNum);
      if (idx !== -1) {
        orders[idx].status = newStatus;
        ApiService.saveOrders(orders);
        this.orders = orders;
        this.selectedOrder = orders[idx];
        this.notify(`Status DO ${this.selectedOrder.doNum} diubah ke ${newStatus}!`, 'success');
        
        // Dispatch event for other components if needed
        window.dispatchEvent(new CustomEvent('order-updated', { detail: this.selectedOrder }));
      }
    },

    addTrajectory() {
      if (!this.newKeteranganPerjalanan.trim() || !this.selectedOrder) {
        this.notify('Keterangan laporan progress baru tidak boleh kosong!', 'error');
        return;
      }

      const timeStr = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const dateStr = new Date().toISOString().split('T')[0];
      const detailLog = {
        waktu: `${dateStr} ${timeStr} WIB`,
        keterangan: this.newKeteranganPerjalanan.trim()
      };

      const orders = ApiService.getOrders();
      const idx = orders.findIndex(o => o.doNum === this.selectedOrder.doNum);
      if (idx !== -1) {
        if (!orders[idx].perjalanan) {
          orders[idx].perjalanan = [];
        }
        orders[idx].perjalanan.push(detailLog);
        ApiService.saveOrders(orders);
        
        this.orders = orders;
        this.selectedOrder = orders[idx];
        this.newKeteranganPerjalanan = '';
        this.notify('Progress rincian perjalanan berhasil ditambahkan!', 'success');
      }
    },

    deleteActiveOrder() {
      if (!this.selectedOrder) return;
      if (confirm(`Apakah Anda benar-benar yakin ingin menghapus DO ${this.selectedOrder.doNum}?`)) {
        const deletedNum = this.selectedOrder.doNum;
        let orders = ApiService.getOrders();
        orders = orders.filter(o => o.doNum !== deletedNum);
        ApiService.saveOrders(orders);
        
        this.orders = orders;
        this.selectedOrder = null;
        this.searchQuery = '';
        this.notify(`Delivery Order ${deletedNum} berhasil dihapus dari sistem!`, 'success');
      }
    },

    notify(msg, type = 'info') {
      this.$emit('notify', { text: msg, type: type });
    }
  }
};

if (typeof window !== 'undefined') {
  window.DoTracking = DoTracking;
}

if (typeof Vue !== 'undefined' && typeof Vue.component === 'function') {
  Vue.component('do-tracking', DoTracking);
}
