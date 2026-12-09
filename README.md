# Giải mã quanh ta

Một pipeline sản xuất video khoa học tiếng Việt bằng React/Remotion, SVG, Three.js và VieNeu-TTS chạy cục bộ. Tập đầu giải thích **“Vì sao Mặt Trăng không rơi xuống Trái Đất?”** bằng mô hình chuyển động, không dùng video khoa học do AI sinh.

## Video đầu tiên

- MP4 dọc bản sửa 2: `out/001-moon-orbit/pilot-vertical-v2.mp4` (bản hiện tại cũng có ở `pilot-vertical.mp4`)
- Thumbnail: `out/001-moon-orbit/thumbnail.png`
- Phụ đề: `out/001-moon-orbit/subtitles.srt`
- Nội dung để đọc: `episodes/001-moon-orbit/approval-preview.md`
- Nguồn, kịch bản, storyboard, timeline, metadata và các quyết định duyệt: `episodes/001-moon-orbit/`
- Bằng chứng kiểm tra: `out/001-moon-orbit/quality.json`, `visual-inspection.json` và thư mục `preview-vertical/`

Bản sửa 2 dùng giọng **Trúc Ly**, VieNeu v3 Turbo ONNX/CPU; 1080×1920, 30 FPS, khoảng 59 giây. Nhịp đọc hậu kỳ 1,07× giữ cao độ; khoảng nghỉ được rút ngắn theo phản hồi. Hook mới là “Mặt Trăng vẫn rơi. Sao chưa chạm đất?”. Bản đầu 68,1 giây được giữ trong lịch sử render để đối chiếu. Hình học quỹ đạo được đơn giản hóa và ghi rõ không theo tỉ lệ. Không có chức năng tự đăng video.

## Mở dự án

Chạy từ thư mục gốc. Máy hiện tại đã có Node 24.11.0; `.nvmrc` chọn phiên bản này để tránh giới hạn engine của Node 22.12. Không cần nâng Node toàn hệ thống.

```bash
nvm use
npm ci
npm run dev
```

Studio hiển thị hai composition `MoonOrbitVertical`, `MoonOrbitHorizontal`, và still `MoonOrbitCover`. Lệnh Studio in URL thực tế khi chạy; hiện tại là `http://localhost:3000`. Bản ngang có bố cục riêng và khung kiểm tra; đầu ra MP4 đầu tiên là bản dọc.

## Cài giọng đọc trên máy khác

Cần Python 3.13, uv, FFmpeg và FFprobe. Không dùng `python3` mặc định nếu nó trỏ tới Python 3.9. Không cài gói CUDA/PyTorch cho đường CPU này.

```bash
UV_CACHE_DIR=.cache/uv uv sync --project services/tts --python 3.13 --frozen
services/tts/.venv/bin/python services/tts/prepare.py
```

Lần đầu cần mạng để tải dependency, font/browser và các mô hình công khai. Các revision mô hình nằm trong `services/tts/models.lock.json`. `prepare.py` khôi phục đúng revision trong cache riêng `.cache/huggingface`; phần tổng hợp giọng chạy offline. Nếu không thể tải mô hình, báo lỗi thay vì chuyển sang API trả phí. Tổng footprint ban đầu trên máy này khoảng 2,5 GiB, chưa tính các bản render phát sinh.

Font Be Vietnam Pro và giấy phép OFL được lưu trong `public/fonts/`. Xem [THIRD_PARTY.md](THIRD_PARTY.md) cho điều kiện Remotion và nguồn mô hình. Các bản render đánh giá dùng `isProduction: false`; việc xuất được video không tự xác nhận quyền sử dụng thương mại của tổ chức.

## Chạy lại từng bước

```bash
npm run episode:validate -- --id 001
npm run episode:status -- --id 001
npm run episode:voice -- --id 001
npm run episode:timeline -- --id 001
npm run episode:preview -- --id 001
npm run episode:render -- --id 001
npm run episode:review -- --id 001
```

