// Toast
function showToast(message) {
  let toast = document.createElement('div');
  toast.className = 'toast show';
  toast.innerText = message;
  document.body.appendChild(toast);
  setTimeout(() => { toast.remove(); }, 3000);
}

// Modal (Ajax simulation)
function loadModal(modalId, content) {
  const modal = new bootstrap.Modal(document.getElementById(modalId));
  document.getElementById('modalContent').innerHTML = 'جاري التحميل...';
  setTimeout(() => {
    document.getElementById('modalContent').innerHTML = content;
  }, 1000);
  modal.show();
}

// Example button
const modalBtn = document.getElementById('openModal');
if(modalBtn){
  modalBtn.addEventListener('click', () => {
    loadModal('ajaxModal', '<h5>تفاصيل المستشفى</h5><p>يوفر المستشفى جميع الخدمات الطبية الحديثة.</p>');
  });
}
// تهيئة مكتبة AOS لجميع الصفحات
AOS.init({
  duration: 1000,
  once: true
});
