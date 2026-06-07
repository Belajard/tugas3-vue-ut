const StatusBadge = {
  props: {
    qty: { type: Number, required: true },
    safety: { type: Number, required: true }
  },
  get template() {
    return document.querySelector('#tpl-status') ? '#tpl-status' : `
  <div class="inline-block">
    <span v-if="status === 'Aman'" class="px-2 py-0.5 rounded text-[8px] font-black uppercase bg-green-50 text-emerald-600 dark:bg-emerald-950/20">
      ✔ Aman
    </span>
    <span v-else-if="status === 'Menipis'" class="px-2 py-0.5 rounded text-[8px] font-black uppercase bg-amber-50 text-amber-500 dark:bg-amber-950/20">
      ⚠ Menipis
    </span>
    <span v-else-if="status === 'Kosong'" class="px-2 py-0.5 rounded text-[8px] font-black uppercase bg-red-50 text-red-500 dark:bg-red-950/20 animate-pulse">
      ✖ Kosong
    </span>
    <span v-else class="px-2 py-0.5 rounded text-[8px] font-black uppercase bg-slate-50 text-slate-500 dark:bg-slate-800">
      {{ status }}
    </span>
  </div>
    `;
  },
  computed: {
    status() {
      if (this.qty === 0) return 'Kosong';
      if (this.qty < this.safety) return 'Menipis';
      return 'Aman';
    }
  }
};

if (typeof window !== 'undefined') {
  window.StatusBadge = StatusBadge;
}

if (typeof Vue !== 'undefined' && typeof Vue.component === 'function') {
  Vue.component('status-badge', StatusBadge);
}