- `voice`: chuẩn hóa văn bản, tổng hợp theo cụm, kiểm checksum và đo WAV thật. Một tiến trình giữ mô hình cho cả batch. Clip không đổi được lấy từ cache; lời mới, giọng mới hoặc revision mới làm cache tương ứng hết hiệu lực.
- `timeline`: nối PCM ở độ chính xác sample, tạo khoảng nghỉ có chủ ý, chuẩn hóa âm lượng, tính offset tuyệt đối, tạo caption và SRT. Khung hình được làm tròn từ thời điểm tích lũy, không cộng sai số từng clip.
- `preview`: xuất điểm đầu/cuối, giữa cảnh, trước/sau chuyển cảnh và giữa từng cụm phụ đề; kiểm tràn chữ sau khi khung có kích thước thật; so sánh frame 0 sau khi render không tuần tự. Contact sheet hỗ trợ kiểm tra, không thay thế xem chuyển động.
- `render`: xuất H.264/AAC và thumbnail; yêu cầu nội dung/storyboard đã được người dùng duyệt, hook đo được ≤3 giây và preview hiện tại đúng định dạng. File render mới được đổi tên vào vị trí chính sau khi xuất thành công.
- `review`: giải mã toàn bộ file cuối, kiểm kích thước/FPS/duration/stream, đo loudness/true peak và báo các khoảng đen/đứng hình cần xem lại. Đây là bằng chứng kỹ thuật, không phải tự động duyệt khoa học hay giọng đọc.

Dùng `--format horizontal` với `episode:preview` để kiểm bố cục ngang. Muốn xuất MP4 ngang, tạo preview ngang hiện tại trước rồi thêm `--format horizontal` vào `episode:render`. Hai composition dùng cùng nguồn thời gian đã đo.

## Ba mốc duyệt

1. Khoa học và lời dẫn.
2. Storyboard và hướng hình ảnh.
3. File video cuối trước khi đăng thủ công.

Người dùng đã duyệt hai mốc đầu qua chat khi tạo pilot. Trạng thái mới nhất nằm trong `approvals.json`, không suy đoán từ việc lệnh render chạy thành công. Hash ràng buộc nội dung đã duyệt; số đo audition không làm thay đổi lời hook đã duyệt. Mốc cuối ràng buộc checksum video thật.

Chỉ ghi một quyết định thật của người duyệt:

```bash
npm run episode:approve -- --id 001 --gate science-script --reviewer "Tên người duyệt" --evidence "Ghi chú hoặc tham chiếu quyết định thật"
npm run episode:approve -- --id 001 --gate storyboard --reviewer "Tên người duyệt" --evidence "Ghi chú quyết định thật"
npm run episode:approve -- --id 001 --gate final-video --reviewer "Tên người duyệt" --evidence "Đã xem và nghe đúng file video được bàn giao"
```

`--draft` ở `voice` hoặc `render` chỉ tạo bản để xem trước khi các mốc trước còn chờ; không tự phê duyệt hay đăng video. Mốc cuối chỉ ghi được khi file hiện tại và QA kỹ thuật khớp. Agent không được tự nhận là người duyệt. Nếu người dùng yêu cầu sửa, ghi bằng `episode:request-changes` với cùng các tham số gate/reviewer/evidence. Quyết định mới nhất thay thế hiệu lực của quyết định trước; file mới cần duyệt lại.

## Tạo tập tiếp theo

```bash
npm run topic:discover
npm run episode:create -- --id 002 --topic "Cây lấy phần lớn khối lượng khô từ đâu?"
npm run episode:research -- --id 002
npm run episode:script -- --id 002
```

`topic:discover` đọc ngân hàng câu hỏi khởi đầu; nó không giả vờ đã nghiên cứu xu hướng hay kiểm chứng mọi câu hỏi. `create` tạo brief và thư mục nháp, không ghi đè ID có sẵn. `research` và `script` tạo **bản giao việc cho agent** trong `out/`; chúng không gọi LLM hay tự chứng nhận khoa học.

