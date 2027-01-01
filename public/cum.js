// CỤM CÓ NGHĨA: độ dính giữa hai từ liền nhau. Dùng chung cho ngắt câu (lib/cau.mjs) và chia câu vào khuôn (theomau.js) để mỗi dòng chữ đứng riêng vẫn đọc hiểu.
import { GHEP } from './tughep.js';
const CU = { 'òa': 'oà', 'óa': 'oá', 'ỏa': 'oả', 'õa': 'oã', 'ọa': 'oạ', 'òe': 'oè', 'óe': 'oé', 'ỏe': 'oẻ', 'ọe': 'oẹ', 'úy': 'uý', 'ùy': 'uỳ', 'ủy': 'uỷ', 'ụy': 'uỵ' };
export const goc = (w) => { let c = w.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}%]+/gu, ''); const d = c.slice(-2); if (CU[d] && !c.startsWith('qu')) c = c.slice(0, -2) + CU[d]; return c; };
const tap = (s) => new Set(s.split(' ')); const KHO = new Map(Object.entries(GHEP).map(([k, v]) => [k, tap(v)]));
export const laGhepChu = (a, b) => !!KHO.get(goc(a))?.has(goc(b));
/** Đi liền với từ SAU nó: giới từ, từ chỉ lượng, từ phủ định, trợ động từ. */
const TRUOC = tap('cứ và là mà của những các một cái con chiếc cho với để khi như đã đang sẽ rất không chưa chẳng bị được ở trong trên dưới từ đến tới về nhưng nên vì nếu phải mỗi mọi hoặc hay thì cùng bằng theo quá hãy đừng sự cuộc việc nhiều vài mấy từng cả càng hơi khá thật cực siêu cần muốn do tại qua cũng vẫn còn lại chỉ mới vừa sắp ngay khiến giúp làm người căn ngôi bộ gói tấm bức chuyến thuộc giữa ngoài sau trước hai ba bốn năm sáu bảy tám chín mười trăm nghìn triệu tỷ tỉ');
/** Đi liền với từ TRƯỚC nó. */
const SAU = tap('này kia đó ấy đây nè nha nhé ạ à nhỉ hả rồi lắm nhất hơn thôi luôn nào gì đâu sao không chưa nữa nhau lên xuống ra vào đi lại mình tôi bạn em anh chị');
/** Hay mở đầu một cụm mới: ngắt trước nó là tự nhiên. */
const MO = tap('và là mà của những các một cho với để khi như nhưng nên vì nếu hoặc thì cùng bằng theo trong trên dưới từ đến tới tại do trước sau khiến giúp mỗi rất cực');
const SO = tap('một hai ba bốn năm sáu bảy tám chín mười mươi trăm nghìn ngàn triệu tỷ tỉ');
/** truoc = từ đứng trước a (để biết a là đuôi của một từ ghép, không phải từ phụ). 0 = ngắt rất tự nhiên · 1 = bình thường · 2 = nên giữ liền · 4 = xẻ đôi một từ. */
export function dinh(a, b, cuoiCau = false, truoc = '') {
  if (/[.,;:?!…]["”]?$/.test(a)) return 0; if (laGhepChu(a, b)) return 4; const x = goc(a), y = goc(b); if (y === 'hoá' || SO.has(x) && SO.has(y)) return 3.4; if (/^\d/.test(x)) return MO.has(y) ? .4 : SAU.has(y) ? 1.6 : 3; const duoi = !!truoc && laGhepChu(truoc, a), tr = TRUOC.has(x) && !duoi; if (/^\d/.test(y)) return /^(tháng|ngày|bước|số|top|mẫu|năm|lần|thứ|phần|tập|quận|mua|tặng|giảm|còn|chỉ|hơn|gần|khoảng|đến|từ|là|có)$/.test(x) ? 2.4 : 1;
  if (/^\p{Lu}/u.test(a) && /^\p{Lu}/u.test(b) && a.length > 1) return 3.5; // tên riêng, tên phần mềm
  if (MO.has(y) && !tr) return SAU.has(y) && cuoiCau ? 2 : .35; if (SAU.has(y) && !tr) return cuoiCau || !TRUOC.has(y) ? 2 : 1.2; if (tr) return SAU.has(y) && TRUOC.has(y) ? 1.8 : 2.2; return 1;
}
