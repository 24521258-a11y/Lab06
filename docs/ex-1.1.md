# 1.1 · Một đường upload S3
GridFS chia tệp thành chunks trong MongoDB và vẫn hữu ích nếu cần lưu cùng hệ quản trị, đọc từng phần hoặc vượt giới hạn BSON. Thư viện tích hợp cũ có vòng đời riêng. Với ảnh bảng tin, PUT trực tiếp tránh chuyển toàn bộ ảnh qua Node và cho phép CDN đọc từ bucket. Đổi lại, cần quản lý CORS, quyền, vé hết hạn và object mồ côi khi người dùng bỏ dở.

```mermaid
sequenceDiagram
 participant W as Browser
 participant A as Express
 participant S as AWS S3
 participant M as MongoDB
 W->>A: Bearer + MIME + size
 A->>M: Vé UUID, UID, key, metadata, hạn 10 phút
 A-->>W: uploadId và URL PUT 120 giây
 W->>S: File, Content-Type, If-None-Match *
 S-->>W: HTTP 2xx
 W->>A: Bearer + uploadId + caption
 A->>M: Đọc vé và kiểm tra chủ
 A->>S: HEAD và GET Range 0-11 với If-Match
 S-->>A: Size, MIME, ETag và prefix
 A->>M: Chèn post một lần theo uploadId
 A-->>W: Post với URL do server tạo
```

## Cấu hình cho Exercise 1.2
Dùng bucket S3 thông thường với Block Public Access, IAM role hoặc profile AWS có PutObject và GetObject trên evidence/* (HEAD cũng cần GetObject). Không cấp DeleteObject cho uploader. Đặt AWS_REGION đúng vị trí bucket, S3_BUCKET là tên bucket. SDK tự chọn endpoint AWS công khai theo region. Không dùng auto hoặc endpoint R2. CDN_BASE_URL là HTTPS origin CloudFront riêng, dùng OAC chỉ đọc bucket, chỉ phục vụ ảnh với nosniff. Public feed chỉ dùng dữ liệu được phép công khai. Không có quyền ListBucket thì HEAD object thiếu có thể trả 403 thay vì 404. API sẽ từ chối cả hai.

Trong Permissions → CORS của bucket dùng mẫu sau và thay origin chính xác khi deploy. CDN cần GET, HEAD và CORS riêng nếu JavaScript đọc ảnh khác origin.

```json
[{"AllowedOrigins":["http://127.0.0.1:5173"],"AllowedMethods":["PUT"],"AllowedHeaders":["content-type","if-none-match"],"MaxAgeSeconds":300}]
```

Trình duyệt tự sinh Content-Length từ File. Ký cả độ dài và MIME, If-None-Match ngăn ghi đè khi URL còn hạn. Không ghi URL ký vào log. Kiểm tra lại HEAD và magic bytes chỉ loại một số giả mạo, chưa giải mã ảnh hay quét malware. Không có cơ chế cách ly CDN trước khi duyệt hoặc thu gom object bỏ dở trong phạm vi lab.

Xem [AWS conditional writes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html) và [PutObject](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PutObject.html). tests/unit/storage.test.ts ký offline với giá trị fixture, không gửi request tới AWS. Đặt requestChecksumCalculation WHEN_REQUIRED để tránh SDK ký checksum của body rỗng khi chưa nhận File.

Kết quả đạt 6 Vitest gồm chữ ký, prefix và hủy stream, 3 E2E giao diện, typecheck, lint và build. Chưa thử S3/CDN thật.
