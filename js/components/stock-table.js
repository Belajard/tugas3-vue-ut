const StockTable = {
  props: {
    userRole: { type: String, required: true },
    userName: { type: String, required: true },
    userInitial: { type: String, required: true }
  },
  get template() {
    return document.querySelector('#tpl-stock') ? '#tpl-stock' : `
  <div class="space-y-8">
    <!-- Summary Stats -->
    <div id="admin-stock-summary" class="grid grid-cols-1 gap-6" :class="userRole === 'Mahasiswa' ? 'md:grid-cols-3' : 'md:grid-cols-4'">
      <div class="bento-card p-6 border-l-4 border-primary bg-white dark:bg-slate-900 shadow-sm rounded-lg transition-transform hover:scale-[1.01]">
        <p class="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase mb-1 tracking-widest">Total Jenis Modul</p>
        <h4 class="text-2xl font-black dark:text-white leading-none">{{ totalJenisModul }}</h4>
      </div>
      <div class="bento-card p-6 border-l-4 border-amber-500 bg-white dark:bg-slate-900 shadow-sm rounded-lg transition-transform hover:scale-[1.01]">
        <p class="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase mb-1 tracking-widest">Stok Menipis (Warning)</p>
        <h4 class="text-2xl font-black text-amber-600 leading-none">{{ totalStokMenipis }}</h4>
      </div>
      <div class="bento-card p-6 border-l-4 border-red-500 bg-white dark:bg-slate-900 shadow-sm rounded-lg transition-transform hover:scale-[1.01]">
        <p class="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase mb-1 tracking-widest">Stok Kosong (Oos)</p>
        <h4 class="text-2xl font-black text-red-500 leading-none">{{ totalStokKosong }}</h4>
      </div>
      <div v-if="userRole !== 'Mahasiswa'" class="bento-card p-6 border-l-4 border-emerald-500 bg-white dark:bg-slate-900 shadow-sm rounded-lg transition-transform hover:scale-[1.01]">
        <p class="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase mb-1 tracking-widest">Total Unit Tersedia</p>
        <h4 class="text-2xl font-black text-emerald-600 leading-none">{{ totalUnitTersedia.toLocaleString() }}</h4>
      </div>
    </div>

    <!-- Add Stock Section (Shown To Administrators only) -->
    <section v-if="userRole === 'Admin'" id="add-stock-section">
      <div class="card p-6 bg-white dark:bg-slate-900 dark:border-slate-800 transition-colors shadow-lg border-t-4 border-t-primary rounded-lg">
        <div class="flex items-center gap-2 mb-6">
          <span class="material-symbols-outlined text-accent">add_circle</span>
          <h2 class="text-xs font-black font-sans text-primary dark:text-secondary uppercase tracking-wider">Form Tambah Stok Bahan Ajar Baru</h2>
        </div>
        
        <form @submit.prevent="addNewStock" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- FOTO PRODUK -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">FOTO PRODUK</label>
            <input type="file" id="foto" accept="image/*" @change="handleFileUpload" class="block w-full text-[10px] text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-dark cursor-pointer border border-slate-100 dark:border-slate-800 rounded bg-slate-50 dark:bg-slate-800">
          </div>
          
          <!-- KODE BARANG -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">KODE MATA KULIAH *</label>
            <input type="text" v-model="newKode" placeholder="Contoh: ASIP4301" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white uppercase outline-none focus:ring-2 focus:ring-primary" @keydown.enter="addNewStock">
            <span v-if="errors.kode" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ errors.kode }}</span>
          </div>
          
          <!-- NAMA BARANG -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">NAMA BAHAN AJAR / JUDUL *</label>
            <input type="text" v-model="newJudul" placeholder="Contoh: Pengantar Komunikasi" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="addNewStock">
            <span v-if="errors.judul" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ errors.judul }}</span>
          </div>
          
          <!-- JENIS BARANG -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">KATEGORI MATA KULIAH</label>
            <select v-model="newKategori" class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border dark:border-slate-700 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary">
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>

          <!-- UT DAERAH -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">UT-DAERAH *</label>
            <select v-model="newUPBJJ" class="w-full bg-slate-50 dark:bg-slate-800 dark:text-white border dark:border-slate-700 rounded px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-primary">
              <option value="" disabled>-- Pilih UT-Daerah --</option>
              <option v-for="u in upbjjs" :key="u.id" :value="u.id">{{ u.nama }}</option>
            </select>
            <span v-if="errors.upbjj" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ errors.upbjj }}</span>
          </div>

          <!-- LOKASI RAK * -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">LOKASI RAK *</label>
            <input type="text" v-model="newLokasiRak" placeholder="Contoh: Rak C-02" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="addNewStock">
            <span v-if="errors.lokasiRak" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ errors.lokasiRak }}</span>
          </div>

          <!-- HARGA SATUAN -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">HARGA SATUAN (Rp) *</label>
            <input type="number" v-model.number="newHarga" placeholder="Contoh: 50000" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="addNewStock">
            <span v-if="errors.harga" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ errors.harga }}</span>
          </div>

          <!-- STOK QTY & SAFETY -->
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-nowrap">QTY STOK & SAFETY LIMIT</label>
            <div class="grid grid-cols-2 gap-2">
              <input type="number" v-model.number="newQty" placeholder="Qty" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="addNewStock">
              <input type="number" v-model.number="newSafety" placeholder="Safety" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="addNewStock">
            </div>
            <span v-if="errors.qty" class="text-[9px] text-red-500 font-bold block">{{ errors.qty }}</span>
            <span v-if="errors.safety" class="text-[9px] text-red-500 font-bold block">{{ errors.safety }}</span>
          </div>

          <!-- CATATAN AS HTML -->
          <div class="md:col-span-2 lg:col-span-4 space-y-1">
            <label class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">CATATAN KHUSUS</label>
            <input type="text" v-model="newCatatan" placeholder="Contoh: Cover <strong>hijau</strong> muda, laminasi doff." class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="addNewStock">
          </div>

          <div class="md:col-span-2 lg:col-span-4 flex justify-end pt-2">
            <button type="submit" class="btn-primary bg-primary text-white font-bold px-8 py-2.5 rounded shadow-lg text-[10px] uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all">
              + DAFTARKAN BARANG
            </button>
          </div>
        </form>
      </div>
    </section>

    <!-- Table and Filters container -->
    <div class="card overflow-hidden flex flex-col bg-white dark:bg-slate-900 dark:border-slate-800 transition-colors shadow-xl rounded-lg">
      <div class="p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex flex-col space-y-4">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 class="text-sm font-black font-sans text-primary dark:text-secondary uppercase">Daftar Bahan Ajar Terdaftar</h3>
          <button @click="resetFilters" class="px-3 py-1 bg-red-600/10 hover:bg-red-600/20 text-red-600 dark:text-red-400 rounded text-[9px] font-black uppercase tracking-widest self-end transition-all">
            ↺ RESET FILTER
          </button>
        </div>

        <!-- Filtering Interface -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 pt-2">
          <!-- Quick Search -->
          <div class="space-y-1 col-span-1 lg:col-span-1">
            <label class="text-[8px] font-black uppercase tracking-wider text-slate-400">Pencarian</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 text-xs">search</span>
              <input type="text" v-model="filterSearch" placeholder="Cari kode/nama..." class="w-full pl-7 pr-3 py-1.5 border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white rounded text-[10px] outline-none">
            </div>
          </div>

          <!-- UT Daerah Filter (Dependent Anchor) -->
          <div class="space-y-1">
            <label class="text-[8px] font-black uppercase tracking-wider text-slate-400">UT-Daerah</label>
            <select v-model="filterUPBJJ" class="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1.5 text-[10px] outline-none dark:text-white">
              <option value="">Semua UT-Daerah</option>
              <option v-for="u in upbjjs" :key="u.id" :value="u.id">{{ u.nama }}</option>
            </select>
          </div>

          <!-- Kategori Filter (DEPENDENT OPTION: Only appears when UT Daerah is chosen!) -->
          <div class="space-y-1 transition-all duration-300" v-if="filterUPBJJ">
            <label class="text-[8px] font-black uppercase tracking-wider text-amber-500 font-bold">Kategori (Dependent : {{ filterUPBJJ }})</label>
            <select v-model="filterKategori" class="w-full bg-white dark:bg-slate-800 border border-amber-500 rounded px-2 py-1.5 text-[10px] outline-none dark:text-white">
              <option value="">Semua Kategori</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>

          <!-- Sort Key -->
          <div class="space-y-1">
            <label class="text-[8px] font-black uppercase tracking-wider text-slate-400">Urutkan Berdasarkan</label>
            <div class="flex gap-1">
              <select v-model="sortBy" class="flex-grow bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1.5 text-[10px] outline-none dark:text-white">
                <option value="judul">Judul (Nama)</option>
                <option value="stock">Stok (Qty)</option>
                <option value="harga">Harga</option>
              </select>
              <select v-model="sortOrder" class="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-1.5 text-[10px] outline-none dark:text-white">
                <option value="asc">▲</option>
                <option value="desc">▼</option>
              </select>
            </div>
          </div>

          <!-- Low Stock Toggle -->
          <div class="flex items-center gap-2 pt-4 pl-1">
            <input type="checkbox" id="lowStockToggle" v-model="filterLowStockOnly" class="w-3.5 h-3.5 rounded border-amber-300 text-amber-500 focus:ring-amber-400 cursor-pointer">
            <label for="lowStockToggle" class="text-[9px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400 cursor-pointer">Reorder Alert (Stok &lt; Safety / Kosong)</label>
          </div>
        </div>
      </div>

      <!-- Table Content -->
      <div class="flex-grow overflow-auto custom-scrollbar h-[500px] bg-white dark:bg-slate-900 relative z-0">
        <table class="w-full min-w-[1000px] text-left text-xs bg-white dark:bg-slate-900">
          <thead class="bg-white dark:bg-slate-900 sticky top-0 uppercase text-[9px] font-black tracking-widest text-slate-500 border-b border-slate-100 dark:border-slate-800 z-30 transition-colors shadow-sm">
            <tr>
              <th class="px-6 py-4">Gambar</th>
              <th class="px-6 py-4">Kode / Judul</th>
              <th class="px-6 py-4">Kategori</th>
              <th class="px-6 py-4">UT-Daerah</th>
              <th class="px-6 py-4">Lokasi Rak</th>
              <th class="px-6 py-4 text-right">Harga</th>
              <th class="px-6 py-4 text-right">Stok (Qty / Safety)</th>
              <th class="px-6 py-4 text-center">Status</th>
              <th class="px-6 py-4 text-center" v-if="userRole === 'Admin'">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-800/80">
            <tr v-if="filteredAndSortedStocks.length === 0">
              <td colspan="9" class="px-6 py-12 text-center text-slate-400 font-medium">
                <span class="material-symbols-outlined text-4xl mb-2 text-slate-300">hourglass_empty</span>
                <p>Tidak ada data bahan ajar yang cocok dengan kriteria filter.</p>
              </td>
            </tr>
            <tr v-for="item in filteredAndSortedStocks" :key="item.kode" class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors duration-200">
              <td class="px-6 py-4">
                <div class="w-12 h-16 rounded overflow-hidden shadow border dark:border-slate-800 bg-slate-50">
                   <img :src="item.foto || '/assets/kepemimpinan.jpg'" alt="Cover" class="w-full h-full object-cover">
                </div>
              </td>
              <td class="px-6 py-4">
                <div>
                  <span class="font-mono text-[10px] font-bold text-primary dark:text-secondary tracking-wider block bg-blue-50 dark:bg-blue-950/20 px-1 py-0.5 rounded w-max">{{ item.kode }}</span>
                  <span class="font-sans font-bold text-xs text-slate-850 dark:text-slate-100 mt-1 block max-w-xs">{{ item.judul }}</span>
                </div>
              </td>
              <td class="px-6 py-4">
                <span class="font-bold text-[10px] uppercase tracking-wide text-slate-500 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{{ item.Kategori }}</span>
              </td>
              <td class="px-6 py-4">
                <span class="font-sans font-medium text-xs">{{ getUpbjjName(item.upbjj) }}</span>
              </td>
              <td class="px-6 py-4">
                <span class="font-mono text-xs text-indigo-600 dark:text-indigo-400 font-bold uppercase">{{ item.lokasiRak }}</span>
              </td>
              <td class="px-6 py-4 text-right">
                <span class="font-mono font-bold text-xs">{{ formatRupiah(item.harga) }}</span>
              </td>
              <td class="px-6 py-4 text-right">
                <div class="font-mono text-xs text-slate-700 dark:text-slate-300">
                  <span class="font-black" :class="{'text-red-500': item.qty === 0, 'text-amber-500': item.qty > 0 && item.qty < item.safety}">{{ item.qty }} buah</span>
                  <span class="text-slate-400 font-normal"> / {{ item.safety }} buah</span>
                </div>
              </td>
              <td class="px-6 py-4 text-center">
                <div class="relative group cursor-pointer inline-block">
                  <status-badge :qty="item.qty" :safety="item.safety"></status-badge>
                  <!-- Tooltip containing notes (HTML rendered safely) -->
                  <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 dark:bg-slate-700 text-white text-[10px] rounded shadow-lg z-50 text-left pointer-events-none transition-all border dark:border-slate-600">
                    <p class="font-bold border-b border-white/20 pb-1 mb-1 text-[9px] uppercase tracking-wider text-accent">Catatan Khusus:</p>
                    <div v-html="item.catatanHTML || 'Tidak ada catatan khusus.'"></div>
                    <div class="absolute top-full left-1/2 -translate-x-1/2 border-medium border-t-slate-800 dark:border-t-slate-700 border-x-transparent border-b-transparent mt-[-1px]"></div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 text-center" v-if="userRole === 'Admin'">
                <div class="flex items-center justify-center gap-2">
                  <button @click="openEditModal(item)" class="p-1 px-2 bg-blue-500/10 hover:bg-blue-500 text-blue-500 hover:text-white rounded text-[10px] font-bold uppercase transition-all flex items-center gap-1" title="Edit">
                    <span class="material-symbols-outlined text-xs">edit</span>
                    Edit
                  </button>
                  <button @click="confirmDelete(item)" class="p-1 px-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded text-[10px] font-bold uppercase transition-all flex items-center gap-1" title="Hapus">
                    <span class="material-symbols-outlined text-xs">delete</span>
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="p-3 bg-slate-50/80 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 text-center">
        <p class="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
          TOTAL ITEMS: {{ filteredAndSortedStocks.length }} / {{ stocks.length }}
        </p>
      </div>
    </div>

    <!-- Edit Stock Modal Component/Div -->
    <div v-show="showEditModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all duration-300" style="display: none;">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-xl shadow-2xl p-6 max-h-[90vh] overflow-y-auto border dark:border-slate-800 animate-in zoom-in duration-200">
        <div class="flex items-center justify-between mb-4 pb-2 border-b dark:border-slate-800">
          <h3 class="text-sm font-bold text-primary dark:text-secondary uppercase mb-0 flex items-center gap-2">
            <span class="material-symbols-outlined">edit_note</span>
            Edit Data Bahan Ajar
          </h3>
          <button @click="closeEditModal" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <span class="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
        
        <form @submit.prevent="saveEdit" class="space-y-4">
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">UPLOAD FOTO BARU</label>
            <input type="file" @change="handleEditImageUpload" accept="image/*" class="block w-full text-xs text-slate-500 file:mr-4 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-dark cursor-pointer">
            <img v-if="editItem.foto" :src="editItem.foto" alt="preview" class="mt-2 h-16 w-16 object-cover rounded shadow-md border border-slate-100">
          </div>
          
          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">KODE BARANG (Read Only)</label>
            <input type="text" :value="editItem.kode" disabled class="w-full bg-slate-100 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-slate-400 font-bold uppercase cursor-not-allowed">
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">JUDUL / NAMA BARANG *</label>
            <input type="text" v-model="editItem.judul" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="saveEdit">
            <span v-if="editErrors.judul" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ editErrors.judul }}</span>
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">LOKASI RAK *</label>
            <input type="text" v-model="editItem.lokasiRak" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white uppercase outline-none focus:ring-2 focus:ring-primary" @keydown.enter="saveEdit">
            <span v-if="editErrors.lokasiRak" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ editErrors.lokasiRak }}</span>
          </div>

          <div class="grid grid-cols-2 gap-2">
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">JUMLAH STOK *</label>
              <input type="number" v-model.number="editItem.qty" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="saveEdit">
              <span v-if="editErrors.qty" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ editErrors.qty }}</span>
            </div>
            <div class="space-y-1">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SAFETY STOCK *</label>
              <input type="number" v-model.number="editItem.safety" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="saveEdit">
              <span v-if="editErrors.safety" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ editErrors.safety }}</span>
            </div>
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">HARGA SATUAN (Rp) *</label>
            <input type="number" v-model.number="editItem.harga" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="saveEdit">
            <span v-if="editErrors.harga" class="text-[9px] text-red-500 font-bold block mt-0.5">{{ editErrors.harga }}</span>
          </div>

          <div class="space-y-1">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest">CATATAN KHUSUS (HTML SUPPORTED)</label>
            <input type="text" v-model="editItem.catatanHTML" class="w-full bg-slate-50 dark:bg-slate-800 border dark:border-slate-700 px-3 py-2 text-xs rounded dark:text-white outline-none focus:ring-2 focus:ring-primary" @keydown.enter="saveEdit">
          </div>

          <div class="flex gap-2 pt-2">
            <button type="button" @click="closeEditModal" class="flex-grow py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-colors uppercase">BATAL</button>
            <button type="submit" class="flex-grow py-2 text-xs font-bold bg-primary text-white rounded shadow-md hover:brightness-110 uppercase">SIMPAN PERUBAHAN</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Reusable Confirmation Delete Dialog -->
    <div v-show="showDeleteModal" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all duration-300" style="display: none;">
      <div class="bg-white dark:bg-slate-900 w-full max-w-sm rounded-xl shadow-2xl p-6 border dark:border-slate-800 animate-in zoom-in duration-200">
        <h3 class="text-sm font-bold text-red-600 dark:text-red-400 uppercase mb-2 flex items-center gap-2">
          <span class="material-symbols-outlined">warning</span>
          Konfirmasi Penghapusan
        </h3>
        <p class="text-xs text-slate-600 dark:text-slate-300 mb-6">
          Apakah Anda yakin ingin menghapus bahan ajar <strong class="text-slate-800 dark:text-white font-black">{{ itemToDelete ? itemToDelete.judul : '' }}</strong> dari basis data logistik? Tindakan ini permanen.
        </p>
        <div class="flex gap-2">
          <button type="button" @click="closeDeleteModal" class="flex-grow py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-colors uppercase">BATAL</button>
          <button type="button" @click="deleteItem" class="flex-grow py-2 text-xs font-bold bg-red-600 text-white rounded shadow-md hover:bg-red-700 uppercase">YA, HAPUS</button>
        </div>
      </div>
    </div>
  </div>
  `;
  },
  data() {
    return {
      stocks: [],
      upbjjs: [],
      categories: ['MK Wajib', 'MK Pilihan', 'Praktikum', 'Problem-Based'],
      
      // Filter & Sort State
      filterSearch: '',
      filterUPBJJ: '',
      filterKategori: '',
      sortBy: 'judul',
      sortOrder: 'asc',
      filterLowStockOnly: false,

      // Modal Triggers
      showEditModal: false,
      showDeleteModal: false,
      editItem: {
        kode: '',
        judul: '',
        Kategori: '',
        upbjj: '',
        lokasiRak: '',
        qty: 0,
        safety: 0,
        harga: 0,
        catatanHTML: '',
        foto: ''
      },
      itemToDelete: null,

      // Form validation error pools
      errors: {},
      editErrors: {},

      // Form new stock state
      newFoto: '',
      newKode: '',
      newJudul: '',
      newKategori: 'MK Wajib',
      newUPBJJ: '',
      newLokasiRak: '',
      newHarga: null,
      newQty: null,
      newSafety: null,
      newCatatan: ''
    };
  },
  created() {
    this.loadData();
  },
  watch: {
    // If UPBJJ filter is turned off, reset Dependent Kategori filter!
    filterUPBJJ(newVal) {
      if (!newVal) {
        this.filterKategori = '';
      }
    }
  },
  computed: {
    totalJenisModul() {
      return this.stocks.length;
    },
    totalStokMenipis() {
      return this.stocks.filter(s => s.qty > 0 && s.qty < s.safety).length;
    },
    totalStokKosong() {
      return this.stocks.filter(s => s.qty === 0).length;
    },
    totalUnitTersedia() {
      return this.stocks.reduce((acc, s) => acc + (s.qty || 0), 0);
    },
    
    // Core Reactive Filter and Sorter
    filteredAndSortedStocks() {
      let result = [...this.stocks];

      // 1. Text Search Filter
      if (this.filterSearch.trim()) {
        const query = this.filterSearch.toLowerCase();
        result = result.filter(s => 
          s.kode.toLowerCase().includes(query) || 
          s.judul.toLowerCase().includes(query)
        );
      }

      // 2. UPBJJ Filter
      if (this.filterUPBJJ) {
        result = result.filter(s => s.upbjj === this.filterUPBJJ);

        // 3. Dependent Category Filter (only applicable when UPBJJ is active!)
        if (this.filterKategori) {
          result = result.filter(s => s.Kategori === this.filterKategori);
        }
      }

      // 4. Low Stock Alarm Filter (Reorder list indicator)
      if (this.filterLowStockOnly) {
        result = result.filter(s => s.qty === 0 || s.qty < s.safety);
      }

      // 5. Sorting Logic
      result.sort((a, b) => {
        let modifier = this.sortOrder === 'desc' ? -1 : 1;
        
        if (this.sortBy === 'judul') {
          return a.judul.localeCompare(b.judul) * modifier;
        } else if (this.sortBy === 'stock') {
          return (a.qty - b.qty) * modifier;
        } else if (this.sortBy === 'harga') {
          return (a.harga - b.harga) * modifier;
        }
        return 0;
      });

      return result;
    }
  },
  methods: {
    loadData() {
      this.stocks = ApiService.getStocks();
      this.upbjjs = ApiService.getUpbjjList();
    },
    resetFilters() {
      this.filterSearch = '';
      this.filterUPBJJ = '';
      this.filterKategori = '';
      this.sortBy = 'judul';
      this.sortOrder = 'asc';
      this.filterLowStockOnly = false;
      this.notify('Filter berhasil disetel ulang.', 'info');
    },
    getUpbjjName(upbjjId) {
      const found = this.upbjjs.find(u => u.id === upbjjId);
      return found ? found.nama : upbjjId;
    },
    formatRupiah(value) {
      if (value === undefined || value === null) return 'Rp 0';
      return 'Rp ' + Number(value).toLocaleString('id-ID');
    },

    // Handle single stock addition
    addNewStock() {
      this.errors = {};
      const codePattern = /^[A-Z]{4}[0-9]/;

      // Validations
      if (!this.newKode.trim()) {
        this.errors.kode = 'Kode Mata Kuliah wajib diisi!';
      } else if (this.stocks.some(s => s.kode.toUpperCase() === this.newKode.trim().toUpperCase())) {
        this.errors.kode = 'Kode Mata Kuliah ini sudah terdaftar!';
      }

      if (!this.newJudul.trim()) {
        this.errors.judul = 'Nama Bahan Ajar wajib diisi!';
      }

      if (!this.newUPBJJ) {
        this.errors.upbjj = 'Pilih UT-Daerah tujuan!';
      }

      if (!this.newLokasiRak.trim()) {
        this.errors.lokasiRak = 'Lokasi pencatatan Rak wajib diisi!';
      }

      if (this.newHarga === null || this.newHarga === '') {
        this.errors.harga = 'Harga satuan bahan ajar wajib diisi!';
      } else if (isNaN(this.newHarga) || this.newHarga < 0) {
        this.errors.harga = 'Harga tidak boleh negatif!';
      }

      if (this.newQty === null || this.newQty === '') {
        this.errors.qty = 'Jumlah unit stok wajib diisi!';
      } else if (isNaN(this.newQty) || this.newQty < 0) {
        this.errors.qty = 'Jumlah stok tidak boleh negatif!';
      }

      if (this.newSafety === null || this.newSafety === '') {
        this.errors.safety = 'Safety limit stok wajib diisi!';
      } else if (isNaN(this.newSafety) || this.newSafety < 0) {
        this.errors.safety = 'Safety stock tidak boleh negatif!';
      }

      // Stop if validation error
      if (Object.keys(this.errors).length > 0) {
        return;
      }

      // All looks good, save a new stock item
      const newItem = {
        foto: this.newFoto || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=200&auto=format&fit=crop',
        kode: this.newKode.trim().toUpperCase(),
        judul: this.newJudul.trim(),
        Kategori: this.newKategori,
        upbjj: this.newUPBJJ,
        lokasiRak: this.newLokasiRak.trim().toUpperCase(),
        qty: parseInt(this.newQty),
        safety: parseInt(this.newSafety),
        harga: parseInt(this.newHarga),
        catatanHTML: this.newCatatan.trim()
      };

      this.stocks.push(newItem);
      ApiService.saveStocks(this.stocks);
      this.notify(`Bahan ajar ${newItem.judul} berhasil didaftarkan!`, 'success');

      // Clear the form fields
      this.newFoto = '';
      this.newKode = '';
      this.newJudul = '';
      this.newUPBJJ = '';
      this.newLokasiRak = '';
      this.newHarga = null;
      this.newQty = null;
      this.newSafety = null;
      this.newCatatan = '';
      
      const fileInput = document.getElementById('foto');
      if (fileInput) fileInput.value = '';
    },

    // Handle File Upload to Base64
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.newFoto = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    },

    // Edit modal triggers
    openEditModal(item) {
      this.editItem = { ...item };
      this.editErrors = {};
      this.showEditModal = true;
    },
    closeEditModal() {
      this.showEditModal = false;
    },
    handleEditImageUpload(event) {
      const file = event.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
          this.editItem.foto = e.target.result;
        };
        reader.readAsDataURL(file);
      }
    },
    saveEdit() {
      this.editErrors = {};

      if (!this.editItem.judul.trim()) {
        this.editErrors.judul = 'Nama Bahan Ajar wajib diisi!';
      }
      if (!this.editItem.lokasiRak.trim()) {
        this.editErrors.lokasiRak = 'Lokasi rak wajib diisi!';
      }
      if (this.editItem.harga === null || this.editItem.harga === '') {
        this.editErrors.harga = 'Harga satuan wajib diisi!';
      } else if (isNaN(this.editItem.harga) || this.editItem.harga < 0) {
        this.editErrors.harga = 'Harga tidak boleh negatif!';
      }
      if (this.editItem.qty === null || this.editItem.qty === '') {
        this.editErrors.qty = 'Qty stok wajib diisi!';
      } else if (isNaN(this.editItem.qty) || this.editItem.qty < 0) {
        this.editErrors.qty = 'Qty tidak boleh negatif!';
      }
      if (this.editItem.safety === null || this.editItem.safety === '') {
        this.editErrors.safety = 'Safety stock wajib diisi!';
      } else if (isNaN(this.editItem.safety) || this.editItem.safety < 0) {
        this.editErrors.safety = 'Safety stock tidak boleh negatif!';
      }

      if (Object.keys(this.editErrors).length > 0) {
        return;
      }

      // Update in collection
      const index = this.stocks.findIndex(s => s.kode === this.editItem.kode);
      if (index !== -1) {
        this.stocks[index] = { ...this.editItem };
        ApiService.saveStocks(this.stocks);
        this.notify('Perubahan data bahan ajar berhasil disimpan!', 'success');
        this.showEditModal = false;
      }
    },

    // Delete flow triggers
    confirmDelete(item) {
      this.itemToDelete = item;
      this.showDeleteModal = true;
    },
    closeDeleteModal() {
      this.showDeleteModal = false;
      this.itemToDelete = null;
    },
    deleteItem() {
      if (this.itemToDelete) {
        this.stocks = this.stocks.filter(s => s.kode !== this.itemToDelete.kode);
        ApiService.saveStocks(this.stocks);
        this.notify(`Bahan ajar ${this.itemToDelete.judul} berhasil dihapus!`, 'success');
        this.showDeleteModal = false;
        this.itemToDelete = null;
      }
    },

    // Notification proxy helper
    notify(msg, type = 'info') {
      this.$emit('notify', { text: msg, type: type });
    }
  }
};

if (typeof window !== 'undefined') {
  window.StockTable = StockTable;
}

if (typeof Vue !== 'undefined' && typeof Vue.component === 'function') {
  Vue.component('ba-stock-table', StockTable);
}
