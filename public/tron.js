// TRỘN MẪU: người dùng chọn số mẫu, app bốc ngẫu nhiên đủ số đó trong cả kho rồi rải ngẫu nhiên cho các câu. Không theo ngành, không theo độ dài câu.
const xao = (a, rd) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** soCau câu, soMau mẫu → mỗi câu một mã. Mẫu nào bốc được cũng xuất hiện ít nhất một lần, để đúng số lượng đã chọn. */
export function tronMau(soCau, soMau, kho, rd = Math.random) {
  const n = Math.max(1, Math.min(Math.round(soMau) || soCau, soCau, kho.length)), boc = xao(kho, rd).slice(0, n);
  return xao(Array.from({ length: soCau }, (_, i) => i < n ? boc[i] : boc[Math.floor(rd() * n)]), rd);
}
