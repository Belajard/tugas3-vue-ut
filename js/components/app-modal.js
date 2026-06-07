const AppModal = {
  props: {
    show: { type: Boolean, required: true },
    title: { type: String, default: 'Notification' }
  },
  get template() {
    return document.querySelector('#tpl-modal') ? '#tpl-modal' : `
    <div v-show="show" class="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all duration-300" style="display: none;">
      <div class="bg-white dark:bg-slate-900 w-full max-w-md rounded-xl shadow-2xl p-6 border dark:border-slate-800 animate-in zoom-in duration-200">
        <!-- Modal Header -->
        <div class="flex items-center justify-between mb-4 pb-2 border-b dark:border-slate-800">
          <h3 class="text-sm font-black text-primary dark:text-secondary uppercase mb-0 flex items-center gap-2">
            <slot name="header">
              {{ title }}
            </slot>
          </h3>
          <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <span class="material-symbols-outlined text-sm">close</span>
          </button>
        </div>

        <!-- Modal Body -->
        <div class="space-y-4 text-xs font-normal text-slate-600 dark:text-slate-300">
          <slot></slot>
        </div>

        <!-- Modal Footer -->
        <div class="flex gap-2 pt-4 mt-4 border-t dark:border-slate-800 justify-end">
          <slot name="footer">
            <button @click="$emit('close')" class="px-4 py-2 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded transition-colors uppercase">
              Tutup
            </button>
          </slot>
        </div>
      </div>
    </div>
    `;
  },
  emits: ['close']
};

if (typeof window !== 'undefined') {
  window.AppModal = AppModal;
}

if (typeof Vue !== 'undefined' && typeof Vue.component === 'function') {
  Vue.component('app-modal', AppModal);
}
