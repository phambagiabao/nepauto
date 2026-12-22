//Bộ ảnh sản phẩm
const images = [
    'assets/cb1b6b9a434b42de.webp',
    'assets/37eff80190453c50.webp',
    'assets/17354537fa84faf2.webp',
    'assets/b881ce2f47089dc8.webp',
    'assets/8e4377f3c76ecc2d.webp',
    'assets/efb7fe5ccd730734.webp',
    'assets/fccf42f784ce2c6f.webp'
];
const mainImg = document.getElementById('mainProductImage');
const thumbs = document.getElementById('thumbs');
if (thumbs && mainImg) {
for (let i = 0; i < images.length; i++) {
    let button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<img src="' + images[i] + '" alt="Ảnh sản phẩm ' + (i + 1) + '">';
    button.setAttribute('aria-label', 'Xem ảnh ' + (i + 1));
    button.onclick = function () { selectImage(i); };
    thumbs.appendChild(button);
}
function selectImage(index) {
    mainImg.src = images[index];
    let buttons = thumbs.querySelectorAll('button');
    for (let i = 0; i < buttons.length; i++) {
        buttons[i].classList.toggle('selected', i === index);
        buttons[i].setAttribute('aria-pressed', String(i === index));
    }
}
selectImage(0);
}

//Số lượng và giá tiền
let q = 1;
let price = 249000;
function money(n) { return n.toLocaleString('vi-VN') + '₫'; }
function renderTotals() {
    if (!document.getElementById('quantity')) return;
    document.getElementById('quantity').textContent = q;
    document.getElementById('qtynote').textContent = q + ' sản phẩm';
    document.getElementById('subtotal').textContent = money(q * price);
    document.getElementById('mobiletotal').textContent = money(q * price);
    let buttons = document.querySelectorAll('.stepper button');
    buttons[0].disabled = q === 1;
    buttons[1].disabled = q === 20;
}
function change(n) {
    q = Math.max(1, Math.min(20, q + n));
    renderTotals();
}
renderTotals();

//Hộp thoại đặt hàng (chỉ minh họa, không gửi dữ liệu)
const checkout = document.getElementById('checkout');
function order() {
    document.getElementById('total').textContent = q + ' sản phẩm · ' + money(q * price);
    document.getElementById('result').textContent = '';
    checkout.showModal();
}
if (checkout) {
document.getElementById('form').onsubmit = function(e) {
 e.preventDefault();
 const fields = Object.fromEntries(new FormData(this));
 sendMail(this, 'result', {...fields, type:'Đơn hàng', product:'Túi treo trần xe ô tô', quantity:q, total:money(q*price), order_id:'NEP-'+Date.now(), email:'', message:'Yêu cầu đặt hàng'});
};
checkout.onclick = function (e) { if (e.target === checkout) checkout.close(); };
}

//Menu trên điện thoại
const menu = document.getElementById('navLinks');
const menuButton = document.querySelector('.menu-toggle');
function toggleMenu() {
    let open = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
}
for (const link of menu.querySelectorAll('a')) {
    link.onclick = function () { if (menu.classList.contains('open')) toggleMenu(); };
}
document.addEventListener('click', function (e) {
    if (menu.classList.contains('open') && !document.querySelector('nav').contains(e.target)) toggleMenu();
});

//Thanh kéo so sánh trước và sau
const range = document.querySelector('.compare-range');
if (range) range.oninput = function () {
    range.parentElement.style.setProperty('--split', range.value + '%');
};

//Phát video, mỗi lần chỉ phát một video
const videos = document.querySelectorAll('video');
for (const video of videos) {
    const frame = video.closest('.video-frame');
    if (frame) {
        frame.querySelector('.video-play').onclick = function () {
            video.controls = true;
            video.muted = false;
            video.play().catch(function () {});
        };
    }
    video.onplay = function () {
        if (frame) frame.classList.add('playing');
        for (const other of videos) { if (other !== video) other.pause(); }
    };
    video.onpause = function () { if (frame) frame.classList.remove('playing'); };
}

const contactForm = document.getElementById('contactForm');
if (contactForm) contactForm.onsubmit = function(e) {
 e.preventDefault();
 sendMail(this,'contactResult',{...Object.fromEntries(new FormData(this)),type:'Liên hệ',phone:'',address:'',product:'',quantity:'',total:'',order_id:''});
};
async function sendMail(form, resultId, params) {
 const result = document.getElementById(resultId);
 const config = window.NEP_EMAIL;
 if (!config || !config.serviceId || !config.templateId || !config.publicKey || !window.emailjs) {
  result.textContent = 'Email chưa được cấu hình hoặc không có kết nối mạng.'; return;
 }
 const button = form.querySelector('button[type="submit"],button:not([type])');
 if(button) button.disabled=true;
 result.textContent='Đang gửi...';
 try {
  await emailjs.send(config.serviceId,config.templateId,params,{publicKey:config.publicKey});
  result.textContent='Đã gửi thành công!'; form.reset();
 } catch(error) { result.textContent='Gửi thất bại. Vui lòng thử lại.'; }
 finally { if(button) button.disabled=false; }
}
