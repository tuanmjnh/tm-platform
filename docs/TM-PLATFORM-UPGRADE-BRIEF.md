# TM-Platform — Upgrade Brief: Shared Mongo Collection Contracts & Reusable Libraries

**Repository:** <https://github.com/tuanmjnh/tm-platform>  
**Vai trò:** Nền tảng thư viện npm dùng chung cho `tm-admin`, `tm-site` và các app TM khác.  
**Mục tiêu:** Cung cấp schema/contract chuẩn cho các MongoDB collections và những thư viện dùng chung cần thiết, để mỗi app tự kết nối database, tự xây dựng models/repositories/APIs và vẫn tương thích dữ liệu.

## 1. Quyết định kiến trúc

`tm-platform` là **shared library layer**, không phải một backend/service bắt buộc.

- `tm-admin` và `tm-site` độc lập về runtime, deployment, API, UI và connection lifecycle.
- Hai app có thể dùng chung MongoDB database (ví dụ `sen-tuan`) thông qua `@tuanmjnh/tm-mongo` và `mongoose`.
- `tm-platform` cung cấp canonical data contracts, domain types, validation schemas, constants, pure business helpers và connection utilities đã có.
- `tm-platform` không giữ một Mongoose connection singleton được chia sẻ xuyên hai ứng dụng.
- Không ép `tm-site` gọi API HTTP của `tm-admin` để đọc storefront data.
- Không đưa Mongoose models từ `tm-admin` sang `tm-site` dưới dạng runtime package. Mỗi app sở hữu model implementation của mình và kiểm thử model đó tương thích shared contracts.

## 2. Baseline và việc phải kiểm tra trước

Baseline từ lần audit trước:

- `tm-admin-contracts@0.2.0` đã có Zod schemas/types cho public v1 và service v1, API client helpers, privacy guard và `buildPublicMenuTree`.
- `tm-core@0.6.0` đã có một số pure utilities.
- ADR 0011–0013 đã chọn tách `tm-admin-contracts`, dùng Zod làm canonical schema, và giữ UI/theme trong từng app.
- CI hiện thất bại trước bước test do workflow bật `setup-node` cache pnpm nhưng repository thiếu `pnpm-lock.yaml`.

Agent phải xác minh lại source, package versions, ADR, package exports, lockfiles và latest commit. Không xem snapshot trên là trạng thái hiện tại nếu code đã thay đổi.

Tài liệu/nguồn cần đọc:

- `docs/decisions/0011-0013-admin-site-contracts.md`
- `docs/contracts/tm-admin-public-api-v1.md`
- `packages/tm-admin-contracts/**`
- `packages/tm-core/**`
- `packages/tm-mongo/**` (nếu có trong repository/workspace)
- `pnpm-workspace.yaml`, root `package.json`, CI workflows
- Schema/model/validator thực tế từ `tm-admin` và `tm-site` (đọc source hiện tại; không suy đoán từ tên field)

## 3. Package architecture mục tiêu

Trước tiên audit package hiện có và chọn cách mở rộng tối thiểu. Không tạo package trùng chức năng.

### 3.1 `@tuanmjnh/tm-data-contracts` — đề xuất package mới

Package này mô tả **persisted document contracts** của các collections dùng chung. Trước khi tạo, xác minh package tương đương chưa tồn tại. Nếu đã có package phù hợp thì mở rộng package đó.

Phạm vi đề xuất:

- Zod schemas cho document shape của từng collection đã xác minh từ source thật.
- TypeScript types suy ra trực tiếp từ Zod schemas.
- Shared enums/constants: trạng thái, loại nội dung, loại link, locale, visibility, soft-delete semantics… chỉ khi có bằng chứng từ code hiện có.
- Collection registry: tên collection chuẩn, package/schema version, mô tả, app quản trị dữ liệu, consumer được phép đọc/ghi, mức nhạy cảm, các reference chính, soft-delete convention, timestamp convention.
- Field metadata/compatibility notes: field bắt buộc/tùy chọn, field cũ/legacy, default semantics, localization structure, ObjectId/string boundary.
- Contract fixtures tối thiểu, không chứa dữ liệu thật hoặc bí mật.

Collection có khả năng cần chuẩn hóa sau khi audit (không mặc định tất cả đều tồn tại hoặc tên collection giống hệt):

- Company / SystemConfig / site settings
- Category
- Product / ProductVariant / pricing / inventory fields
- MenuGroup và MenuItem
- Post / Page / Content
- Redirect
- Order / OrderItem / customer snapshot / payment metadata
- Inquiry / Contact submission
- Các collection storefront-specific nếu thực tế đã tồn tại

**Cấm:** tự tạo schema theo danh sách trên khi chưa xác minh model/collection thực tế; không đổi tên collection hoặc field chỉ để đẹp API.

### 3.2 `@tuanmjnh/tm-admin-contracts` — HTTP/API contracts

Giữ package này cho hợp đồng giao tiếp API của Admin nếu vẫn được sử dụng:

- Public/service request/response DTOs.
- Pagination/filter/query schemas dành cho HTTP.
- Menu tree adapter nếu đúng abstraction và không gây phụ thuộc app.
- API client helpers và privacy guards.

