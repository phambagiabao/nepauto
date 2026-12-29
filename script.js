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
function deal(){
 const rate=q>=5?10:q>=2?5:0;
 const saved=price*q*rate/100;
 return {rate,total:price*q-saved,note:rate?'Giảm '+rate+'% · Tiết kiệm '+money(saved):''};
}
function renderTotals() {
    if (!document.getElementById('quantity')) return;
    document.getElementById('quantity').textContent = q;
    document.querySelectorAll('[data-tier]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.tier)===deal().rate)));
    document.getElementById('qtynote').textContent = deal().note || '1 sản phẩm';
    document.getElementById('subtotal').textContent = money(deal().total);
    document.getElementById('mobiletotal').textContent = money(deal().total);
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
    document.getElementById('total').textContent = q + ' sản phẩm · ' + money(deal().total);
    document.getElementById('result').textContent = '';
    document.getElementById('discount').textContent=deal().note;checkout.showModal();
}
if (checkout) {
document.getElementById('form').onsubmit = function(e) {
 e.preventDefault();
 const fields = Object.fromEntries(new FormData(this));
 sendMail(this, 'result', {...fields, type:'Đơn hàng', product:'Túi treo trần xe ô tô', quantity:q, total:money(deal().total), order_id:'NEP-'+Date.now(), email:'', message:'Yêu cầu đặt hàng '+deal().note});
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
 sendMail(this,'contactResult',{...Object.fromEntries(new FormData(this)),type:'Liên hệ',message:'['+topic.selectedOptions[0].textContent+'] '+this.elements.message.value,phone:'',address:'',product:'',quantity:'',total:'',order_id:''});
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
  result.textContent=params.order_id?'Đã gửi yêu cầu đặt hàng. Mã đơn: '+params.order_id+'. Hãy lưu mã này để tra cứu.':'Đã gửi liên hệ. Vui lòng theo dõi email phản hồi.'; form.reset();
 } catch(error) { result.textContent='Gửi thất bại. Vui lòng thử lại.'; }
 finally { if(button) button.disabled=false; }
}

const topic=document.getElementById('topic');
if(topic){
 const tips={xe:'Ghi tên xe, đời xe, khoảng cách giữa bốn tay nắm và thông số bạn cần hỏi.',ship:'Ghi số túi, phường/xã và tỉnh/thành nhận hàng.',sua:'Ghi mã đơn, số điện thoại và thay đổi bạn muốn thực hiện.',doi:'Ghi mã đơn hoặc số điện thoại, ngày nhận, tình trạng hàng và phương án bạn mong muốn. Chờ shop xác nhận phí và thời hạn trước khi gửi lại.',bh:'Ghi mã đơn hoặc số điện thoại, ngày nhận, vị trí và thời điểm phát hiện lỗi. Chờ xác nhận trước khi gửi lại.',si:'Ghi tên cửa hàng, khu vực, số túi nhập lần đầu và số lượng dự kiến mỗi tháng.',le:'Ghi số túi muốn nhập thử, nơi nhận và hình thức bán hàng.',nhieu:'Ghi số túi dự kiến, nơi nhận và ngày cần hàng.'};
 const key=new URLSearchParams(location.search).get('hotro');
 if(Object.prototype.hasOwnProperty.call(tips,key))topic.value=key;
 topic.onchange=()=>{document.getElementById('tip').textContent=tips[topic.value]||''};
 topic.onchange();
 contactForm.addEventListener('reset',()=>setTimeout(()=>topic.onchange(),0));
}
