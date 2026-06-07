(function() {
  // Safe LocalStorage Wrapper to prevent SecurityError under file:// protocol
  let safeStorage;
  let safeSessionStorage;
  if (window.safeStorage) {
    safeStorage = window.safeStorage;
  } else {
    try {
      const testKey = '__test_local_storage__';
      window.localStorage.setItem(testKey, testKey);
      window.localStorage.removeItem(testKey);
      safeStorage = window.localStorage;
    } catch (e) {
      console.warn("LocalStorage is not accessible (likely blocked by browser's Security Policies under file:// protocol). Switching to an in-memory storage fallback.");
      const memStore = {};
      safeStorage = {
        getItem(key) {
          return key in memStore ? memStore[key] : null;
        },
        setItem(key, value) {
          memStore[key] = String(value);
        },
        removeItem(key) {
          delete memStore[key];
        },
        clear() {
          for (const k in memStore) {
            delete memStore[k];
          }
        },
        get length() {
          return Object.keys(memStore).length;
        },
        key(index) {
          return Object.keys(memStore)[index] || null;
        }
      };
    }
    window.safeStorage = safeStorage;
  }

  if (window.safeSessionStorage) {
    safeSessionStorage = window.safeSessionStorage;
  } else {
    try {
      const testKey = '__test_session_storage__';
      window.sessionStorage.setItem(testKey, testKey);
      window.sessionStorage.removeItem(testKey);
      safeSessionStorage = window.sessionStorage;
    } catch (e) {
      console.warn("SessionStorage is not accessible. Switching to an in-memory storage fallback.");
      const memStore = {};
      safeSessionStorage = {
        getItem(key) {
          return key in memStore ? memStore[key] : null;
        },
        setItem(key, value) {
          memStore[key] = String(value);
        },
        removeItem(key) {
          delete memStore[key];
        },
        clear() {
          for (const k in memStore) {
            delete memStore[k];
          }
        },
        get length() {
          return Object.keys(memStore).length;
        },
        key(index) {
          return Object.keys(memStore)[index] || null;
        }
      };
    }
    window.safeSessionStorage = safeSessionStorage;
  }

  const FALLBACK_DATA = {
  "upbjjList": [
    "Jakarta",
    "Surabaya",
    "Makassar",
    "Padang",
    "Denpasar"
  ],
  "kategoriList": [
    "MK Wajib",
    "MK Pilihan",
    "Praktikum",
    "Problem-Based"
  ],
  "pengirimanList": [
    {
      "kode": "REG",
      "nama": "Reguler (3-5 hari)"
    },
    {
      "kode": "EXP",
      "nama": "Ekspres (1-2 hari)"
    }
  ],
  "paket": [
    {
      "kode": "PAKET-UT-001",
      "nama": "PAKET IPS Dasar",
      "isi": [
        "EKMA4116",
        "EKMA4115"
      ],
      "harga": 120000
    },
    {
      "kode": "PAKET-UT-002",
      "nama": "PAKET IPA Dasar",
      "isi": [
        "BIOL4201",
        "FISIP4001"
      ],
      "harga": 140000
    }
  ],
  "stok": [
    {
      "kode": "EKMA4116",
      "judul": "Pengantar Manajemen",
      "kategori": "MK Wajib",
      "upbjj": "Jakarta",
      "lokasiRak": "R1-A3",
      "harga": 65000,
      "qty": 28,
      "safety": 20,
      "catatanHTML": "<em>Edisi 2024, cetak ulang</em>"
    },
    {
      "kode": "EKMA4115",
      "judul": "Pengantar Akuntansi",
      "kategori": "MK Wajib",
      "upbjj": "Jakarta",
      "lokasiRak": "R1-A4",
      "harga": 60000,
      "qty": 7,
      "safety": 15,
      "catatanHTML": "<strong>Cover baru</strong>"
    },
    {
      "kode": "BIOL4201",
      "judul": "Biologi Umum (Praktikum)",
      "kategori": "Praktikum",
      "upbjj": "Surabaya",
      "lokasiRak": "R3-B2",
      "harga": 80000,
      "qty": 12,
      "safety": 10,
      "catatanHTML": "Butuh <u>pendingin</u> untuk kit basah"
    },
    {
      "kode": "FISIP4001",
      "judul": "Dasar-Dasar Sosiologi",
      "kategori": "MK Pilihan",
      "upbjj": "Makassar",
      "lokasiRak": "R2-C1",
      "harga": 55000,
      "qty": 2,
      "safety": 8,
      "catatanHTML": "Stok <i>menipis</i>, prioritaskan reorder"
    }
  ],
  "tracking": [
    {
      "DO2025-0001": {
        "nim": "041234567",
        "nama": "Budi Santoso",
        "status": "Dalam Perjalanan",
        "ekspedisi": "JNE",
        "tanggalKirim": "2025-08-25",
        "paket": "PAKET-UT-001",
        "total": 120000,
        "perjalanan": [
          {
            "waktu": "2025-08-25 10:12:20",
            "keterangan": "Penerimaan di Loket: TANGSEL"
          }
        ]
      }
    }
  ]
};

const ApiService = {
  async loadInitialData() {
    // If not loaded before or forced, fetch standard JSON database
    if (!safeStorage.getItem('ut_data_loaded_v4')) {
      // Clear old format keys from storage to prevent stale data mixing
      safeStorage.removeItem('ut_upbjj_list');
      safeStorage.removeItem('ut_packages');
      safeStorage.removeItem('ut_vue_stocks');
      safeStorage.removeItem('ut_orders');

      let data = null;
      try {
        const response = await fetch('./data/dataBahanAjar.json');
        data = await response.json();
      } catch (err) {
        console.warn('API: Fetch JSON failed (CORS or offline file:// protocol), using localized FALLBACK_DATA:', err);
        data = FALLBACK_DATA;
      }
      
      try {
        // Populate standard UPBJJ lists
        if (!safeStorage.getItem('ut_upbjj_list')) {
          const upbjjs = data.upbjjList.map(name => ({
            id: name,
            nama: "UT " + name,
            ekspedisi: data.pengirimanList.map(exp => exp.nama)
          }));
          safeStorage.setItem('ut_upbjj_list', JSON.stringify(upbjjs));
        }
        
        // Populate BMP packages
        if (!safeStorage.getItem('ut_packages')) {
          const packages = data.paket.map(pk => ({
            kode: pk.kode,
            nama: pk.nama,
            harga: pk.harga,
            isi: pk.isi || [],
            detail: (pk.isi || []).map(code => {
              const st = (data.stok || []).find(s => s.kode === code);
              return st ? `${code} - ${st.judul}` : code;
            })
          }));
          safeStorage.setItem('ut_packages', JSON.stringify(packages));
        }
        
        // Populate inventory materials stock
        if (!safeStorage.getItem('ut_vue_stocks')) {
          const initialStocks = (data.stok || []).map(item => ({
            foto: item.foto || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?q=80&w=200&auto=format&fit=crop',
            kode: item.kode,
            judul: item.judul,
            Kategori: item.kategori,
            upbjj: item.upbjj,
            lokasiRak: item.lokasiRak,
            qty: item.qty,
            safety: item.safety,
            harga: item.harga,
            catatanHTML: item.catatanHTML
          }));
          safeStorage.setItem('ut_vue_stocks', JSON.stringify(initialStocks));
        }

        // Initialize Delivery Orders if not exists
        if (!safeStorage.getItem('ut_orders')) {
          const initialOrders = [];
          if (Array.isArray(data.tracking)) {
            data.tracking.forEach(trackObj => {
              const doNum = Object.keys(trackObj)[0];
              if (!doNum) return;
              const tr = trackObj[doNum];
              
              const pkg = data.paket.find(p => p.kode === tr.paket);
              const packageName = pkg ? pkg.nama : tr.paket;

              let mappedStatus = 'Pending Approval';
              if (tr.status === 'Dalam Perjalanan') mappedStatus = 'In Transit';
              else if (tr.status === 'Terkirim') mappedStatus = 'Finished';

              initialOrders.push({
                id: doNum,
                doNum: doNum,
                studentName: tr.nama,
                nim: tr.nim,
                date: tr.tanggalKirim,
                moduleCode: tr.paket,
                packageName: packageName,
                status: mappedStatus,
                address: `UPBJJ ${tr.nama}`,
                ekspedisi: tr.ekspedisi + ' ' + (data.pengirimanList[0] ? data.pengirimanList[0].nama : 'Reguler'),
                total: `Rp ${tr.total.toLocaleString('id-ID')}`,
                perjalanan: tr.perjalanan || []
              });
            });
          }
          safeStorage.setItem('ut_orders', JSON.stringify(initialOrders));
        }

        safeStorage.setItem('ut_data_loaded_v4', 'true');
      } catch (err) {
        console.error('Error populating safeStorage with initial data:', err);
      }
    }
  },

  getStocks() {
    return JSON.parse(safeStorage.getItem('ut_vue_stocks') || '[]');
  },

  saveStocks(stocks) {
    safeStorage.setItem('ut_vue_stocks', JSON.stringify(stocks));
    // Dispatch local storage update event
    window.dispatchEvent(new CustomEvent('stocks-updated', { detail: stocks }));
  },

  getUpbjjList() {
    return JSON.parse(safeStorage.getItem('ut_upbjj_list') || '[]');
  },

  getPackages() {
    return JSON.parse(safeStorage.getItem('ut_packages') || '[]');
  },

  getOrders() {
    return JSON.parse(safeStorage.getItem('ut_orders') || '[]');
  },

  saveOrders(orders) {
    safeStorage.setItem('ut_orders', JSON.stringify(orders));
  },

  sanitizeOrders() {
    const orders = this.getOrders();
    let hasChanges = false;
    let nextSeq = 1;
    
    // First pass: find the maximum sequence number among standard DOs (DO2026-001, etc.)
    orders.forEach(o => {
      const match = o.doNum ? o.doNum.match(/^DO2026-(\d{3})$/) : null;
      if (match) {
        const num = parseInt(match[1], 10);
        if (num >= nextSeq) {
          nextSeq = num + 1;
        }
      }
    });

    // Second pass: rename any order that is non-standard (e.g. starting with "DO2026-N" or other random formats)
    orders.forEach(o => {
      if (!o.doNum || !o.doNum.match(/^DO2026-\d{3}$/)) {
        const newDo = `DO2026-${String(nextSeq).padStart(3, '0')}`;
        o.id = newDo;
        o.doNum = newDo;
        nextSeq++;
        hasChanges = true;
      }
    });

    if (hasChanges) {
      this.saveOrders(orders);
    }
  }
};

// Global context attachment
if (typeof window !== 'undefined') {
  window.ApiService = ApiService;
}
})();