Không trộn persisted Mongo document schemas với public API response DTO trong cùng một schema chỉ vì có nhiều field trùng nhau. Một Mongo document có thể chứa field không được phép public; DTO phải chọn lọc.

Nếu cần đổi tên hoặc tách package, cung cấp compatibility exports, deprecation timeline và migration guide. Không breaking rename trong một lần phát hành.

### 3.3 `@tuanmjnh/tm-core` — pure shared utilities/domain

Audit và mở rộng theo nguyên tắc:

- Pure functions, deterministic, không phụ thuộc Next.js, React, browser globals hoặc app-specific server runtime.
- Localization, money/currency formatting, pagination primitives, safe serialization, slug/SEO helpers nếu thực sự tái sử dụng.
- Các quy tắc domain có thể dùng chung như tính tổng dòng hàng, kiểm tra cấu trúc giỏ hàng, chuẩn hóa mã giảm giá hoặc tính shipping chỉ đưa vào đây khi rule đã được owner chốt và có test.
- Không chứa database repositories, app secrets, environment-specific configuration hoặc orchestration API.

Tránh làm `tm-core` thành package tổng hợp quá rộng. Nếu có domain module lớn và có boundary rõ thì đề xuất package riêng, kèm lý do.

### 3.4 `@tuanmjnh/tm-mongo`

Giữ vai trò thư viện kết nối/helpers Mongo hiện có. Audit API thực tế trước khi đề xuất thay đổi:

- Hỗ trợ kết nối độc lập theo app/runtime và URI/database cấu hình từ server env.
- Có connection caching phù hợp serverless/hot reload, không tạo connection mới cho mỗi request.
- Không log Mongo URI hoặc credential.
- Có timeout, error reporting và close lifecycle cho test/worker khi cần.
- Không tự động tạo index hoặc chạy destructive migration trong production nếu chưa được yêu cầu.

`tm-platform` không được biến package này thành một Mongo server hoặc một kết nối dùng chung xuyên app.

## 4. Quy tắc thiết kế data contract

Mỗi collection contract phải có tài liệu kèm theo tối thiểu:

1. Collection name thực tế.
2. Document schema đã đối chiếu Mongoose model và dữ liệu/fixtures hiện có.
3. Required/optional fields và default semantics.
4. ObjectId/reference representation và quy tắc serialize qua boundary.
5. Timestamps, soft delete, active/published/visibility semantics.
6. Localized fields và locale fallback semantics nếu có.
7. Indexes hiện có, unique constraints và query patterns quan trọng.
8. Data ownership: app nào quản trị; app nào đọc; app nào được ghi và trong điều kiện nào.
9. Public/private/internal classification; field nào tuyệt đối không được expose.
10. Versioning và migration/compatibility notes.

Phân biệt rõ ba lớp:

- **Persisted document contract:** cấu trúc được lưu trong MongoDB.
- **Domain contract:** ý nghĩa nghiệp vụ, trạng thái và invariant.
- **API DTO contract:** hình dạng request/response được phép đi qua HTTP.

Không ép ba lớp phải giống nhau.

## 5. Local Mongoose model compatibility strategy

Mỗi app tự định nghĩa Mongoose models vì connection lifecycle, plugins, middleware và nhu cầu query có thể khác nhau.

Shared package cung cấp Zod/data contracts và test helpers. Mỗi app phải có:

- Mapper/serializer chuyển Mongo document sang shared contract hoặc DTO.
- Tests xác minh documents do model tạo ra parse được bằng shared schema.
- Tests xác minh defaults, enum values, nullability và nested structures tương thích.
- Model registration an toàn với hot reload/serverless (không overwrite model đã compile).
- Collection name khai báo tường minh khi cần; không để Mongoose tự pluralize ngoài ý muốn.

Không export một app's Mongoose model từ `tm-platform` để app khác import.

## 6. Các nhóm collections và ưu tiên contract

Ưu tiên sau khi audit:

### P0 — Navigation và site bootstrap

- Menu groups, menu items, positions/locations.
- Parent/child relationship, sort order, active state, link type, localized label/href, target behavior.
- Company/site config fields được phép public.

`buildPublicMenuTree` cần có test cho nested items, orphan parent, disabled node, ordering, empty group, locale fallback và href safety. Không được làm mất children khi chuyển sang Site DTO.

### P0 — Catalog

- Category.
- Product, variants, pricing, availability/stock semantics.
- Slug/SEO fields và localized descriptions.
- Query and pagination invariants.

Không công bố stock quantity nội bộ chỉ vì field đó có trong document; public DTO phải có privacy review.

### P1 — Content/SEO

- Posts/pages, redirects, publication state, canonical/SEO metadata.
- Sitemap source semantics và stable pagination.

### P1 — Commerce

- Order, order items, customer/shipping snapshots, payment state.
- Inventory reservations/adjustments, promo/coupon and shipping rules nếu có.
- Idempotency key and duplicate submission semantics.

