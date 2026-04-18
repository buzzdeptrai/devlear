# 📗 Week 3 - Day 3: Tools & Development Environment

> 🎯 Mục tiêu: Nói về dev tools, IDE, git commands bằng tiếng Anh
> ⏱️ Thời gian: 30 phút
> 📅 Ngày: ___

---

## 1. Warm-up (3 phút) - Ôn Day 1+2

Trả lời nhanh (nói to) để ôn Day 1+2:

```
Q: What are you implementing? → A: I'm implementing ___.
Q: Did you review the PR? → A: Yes, I reviewed it and ___.
Q: Do all tests pass? → A: Yes, all tests pass / No, ___ tests fail.
```

🎤 **Phát âm:**
- implementing = /ˈɪmplɪmentɪŋ/ = IM-plơ-men-ting
- reviewed = /rɪˈvjuːd/ = ri-VIUD

---

## 2. Bài học mới (12 phút)

### Từ vựng hôm nay (8 từ)

| # | English | IPA | Phiên âm Việt | Nghĩa VN | 🔊 Audio |
|---|---------|-----|---------------|----------|----------|
| 1 | **repository** | /rɪˈpɑːzɪtɔːri/ | ri-**PO**-zi-to-ri | Kho chứa code (git repo) | [Nghe](https://forvo.com/word/repository/#en) |
| 2 | **terminal** | /ˈtɜːrmɪnl/ | **TƠ**-mi-nồ | Cửa sổ dòng lệnh | [Nghe](https://forvo.com/word/terminal/#en) |
| 3 | **command** | /kəˈmænd/ | cơ-**MEN-D** | Lệnh (gõ trong terminal) | [Nghe](https://forvo.com/word/command/#en) |
| 4 | **run** | /rʌn/ | **RÁN** | Chạy (lệnh, chương trình) | [Nghe](https://forvo.com/word/run/#en) |
| 5 | **install** | /ɪnˈstɔːl/ | in-**STOL** | Cài đặt (phần mềm, package) | [Nghe](https://forvo.com/word/install/#en) |
| 6 | **configure** | /kənˈfɪɡjər/ | cơn-**PHIG**-yơ | Cấu hình (settings, environment) | [Nghe](https://forvo.com/word/configure/#en) |
| 7 | **environment** | /ɪnˈvaɪrənmənt/ | in-**VAI**-rần-mần | Môi trường (dev, staging, production) | [Nghe](https://forvo.com/word/environment/#en) |
| 8 | **version** | /ˈvɜːrʒən/ | **VƠ**-zhần | Phiên bản (PHP 8, Node 18...) | [Nghe](https://forvo.com/word/version/#en) |

> ⚠️ **Lưu ý phát âm cho người Việt:**
> - **repository** → 5 âm tiết, nhấn âm 2 (PO). Viết tắt "repo" đọc là RI-po. Người Việt hay đọc sai thành "re-PO-si-to-ry".
> - **environment** → nhấn âm 2 (VAI). Âm T cuối đọc nhẹ. Đây là từ dài, tập đọc chậm trước.
> - **configure** → nhấn âm 2 (PHIG). Âm "g" đọc nhẹ, nối liền với "yơ".
> - **version** → nhấn âm 1 (VƠ). Âm "si" đọc là "zhần" (như "j" trong tiếng Pháp).

### 🎤 Pronunciation Drill (2 phút)

**Bước 1:** Click 🔊 nghe từng từ trên Forvo
**Bước 2:** Đọc to theo, nhấn đúng chỗ IN HOA
**Bước 3:** Đọc lại 3 lần, tập trung từ dài

```
Luyện từ dài (nói to, đọc chậm trước rồi nhanh dần):
re-PO-si-to-ry → rePOsitory → repository
en-VAI-rn-ment → enVAIronment → environment
con-FIG-ure → conFIGure → configure
TER-mi-nal → TERminal → terminal
```

**Mẹo shadowing:** Paste cả câu vào Google Translate → bấm 🔊 → nói theo ngay lập tức:
```
I need to run this command in the terminal.
```

### Cấu trúc câu Tools & Environment

```
Pattern 1: I need to run + [command/script]
→ I need to run the migration command.
→ I need to run "npm install" first.

Pattern 2: Let me configure + [setting/tool]
→ Let me configure the database connection.
→ Let me configure the environment variables.

Pattern 3: The environment is set up / not set up yet
→ The dev environment is set up. We can start coding.
→ The staging environment is not set up yet.

Pattern 4: Which version are you using? / I'm using + [version]
→ Which version of PHP are you using?
→ I'm using PHP 8.2 and Laravel 10.

Pattern 5: I'll install + [package/dependency]
→ I'll install the new dependency.
→ I need to install Redis on the server.
```

> 💡 **Imperative mood (câu mệnh lệnh) - dùng cho hướng dẫn:**
> Khi hướng dẫn ai đó, bỏ chủ ngữ, bắt đầu bằng động từ:
> - **Run** this command: `php artisan migrate`
> - **Install** the package first: `composer install`
> - **Configure** the `.env` file before running
> - **Open** the terminal and type...
> - **Check** the PHP version: `php -v`

### Bài mẫu - Setting Up My Environment

```
First, I clone the repository from GitHub.
I open the terminal and run "composer install" to install dependencies.
Then I configure the environment variables in the .env file.
I need to set up the database connection and API keys.
After that, I run the migration command to create the database tables.
I'm using PHP 8.2 and Laravel 10 for this project.
The development environment is ready. I can start coding now.
```

---

## 3. Luyện tập (10 phút)

### Bài tập 1: Điền vào chỗ trống

```
1. I cloned the _____________ from GitHub. (kho code)
2. Open the _____________ and type the command. (cửa sổ dòng lệnh)
3. _____________ "npm install" first. (chạy)
4. I need to _____________ the database connection. (cấu hình)
5. Which _____________ of Node are you using? (phiên bản)
6. The dev _____________ is set up. (môi trường)
```

<details>
<summary>👉 Đáp án</summary>

1. repository
2. terminal
3. Run
4. configure
5. version
6. environment
</details>

### Bài tập 2: Viết về tools & environment THẬT của bạn

Mô tả environment bạn đang dùng:

```
I use _____________ as my code editor. (IDE/editor)
I'm using _____________ version _____________. (ngôn ngữ + version)
My main framework is _____________.
I use _____________ for version control. (git tool)
I run commands in the _____________. (terminal)
The project repository is on _____________. (GitHub/GitLab)
I also use _____________ and _____________. (other tools)
```

### Bài tập 3: Roleplay với Claude

Nói với Claude:
```
Roleplay as a new team member who just joined.
Ask me to help you set up the development environment.
Ask questions like: "What tools do I need to install?"
and "How do I configure the project?"
I will give you instructions in English.
After the roleplay, correct my 2-3 main mistakes.
Explain corrections in Vietnamese.
```

---

## 4. Wrap-up (5 phút)

### Checklist hôm nay
- [ ] Nghe 8 từ trên Forvo + đọc theo 3 lần
- [ ] Luyện từ dài: repository, environment, configure
- [ ] Shadowing 1 câu trên Google Translate
- [ ] Viết mô tả dev environment thật
- [ ] Thử roleplay 1 lần với Claude
- [ ] Tự đánh giá: ___/10

### 🎤 Phát âm focus hôm nay
> **Từ dài 4-5 âm tiết** - Đọc chậm trước, nhanh dần.
> Luyện: rePOsitory, enVAIronment, conFIGure, TERminal

### Từ cần nhớ nhất hôm nay
> repository, environment, configure, run

### Ghi chú cá nhân
> _Viết gì bạn muốn ghi nhớ ở đây_

---

**Ngày mai:** Day 4 - Reporting Status