Agent đọc [AGENTS.md](AGENTS.md) và kỹ năng tương ứng trong `.agents/skills/`, rồi viết `sources.json`, `research.md`, ≥5 hooks, `script.json`, `storyboard.json`, `metadata.json`. `episode:validate` chỉ qua khi các artifact bắt buộc đã được điền đúng. Không sao chép tranh hay lời sách/video.

Thư viện cảnh hiện tại phục vụ pilot quỹ đạo: táo rơi, ném ngang, đường phóng hướng tâm, vector, phản thực tế không lực và mô hình Trái Đất–Mặt Trăng 3D. Tập chủ đề khác cần bổ sung loại cảnh có ích cho lời giải; chưa có sẵn toàn bộ thư viện nguyên tử, hóa học, sinh học. Chỉ khái quát khi một tập thật cần dùng.

## Sửa nội dung và kiểm tra

Văn bản hiển thị, lời dẫn, phụ đề được tách trong `script.json`. Không đổi một trường để ngầm sửa tất cả trường khác. Bảng thuật ngữ nằm trong `knowledge/terminology/`; bộ chuẩn hóa chỉ hỗ trợ các mẫu đã ghi trong `src/lib/normalize.ts`. Công thức hoặc đơn vị chưa hỗ trợ cần `pronunciation` override rõ ràng.

Sửa phụ đề không làm đổi cache giọng, nhưng cần tạo timeline/render lại. Sửa lời dẫn cần `voice` → `timeline` → `preview` → `render` → `review`. Sửa hình hoặc màu không cần tạo lại giọng. Lệnh từ chối timeline, âm thanh, preview và approval đã cũ khi các hash không khớp.

Không theo TDD, theo yêu cầu của người dùng. Kiểm tra tập trung và render thật:

```bash
npm run typecheck
npm run lint
npm run check
```

Các check bao gồm hướng lực/vận tốc, độ hội tụ quỹ đạo, biểu thức khoa học, tham chiếu nguồn, thời gian/caption hết hiệu lực và cache. Kiểm tra tiếng Việt, khoa học, nghe giọng và chuyển động đầy đủ vẫn cần đánh giá nội dung; không có bộ “chấm đúng khoa học” hay spellchecker tiếng Việt toàn diện.

## Cấu trúc và giới hạn vận hành

- `config/`: nhận diện, giọng và tỉ lệ khung hình.
- `knowledge/`: chủ đề, nguồn và thuật ngữ; không sao chép một kho SGK.
- `episodes/`: artifact và lịch sử duyệt theo tập.
- `src/`: composition, SVG/3D, captions, schema, chuẩn hóa và vật lí thuần.
- `scripts/`: CLI, kiểm chứng, ghép thời gian, render và QA.
- `services/tts/`: giao diện provider và adapter Python cục bộ, có uv lockfile.
- `public/episodes/`, `out/`, `.cache/`, môi trường và `node_modules/`: đầu ra lớn, được bỏ qua bởi Git.

Khóa `.pipeline.lock` ngăn hai lệnh sửa cùng tập. Nếu tiến trình bị buộc dừng, xác nhận không còn lệnh chạy trước khi xóa khóa cũ. Các file JSON được ghi nguyên tử. Bản MP4 trước được lưu theo checksum khi xuất phiên bản mới. Giữ các clip giọng và mô hình đã ghim để tái tạo; seed không bảo đảm TTS giống từng bit sau khi đổi phần mềm/máy.

Pipeline chưa có giao diện CMS, server sản phẩm, cơ sở dữ liệu, uploader, LLM trả phí, ASR căn chỉnh từng từ hay điều phối nhiều agent. Remotion Studio là giao diện phát triển cục bộ. Một cảnh báo deprecation `THREE.Clock` đến từ phiên bản Fiber/Three hiện tại đã được quan sát; render thực tế vẫn thành công, không dùng clock đó để điều khiển chuyển động của video.

Các mốc thời gian, lời/caption và chủ đề được điều khiển bằng JSON; vật lí và bố cục theo frame là code. Vì vậy các phần sinh từ dữ liệu không phải mọi lớp đều sửa trực tiếp bằng kéo-thả trong Studio.
