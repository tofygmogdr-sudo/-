// تسجيل الدخول
const loginForm = document.querySelector('form');
if(loginForm){
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    showToast('✅ تم تسجيل الدخول بنجاح!');
  });
}