Commerce schema chỉ được chốt sau khi đọc Admin's actual order/inventory models and Site's checkout needs. Không thiết kế order format dựa trên fixture giả.

## 7. Versioning, exports and release

- Tuân thủ SemVer và package-manager/workspace conventions hiện có.
- Non-breaking additions: minor; bug fixes: patch; breaking persisted-contract changes: major hoặc migration/versioning strategy rõ ràng.
- Có changelog và migration notes.
- `exports` phải có subpath rõ theo domain/collection; tránh deep imports vào `src` nội bộ.
- TypeScript declarations và ESM/CJS strategy phải thống nhất với consumer hiện tại.
- Kiểm thử package từ góc nhìn consumer thực tế của cả `tm-admin` và `tm-site`.
- Không publish release mới chỉ dựa trên unit tests của package; phải chạy compatibility fixtures/consumer builds.

## 8. CI, quality and tests

Khắc phục CI đã biết:

- Workflow trước đó không tìm thấy `pnpm-lock.yaml` khi `setup-node` bật pnpm cache. Agent phải xác minh package manager hiện dùng; commit lockfile phù hợp hoặc sửa workflow theo quyết định package-manager có chủ đích.
- Pin package manager version rõ ràng trong root `package.json` và CI.
- Không dùng `--frozen-lockfile` khi lockfile không tồn tại; giải pháp đúng là commit lockfile tương ứng, không bỏ qua tính reproducible.

Bắt buộc tối thiểu:

- `lint`, `typecheck`, `test`, `build` hoặc scripts tương đương.
- Contract tests cho mỗi collection được phát hành.
- Tests cho public DTO privacy separation.
- Compatibility tests đảm bảo fixtures cũ vẫn parse được hoặc migration được mô tả.
- Package export/import smoke tests.
- CI không sử dụng production secrets hoặc production database.

## 9. Phases thực hiện

### Phase 0 — Audit và inventory

- Ghi SHA của ba repos.
- Lập danh sách package/exports hiện có, dependency graph và package consumers.
- Đối chiếu các collection/model thật trong Admin và Site.
- Lập matrix `collection → canonical source → readers → writers → sensitivity → indexes`.
- Không sửa code ở phase này.

### Phase 1 — Chốt architecture và contract boundaries

- Cập nhật ADR mô tả persisted contracts vs API DTOs vs domain rules.
- Quyết định mở rộng package hiện có hay tạo `tm-data-contracts`.
- Chốt naming, exports, versioning và compatibility approach.
- Liệt kê UNKNOWN cần owner quyết định; không tự lấp bằng giả định.

### Phase 2 — Triển khai P0 contracts

- Navigation/config và catalog contracts theo source đã xác minh.
- Menu tree builder và sanitization tests.
- Fixtures giả lập, không lấy raw customer data.

### Phase 3 — Domain helpers và Mongo utility audit

- Bổ sung pure helpers có nhu cầu dùng chung rõ ràng.
- Bổ sung tests cho connection helper nếu cần.
- Không đưa app-specific persistence code vào shared package.

### Phase 4 — P1/P2 contracts

- Content/SEO, commerce, inquiry và các collection bổ sung theo ưu tiên.
- Mỗi contract có ownership/privacy/index/version notes.

### Phase 5 — Release và consumer integration

- Release package versions.
- Cập nhật Admin và Site consumers bằng phiên bản cụ thể.
- Chạy compatibility tests từ cả hai repo.
- Cập nhật docs/changelog/examples.

## 10. Acceptance criteria

- [ ] Không có hai package cùng định nghĩa hai canonical schema khác nhau cho một collection.
- [ ] Mỗi schema được xác minh từ source thật và có owner/read/write/privacy metadata.
- [ ] Persisted document schemas tách biệt API DTOs.
- [ ] Không export runtime Mongoose models hoặc shared global DB connection.
- [ ] `tm-admin` và `tm-site` có thể independently implement model/repository mà vẫn pass contract tests.
- [ ] Menu tree giữ nguyên quan hệ cha-con và metadata.
- [ ] Có compatibility/versioning/migration guidance.
- [ ] CI chạy được lint, typecheck, tests, build.
- [ ] Docs và package exports chính xác; không yêu cầu consumers import private source paths.

## 11. Không làm trong phạm vi này nếu chưa được duyệt

- Không thay đổi database name hoặc collection names.
- Không migrate/rename fields trong production.
- Không thêm shared React UI, Tailwind preset hoặc theme package trái với ADR hiện tại.
- Không thêm một backend service bắt buộc cho Admin/Site.
- Không buộc Site sử dụng Admin HTTP API cho mọi thao tác đọc.
- Không tạo/đổi model nghiệp vụ chưa có bằng chứng trong source.
- Không publish breaking release, merge main hoặc deploy tự động.

## 12. Báo cáo cuối cùng của agent

Phải trả về:

- Current commit SHAs và package versions.
- Danh sách collection contracts đã xác minh, chưa xác minh và lý do.
- Package/file được tạo hoặc sửa.
- Compatibility matrix giữa Admin và Site.
- Tests/commands và kết quả thực tế.
- Release/version đề xuất.
- Owner decisions còn thiếu.
