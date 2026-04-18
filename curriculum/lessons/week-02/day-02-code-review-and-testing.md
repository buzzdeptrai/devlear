# 📗 Week 3 - Day 2: Code Review & Testing

> 🎯 Mục tiêu: Nói về quy trình review code và testing
> ⏱️ Thời gian: 30 phút
> 📅 Ngày: ___

---

## 1. Warm-up (3 phút) - Ôn Day 1

Nói to 5 câu này (không nhìn bài):

```
1. I'm implementing the login feature.
2. I need to debug the API error.
3. I'll refactor this code to make it cleaner.
4. Let me commit and push my changes.
5. I created a PR for the bug fix.
```

✅ Nhớ hết? Tuyệt!
❌ Quên? Mở lại Day 1 ôn nhanh 2 phút.

---

## 2. Bài học mới (12 phút)

### Từ vựng hôm nay (8 từ)

| # | English | IPA | Phiên âm Việt | Nghĩa VN | 🔊 Audio |
|---|---------|-----|---------------|----------|----------|
| 1 | **review** | /rɪˈvjuː/ | ri-**VIU** | Xem xét, đánh giá (code review) | [Nghe](https://forvo.com/word/review/#en) |
| 2 | **comment** | /ˈkɑːment/ | **COM**-men | Bình luận, ghi chú (trên code) | [Nghe](https://forvo.com/word/comment/#en) |
| 3 | **approve** | /əˈpruːv/ | ơ-**PRUV** | Chấp thuận, duyệt (PR) | [Nghe](https://forvo.com/word/approve/#en) |
| 4 | **reject** | /rɪˈdʒekt/ | ri-**DZHÉC-T** | Từ chối, không duyệt | [Nghe](https://forvo.com/word/reject/#en) |
| 5 | **test** | /test/ | **TEST** | Kiểm thử (chạy test) | [Nghe](https://forvo.com/word/test/#en) |
| 6 | **pass** | /pæs/ | **PAS** | Đạt, qua (test pass) | [Nghe](https://forvo.com/word/pass/#en) |
| 7 | **fail** | /feɪl/ | **PHÊI-ồ** | Thất bại, không qua (test fail) | [Nghe](https://forvo.com/word/fail/#en) |
| 8 | **coverage** | /ˈkʌvərɪdʒ/ | **CÁ**-vơ-rịch | Độ phủ (test coverage %) | [Nghe](https://forvo.com/word/coverage/#en) |

> ⚠️ **Lưu ý phát âm cho người Việt:**
> - **review** → nhấn âm 2 (VIU). Khác với **revise** (ri-VAI-z = sửa đổi). Review = xem lại, revise = chỉnh sửa.
> - **reject** → nhấn âm 2 (DZHÉC). Âm T cuối phải đọc! Động từ nhấn âm 2, danh từ nhấn âm 1 (RE-ject).
> - **approve** → âm V cuối rung dây thanh. Đặt răng trên lên môi dưới.
> - **coverage** → 3 âm tiết, nhấn âm 1 (CÁ). Âm cuối "-ridge" đọc nhẹ.

> 💡 **Đuôi -ed (quá khứ):**
> - **reviewed** = ri-VIUD (âm d nhẹ)
> - **commented** = COM-men-**TẾD** (thêm âm tiết vì gốc kết thúc bằng t/d)
> - **approved** = ơ-PRUVD (âm d nhẹ)
> - **rejected** = ri-DZHÉC-**TẾD** (thêm âm tiết)
> - **tested** = TES-**TẾD** (thêm âm tiết)
> - **passed** = PAS-**T** (âm t, không thêm âm tiết)
> - **failed** = PHÊI-ồD (âm d nhẹ)

### 🎤 Pronunciation Drill (2 phút)

**Bước 1:** Click 🔊 nghe từng từ trên Forvo
**Bước 2:** Đọc to theo, nhấn đúng chỗ IN HOA
**Bước 3:** Luyện đuôi -ed (quá khứ) 3 lần

```
Luyện đuôi -ed (nói to):
reviewED → reviewED → reviewED (ri-VIUD)
commentED → commentED → commentED (COM-men-TẾD)
approvED → approvED → approvED (ơ-PRUVD)
rejectED → rejectED → rejectED (ri-DZHÉC-TẾD)
testED → testED → testED (TES-TẾD)
```

**Mẹo shadowing:** Paste cả câu vào Google Translate → bấm 🔊 → nói theo ngay lập tức:
```
I reviewed the code and left a comment on line 42.
```

### Cấu trúc câu Code Review & Testing

```
Pattern 1: Can you review + my PR / this code?
→ Can you review my PR?
→ Can you review this code when you have time?

Pattern 2: I left a comment on + line [X] / the [function]
→ I left a comment on line 42.
→ I left a comment on the authentication function.

Pattern 3: All tests pass / [X] tests fail
→ All tests pass. We're good to merge.
→ 3 tests fail. I need to fix them first.

Pattern 4: The test coverage is + [X]%
→ The test coverage is 85%.
→ The test coverage is low. We need more tests.

Pattern 5: I approved / rejected + your PR
→ I approved your PR. Looks good!
→ I rejected your PR. Please check my comments.
```

### Bài mẫu - Code Review Process

```
I finished the login feature yesterday.
I created a pull request and asked my colleague to review it.
He reviewed my code and left some comments.
He commented on line 42 about error handling.
I fixed the issues and all tests pass now.
The test coverage is 80%.
He approved my PR, so I merged it to the main branch.
```

---

## 3. Luyện tập (10 phút)

### Bài tập 1: Điền vào chỗ trống

```
1. Can you _____________ my PR? (xem xét)
2. I left a _____________ on line 15. (bình luận)
3. All tests _____________. We can merge. (đạt)
4. 2 tests _____________. I need to fix them. (thất bại)
5. I _____________ your PR. Looks good! (chấp thuận)
6. The test _____________ is 90%. (độ phủ)
```

<details>
<summary>👉 Đáp án</summary>

1. review
2. comment
3. pass
4. fail
5. approved
6. coverage
</details>

### Bài tập 2: Viết về code review THẬT của bạn

Mô tả lần review code gần nhất:

```
I finished _____________ (feature gì).
I created a PR and asked _____________ to review it.
He/She reviewed my code and _____________.
I fixed _____________.
All tests _____________ now.
The test coverage is about _____________%.
He/She _____________ my PR. (approved/rejected)
```

### Bài tập 3: Roleplay với Claude

Nói với Claude:
```
Roleplay as my colleague doing a code review of my PR.
Ask me questions like: "Can you explain what this PR does?"
and "Why did you change this function?"
Then give me feedback: approve or reject with comments.
I will respond in English.
After the roleplay, correct my 2-3 main mistakes.
Explain corrections in Vietnamese.
```

---

## 4. Wrap-up (5 phút)

### Checklist hôm nay
- [ ] Nghe 8 từ trên Forvo + đọc theo 3 lần
- [ ] Luyện đuôi -ed: reviewed, commented, approved, rejected, tested
- [ ] Shadowing 1 câu trên Google Translate
- [ ] Viết mô tả code review thật của mình
- [ ] Thử roleplay 1 lần với Claude
- [ ] Tự đánh giá: ___/10

### 🎤 Phát âm focus hôm nay
> **Đuôi -ed** - 3 cách phát âm:
> 1. /ɪd/ sau t,d: commenTED, rejecTED, tesTED
> 2. /d/ sau nguyên âm/phụ âm rung: reviewED, approvED, failED
> 3. /t/ sau phụ âm không rung: passED (pas-T)

### Từ cần nhớ nhất hôm nay
> review, approve, test, coverage

### Ghi chú cá nhân
> _Viết gì bạn muốn ghi nhớ ở đây_

---

**Ngày mai:** Day 3 - Tools & Development Environment
