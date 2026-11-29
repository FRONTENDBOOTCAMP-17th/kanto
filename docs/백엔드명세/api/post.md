# 게시글·거래·결제 API

범위: 게시글 생성(구인·렌탈·중고)·삭제·영구 정리(cron)·도배 확인·이미지 검수·상세 캐시 갱신, 채팅 안의 예약 표시, 안전결제(에스크로: 결제 요청 → 결제 → 수령 확인 → 정산)·거래 후기, Xendit 웹훅, 헤더 공지 조회 (domain code `POST`).

| ID | Method | Path | 이름 | 권한 | 현재 구현 |
| --- | --- | --- | --- | --- | --- |
| POST-API-01 | DELETE | `/api/posts/{id}` | 게시글 삭제(소프트) | 본인 | Route Handler |
| POST-API-02 | POST | `/api/posts/cleanup` | 삭제 30일 지난 게시글 영구 정리 | cron | Route Handler |
| POST-API-03 | GET | `/api/posts/rate-check` | 게시글 작성 도배 한도 확인 | 로그인 사용자 | Route Handler |
| POST-API-04 | POST | `/api/moderate-image` | 이미지 유해성 검수 | 공개(IP 한도) | Route Handler |
| POST-API-05 | POST | `/api/payment/xendit/webhook` | Xendit 인보이스 콜백 | 외부 서비스(웹훅 토큰) | Route Handler |
| POST-API-06 | GET | `/api/notices/{locale}` | 공개 공지 목록 | 공개 | Route Handler |
| POST-API-07 | POST | `/api/jobs` (제안) | 구인 글 posts 행 생성 | 로그인 사용자 | Server Action |
| POST-API-08 | POST | `/api/rentals` (제안) | 렌탈 글 posts 행 생성 | 로그인 사용자 | Server Action |
| POST-API-09 | POST | `/api/used-goods` (제안) | 중고 글 posts 행 생성 | 로그인 사용자 | Server Action |
| POST-API-10 | POST | `/api/posts/revalidate` (제안) | 게시글 상세 캐시 갱신 | 로그인 사용자 | Server Action |
| POST-API-11 | POST | `/api/chat/{chatId}/payment-requests` (제안) | 안전결제 요청 | 본인(판매자) | Server Action |
| POST-API-12 | POST | `/api/transactions/{id}/checkout` (제안) | 결제 시작(인보이스 URL 발급) | 본인(구매자) | Server Action |
| POST-API-13 | POST | `/api/transactions/{id}/confirm-receipt` (제안) | 수령 확인 + 정산 송금 | 본인(구매자) | Server Action |
| POST-API-14 | POST | `/api/transactions/{id}/cancel` (제안) | 결제 대기 거래 취소 | 본인(거래 당사자) | Server Action |
| POST-API-15 | POST | `/api/transactions/{id}/reviews` (제안) | 거래 후기 작성 | 본인(거래 당사자) | Server Action |
| POST-API-16 | GET | `/api/chat/{chatId}/banner-state` (제안) | 채팅 배너 상태(후기 가능·결제요청 차단) | 로그인 사용자 | Server Action |
| POST-API-17 | PATCH | `/api/posts/{id}/reserve` (제안) | 예약중 표시 변경 | 본인(RLS로만 보장) | Server Action |
| POST-API-18 | POST | `/api/chat/{chatId}/reserve-messages` (제안) | 예약 변경 시스템 메시지 전송 | 로그인 사용자(채팅 참여자, RLS) | Server Action |

공통 사항
- "세션 클라이언트" = `src/utils/supabase/server.ts`의 `createClient()` (쿠키 세션, RLS 적용). "admin 클라이언트" = `src/lib/supabaseAdmin.ts`의 `supabaseAdmin` 또는 `src/utils/supabase/admin.ts`의 `createAdminClient()` (`SUPABASE_SECRET_KEY`, RLS 우회).
- 사용자 식별은 모두 `auth.getUser()` → `users.auth_id`로 `users.id` 조회. 정지 사용자(`users.suspended_until`) 검사는 이 도메인 어느 API에도 없다.
- Server Action은 실패 시 `throw new Error(<메시지>)`로 알린다. 제안 REST 경로의 **오류 status는 제안값**이며, 현재 클라이언트가 비교하는 메시지 문자열을 `{ "error": "<메시지>" }`로 그대로 돌려준다.
- 게시글 생성은 서버가 `posts` 행만 만든다. 이후 이미지 업로드(Storage `images` 버킷, 경로 `${userId}/${postId}/...`)와 상세 행(`jobs`/`rentals`/`used_goods`) INSERT, 실패 시 `posts` 롤백 DELETE는 **브라우저가 Supabase에 직접** 수행한다(RLS 적용, 예: `job/create/_lib/submitJobPost.ts`, `rental/create/_components/RentalCreateForm.tsx`). 이 흐름은 이번 전환 범위 밖이다.
- 재검증 대상(`src/services/revalidatePost.ts`의 `revalidatePostPages(postType)`): `used_goods` → `/[locale]/(user)/usedgoods/[id]`, `rental` → `/[locale]/(user)/rental/[id]`, `jobs` → `/[locale]/(user)/job/[id]` (모두 `revalidatePath(route, "page")`), 그리고 항상 `/[locale]/(user)/main` (page). 그 외 `postType`이면 main만 갱신.

---

<a id="post-api-01-delete-apipostsid"></a>
### POST-API-01 `DELETE /api/posts/{id}` — 게시글 삭제(소프트)
- **현재 구현**: Route Handler `src/app/api/posts/[id]/route.ts` (호출: `src/components/common/DeleteButton.tsx`)
- **권한**: 본인 (`posts.user_id === users.id`). admin 우회 없음.
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `id` | number | Y | `Number(id)`로 변환. 숫자 검증 없음(NaN이면 조회 실패 → 404) |

- **응답**: `200`
```json
{ "success": true }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 `{ "error": "Unauthorized" }` |
| 404 | `users` 행 없음 `{ "error": "User not found" }` |
| 404 | 게시글 조회 실패/없음 `{ "error": "Not found" }` |
| 403 | 작성자가 아님 `{ "error": "Forbidden" }` |
| 500 | UPDATE 실패 `{ "error": error.message }` |

- **데이터**: `users` SELECT(세션 클라이언트), `posts` SELECT `user_id, post_type` / UPDATE `status='deleted', deleted_at=now()` (admin 클라이언트). 상태 검사 없음(이미 deleted여도 다시 UPDATE).
- **부수 효과**: `revalidatePostPages(post.post_type)`. 실제 행 삭제는 POST-API-02가 30일 후 수행.
- **Node 전환 메모**: 쿠키 세션 → `Authorization: Bearer` JWT 검증. `revalidatePath` → Next 재검증 엔드포인트 호출(대상은 공통 사항의 경로 패턴). `id` 정수 검증을 추가할지 [NEEDS CLARIFICATION: NaN/음수 id를 400으로 바꿀지].

<a id="post-api-02-post-apipostscleanup"></a>
### POST-API-02 `POST /api/posts/cleanup` — 삭제 30일 지난 게시글 영구 정리
- **현재 구현**: Route Handler `src/app/api/posts/cleanup/route.ts`. 스케줄 `vercel.json` `crons: [{ path: "/api/posts/cleanup", schedule: "0 3 * * *" }]`.
- **권한**: cron
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| header | `Authorization` | string | Y | `Bearer ${CRON_SECRET}`와 정확히 일치. `CRON_SECRET` 미설정이면 항상 401(fail-closed) |

- **응답**: `200`
```json
{ "deleted": 3, "imagesDeleted": 7 }
```
  대상이 없으면 `{ "deleted": 0, "imagesDeleted": 0 }`.
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 시크릿 불일치/미설정 `{ "error": "Unauthorized" }` |
| 500 | 대상 조회 실패 또는 `posts` DELETE 실패 `{ "error": message }` |

- **데이터** (모두 admin 클라이언트):
  1. `posts` SELECT `id, post_type` WHERE `status='deleted' AND deleted_at < now()-30일` (건수 제한 없음)
  2. 유형별 이미지 URL 수집: `jobs.images`+`jobs.company_logo`(post_type `jobs`), `rentals.images`(`rental`), `used_goods.images`(`used_goods`)
  3. URL에서 `/storage/v1/object/public/images/` 뒤 경로만 추출 → Storage `images` 버킷 `remove()` (결과·오류 무시)
  4. `posts` DELETE `.in("id", postIds)` (count exact)
- **부수 효과**: FK CASCADE로 `jobs`/`rentals`/`used_goods`/`meetups`/`comments`/`chats`/`messages` 삭제, `transactions.post_id`·`reviews.post_id`는 SET NULL(`docs/데이터베이스/db-schema-reference.md`). `posts` DELETE 트리거 `trg_post_count`(`users.post_count` 갱신).
- **Node 전환 메모**: Vercel Cron은 GET으로 호출하는데 이 라우트는 POST만 내보낸다(공통 규칙 9장). AWS EventBridge Scheduler 등에서 호출 메서드를 맞출 것. 이미지 삭제가 DB DELETE보다 먼저라 DELETE 실패 시 이미지만 사라진다. `transactions.chat_id → chats.id`가 NO ACTION이라, 거래가 있는 채팅방이 CASCADE 삭제되려 하면 DELETE 전체가 실패할 수 있다 [NEEDS CLARIFICATION: 거래가 걸린 게시글의 정리 정책].

<a id="post-api-03-get-apipostsrate-check"></a>
### POST-API-03 `GET /api/posts/rate-check` — 게시글 작성 도배 한도 확인
- **현재 구현**: Route Handler `src/app/api/posts/rate-check/route.ts` (호출: `src/hooks/usedgoods/useCreateUsedGoodsForm.ts` — 사전 안내용, 실제 차단은 POST-API-07~09)
- **권한**: 로그인 사용자
- **요청**: 없음
- **응답**: `200`
```json
{ "allowed": true, "windowSec": 60, "maxCount": 3, "currentCount": 1 }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음/오류 `{ "error": "Unauthorized" }` |
| 404 | `users` 행 없음 `{ "error": "User not found" }` |
| 429 | `currentCount >= maxCount`. 본문 `{ "allowed": false, "message": "도배 방지를 위해서 짧은 시간동안 글 작성을 방지하고 있습니다. 잠시 후 다시 시도해주세요.", "windowSec", "maxCount", "currentCount" }` |
| 500 | count 조회 실패 `{ "error": message }` |

- **데이터**: `spam_config`(id=1) `post_window_sec`, `post_max_count` — 조회 실패 시 기본값 60초/3회. `posts` count WHERE `user_id=me AND created_at >= now()-windowSec` (status 무관, 삭제 글 포함). admin 클라이언트.
- **부수 효과**: 없음
- **Node 전환 메모**: 판정 로직을 POST-API-07~09와 공용 함수로 묶을 것(현재 4곳에 복제).

<a id="post-api-04-post-apimoderate-image"></a>
### POST-API-04 `POST /api/moderate-image` — 이미지 유해성 검수
- **현재 구현**: Route Handler `src/app/api/moderate-image/route.ts` → `src/lib/moderation/moderate.ts` → `providers/groq.ts`, `policy.ts` (호출: `src/lib/moderateImage.ts` — 브라우저에서 최대 1024px JPEG(0.85) data URL로 축소 후 전송)
- **권한**: 공개 (인증 없음, IP 기준 한도만)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| header | `x-forwarded-for` / `x-real-ip` | string | N | IP. `x-forwarded-for` 첫 값 → `x-real-ip` → `"unknown"` |
| body | `image` | string | Y | `data:<mime>;base64,<...>` 형식. `data:`로 시작해야 함. 크기 제한 없음 |
| body | `policy` | object | N | 카테고리별 임계값 덮어쓰기 `{ adult?, violence?, hate?, illegal? }` (0~1). 기본 모두 0.7. **클라이언트가 임의로 완화 가능** |

- **응답**: `200`
```json
{
  "requestId": "uuid",
  "allowed": true,
  "action": "allow",
  "categories": {
    "adult": { "score": 0.01, "flagged": false },
    "violence": { "score": 0, "flagged": false },
    "hate": { "score": 0, "flagged": false },
    "illegal": { "score": 0, "flagged": false }
  },
  "reason": null,
  "provider": "qwen3.8-27b",
  "degraded": false,
  "latencyMs": 812
}
```
  - 차단: `allowed=false, action="block"`, `reason`은 걸린 카테고리 라벨을 `", "`로 연결("성인/노출", "폭력/유혈", "혐오/극단주의", "불법/위험물").
  - 검수 불가(fail-closed): Groq 오류·8초 타임아웃 시에도 `200`으로 `allowed=false, action="review", reason="unavailable", provider="none", degraded=true`, 점수 모두 0.
- **오류**:

| status | 조건 |
| --- | --- |
| 429 | 해당 IP 카운트 ≥ 30 `{ "error": "rate_limit" }` |
| 400 | `image` 없음 또는 `data:`로 시작하지 않음 `{ "error": "invalid_image" }` |
| 500 | JSON 파싱 실패·Redis 오류 등 처리되지 않은 예외(명시 처리 없음) |

- **데이터**: Upstash Redis 키 `moderate_image:${ip}` (`get` → `incr` → `expire 60`). 외부 API: Groq(OpenAI 호환, `https://api.groq.com/openai/v1`, 모델 `qwen/qwen3.8-27b`, `response_format: json_object`, `GROQ_API_KEY`). 503/429 오류는 1.5초·3초 대기로 최대 3회 시도. DB 접근 없음.
- **부수 효과**: IP 카운트 증가(검증 실패 요청도 카운트됨). 매 요청 TTL을 60초로 다시 설정하므로 "마지막 요청 후 60초 무요청"이 돼야 초기화된다. 검수 결과 저장 없음.
- **Node 전환 메모**: `NextRequest`/`Response.json` → 일반 JSON. 본문 크기 상한을 서버 설정으로 정할 것(현재 Next 기본값 의존) [NEEDS CLARIFICATION: 허용 본문 크기]. `policy` 덮어쓰기를 공개 API에서 허용할지 [NEEDS CLARIFICATION: `policy` 파라미터 유지 여부]. Redis 유지 여부는 공통 규칙 10장.

<a id="post-api-05-post-apipaymentxenditwebhook"></a>
### POST-API-05 `POST /api/payment/xendit/webhook` — Xendit 인보이스 콜백
- **현재 구현**: Route Handler `src/app/api/payment/xendit/webhook/route.ts` → `src/services/payment/transaction.ts`
- **권한**: 외부 서비스(웹훅 토큰)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| header | `x-callback-token` | string | Y | `XENDIT_CALLBACK_TOKEN`과 `!==` 비교(상수 시간 비교 아님) |
| body | `external_id` | string | Y | `transactions.external_id` (`txn_<uuid>`) |
| body | `status` | string | N | `PAID`/`SETTLED` → 결제 완료, `EXPIRED` → 만료, 그 외 무시 |
| body | `id` | string | N | Xendit 인보이스 ID. 결제 완료 시 `xendit_invoice_id`에 저장(없으면 기존 값 유지) |

- **응답**: `200` (상태 변경이 없어도 동일)
```json
{ "received": true }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 토큰 없음/불일치 `{ "error": "invalid token" }` |
| 400 | `external_id` 없음 `{ "error": "missing external_id" }` |
| 404 | 거래 없음 `{ "error": "transaction not found" }` |
| 500 | `updateTransaction` 실패(예외 throw, 명시 처리 없음) |

- **데이터** (admin 클라이언트): `transactions` SELECT by `external_id`. 거래 `status='pending'`일 때만:
  - `PAID`/`SETTLED` → UPDATE `status='paid', paid_at=now(), xendit_invoice_id`
  - `EXPIRED` → UPDATE `status='expired'`
- **부수 효과**: 결제 완료 시 시스템 메시지 `postSystemMessage(paid, "결제가 완료되었습니다 · 상품 수령 후 결제 카드에서 '수령 확인'을 눌러주세요")` — `messages` INSERT(`type='system'`, `sender_id=buyer_id`, `transaction_id`), RPC `increment_unread`(판매자 쪽 +1), `chats.last_message_at/last_message_content` UPDATE. 메시지 실패는 로그만 남기고 200.
- **Node 전환 메모**: 그대로 이전 가능. 상태 전이 UPDATE에 `status='pending'` 조건이 없어(읽은 뒤 무조건 UPDATE) 동시에 같은 콜백이 오면 시스템 메시지가 중복될 수 있다 — 조건부 UPDATE(`.eq("status","pending")`)로 원자화 권장 [NEEDS CLARIFICATION: 중복 콜백 처리 방식 변경 허용 여부]. 404 응답 시 Xendit 재시도 동작 [NEEDS CLARIFICATION].

<a id="post-api-06-get-apinoticeslocale"></a>
### POST-API-06 `GET /api/notices/{locale}` — 공개 공지 목록
- **현재 구현**: Route Handler `src/app/api/notices/[locale]/route.ts` → `src/services/admin/adminNotices.ts` `getUpcomingPublicNotices` (호출: `src/hooks/useActiveNotices.ts`)
- **권한**: 공개
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `locale` | string | Y | `ko` / `en` / `fil` (`src/i18n/config.ts`) |

- **응답**: `200` — 아직 끝나지 않은(`now <= ends_at`) 공지 배열. 정렬 `created_at DESC`. 시작 전 공지도 포함(시작 시각 필터는 클라이언트).
```json
[{ "id": 1, "title": "점검 안내", "starts_at": "2026-11-30T00:00:00Z", "ends_at": "2026-12-01T00:00:00Z" }]
```
  `title`: `en` → `title_en ?? title`, `fil` → `title_fil ?? title`, `ko` → `title`.
- **오류**:

| status | 조건 |
| --- | --- |
| 404 | 지원하지 않는 locale, 본문 `[]` |
| (200 `[]`) | DB 조회 실패 시에도 빈 배열 200 |

- **데이터**: `notices` SELECT `id, title, title_en, title_fil, starts_at, ends_at, created_at` (admin 클라이언트, 건수 제한 없음).
- **부수 효과**: ISR 캐시 `revalidate = 300`(5분), `generateStaticParams`로 3개 locale 사전 생성. 관리자 공지 생성·수정·삭제 시 `revalidatePublicNotices()`가 `revalidatePath('/api/notices/{locale}')`로 즉시 무효화.
- **Node 전환 메모**: `next-intl`의 `hasLocale` → 고정 목록 검사. ISR 대신 `Cache-Control: public, s-maxage=300` + CDN 캐시, 관리자 수정 시 CDN 무효화(또는 이 API를 Next에 남김) [NEEDS CLARIFICATION: 공지 캐시를 어디서 무효화할지].

<a id="post-api-07-post-apijobs"></a>
### POST-API-07 `POST /api/jobs (제안)` — 구인 글 posts 행 생성
- **현재 구현**: Server Action `createJobPostRecord(title, profanityText)` in `src/app/[locale]/(user)/job/create/actions.ts` (호출: `job/create/_lib/submitJobPost.ts`)
- **권한**: 로그인 사용자
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `title` | string | Y | 검증 없음(길이·공백) |
| body | `profanityText` | string | Y | 금칙어 검사용 텍스트(클라이언트가 제목+본문을 합쳐 보냄). **`title`은 별도로 검사하지 않음** |

- **응답**: `201` (제안)
```json
{ "postId": 123 }
```
- **오류** (현재 throw 메시지 → 제안 status):

| status | 조건 |
| --- | --- |
| 401 | `UNAUTHORIZED` — 세션 없음 또는 `users` 행 없음 |
| 400 | `PROFANITY` — `containsProfanity(profanityText, "post")` 참 |
| 429 | `RATE_LIMIT` — 최근 `post_window_sec`(기본 60) 내 본인 `posts` 수 ≥ `post_max_count`(기본 3) |
| 500 | `POST_INSERT_FAILED` |

- **데이터** (admin 클라이언트): `users` SELECT, `profanity_rules` SELECT(scopes에 `post` 포함 규칙의 words를 소문자 부분 일치, 조회 실패 시 통과), `spam_config` SELECT, `posts` count, `posts` INSERT `{ user_id, post_type: "jobs", title, status: "active", view_count: 0, like_count: 0 }`.
- **부수 효과**: `posts` INSERT 트리거 — `trg_notify_on_new_post`(관심 카테고리/키워드 일치 사용자에게 `common_notifications` "관심 있는 새 게시글이 등록되었습니다"), `trg_post_count`. 재검증 없음(작성 후 목록으로 이동).
- **Node 전환 메모**: 쿠키 → JWT. throw 문자열 대신 status + `{ "error": "RATE_LIMIT" }` 등으로 반환. 상세 행(`jobs`) INSERT가 클라이언트에 있어 posts만 만들어진 고아 행이 남을 수 있음(클라이언트 롤백 의존).

<a id="post-api-08-post-apirentals"></a>
### POST-API-08 `POST /api/rentals (제안)` — 렌탈 글 posts 행 생성
- **현재 구현**: Server Action `createRentalPostRecord({ title, description })` in `src/app/[locale]/(user)/rental/create/actions.ts` (호출: `rental/create/_components/RentalCreateForm.tsx`)
- **권한**: 로그인 사용자
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `title` | string | Y | 검증 없음 |
| body | `description` | string | Y | 금칙어 검사에만 사용(`title + " " + description`). 저장은 클라이언트가 `rentals`에 직접 |

- **응답**: `201` (제안) `{ "postId": 123 }`
- **오류**: POST-API-07과 동일(`UNAUTHORIZED` 401, `PROFANITY` 400, `RATE_LIMIT` 429, `POST_INSERT_FAILED` 500).
- **데이터**: POST-API-07과 동일, `post_type: "rental"`.
- **부수 효과**: POST-API-07과 동일.
- **Node 전환 메모**: POST-API-07과 동일. 07~09는 `post_type`과 검사 텍스트만 다르므로 하나의 핸들러로 합칠 수 있음.

<a id="post-api-09-post-apiused-goods"></a>
### POST-API-09 `POST /api/used-goods (제안)` — 중고 글 posts 행 생성
- **현재 구현**: Server Action `createUsedGoodsPostRecord({ title, content })` in `src/app/[locale]/(user)/usedgoods/create/actions.ts` (호출: `usedgoods/create/_components/CreateUsedGoodsForm.tsx`)
- **권한**: 로그인 사용자
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `title` | string | Y | 검증 없음 |
| body | `content` | string | Y | 금칙어 검사에만 사용(`title + " " + content`) |

- **응답**: `201` (제안) `{ "postId": 123 }`
- **오류**: POST-API-07과 동일.
- **데이터**: POST-API-07과 동일, `post_type: "used_goods"`.
- **부수 효과**: POST-API-07과 동일.
- **Node 전환 메모**: POST-API-07과 동일.

<a id="post-api-10-post-apipostsrevalidate"></a>
### POST-API-10 `POST /api/posts/revalidate (제안)` — 게시글 상세 캐시 갱신
- **현재 구현**: Server Action `revalidatePostAfterEdit(postType)` in `src/services/revalidatePostAction.ts` (호출: 구인·렌탈·중고 수정 완료 후)
- **권한**: 로그인 사용자 (`auth.getClaims()`의 `sub` 존재만 확인, 게시글 소유 확인 없음)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `postType` | `"used_goods" \| "rental" \| "jobs"` | Y | 런타임 검증 없음(그 외 값이면 main만 갱신) |

- **응답**: `204` (제안). 현재 반환값 없음.
- **오류**: 없음 — 미로그인이면 **아무것도 하지 않고 정상 반환**(오류 아님). 제안: 401.
- **데이터**: DB 접근 없음.
- **부수 효과**: `revalidatePostPages(postType)` (공통 사항의 경로).
- **Node 전환 메모**: Node 서버에는 ISR 캐시가 없으므로 이 API는 Next에 남기거나, Node가 Next 재검증 엔드포인트를 비밀 키로 호출하는 프록시가 된다. 게시글 수정 자체가 클라이언트 직접 UPDATE라 수정 API를 Node로 옮기면 이 호출은 수정 API의 부수 효과로 흡수할 수 있다 [NEEDS CLARIFICATION: 게시글 수정 API를 Node로 옮길지].

<a id="post-api-11-post-apichatchatidpayment-requests"></a>
### POST-API-11 `POST /api/chat/{chatId}/payment-requests (제안)` — 안전결제 요청
- **현재 구현**: Server Action `createPaymentRequestAction({ chatId, postId, amount })` in `src/components/common/chat/features/payment/paymentActions.ts`
- **권한**: 본인(판매자) — `posts.user_id === me.id`
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `chatId` | number | Y | 채팅방 |
| body | `postId` | number | Y | 판매 게시글. **채팅방의 `chats.post_id`와 일치하는지 확인하지 않음** |
| body | `amount` | integer | Y | 양의 정수(PHP). 상한 없음 |

- **응답**: `201` (제안) — 생성된 메시지 + 발신자 + 거래
```json
{
  "id": 1, "chat_id": 10, "sender_id": 5, "post_id": 99, "content": "안전결제 요청 · ₱1,500",
  "type": "payment", "transaction_id": 7, "is_read": false, "created_at": "...",
  "sender": { "id": 5, "name": "...", "avatar_url": "...", "created_at": "..." },
  "transaction": { "id": 7, "status": "pending", "amount": 1500, "external_id": "txn_<uuid>", "...": "transactions 전체 컬럼" }
}
```
- **오류** (현재 throw 메시지 → 제안 status):

| status | 조건 |
| --- | --- |
| 401 | `Unauthorized` — 세션 없음 |
| 404 | `사용자를 찾을 수 없습니다.` |
| 400 | `결제 금액이 올바르지 않습니다.` — 정수 아님 또는 ≤ 0 |
| 403 | `안전결제는 판매자만 요청할 수 있습니다.` — 게시글 없음/작성자 아님 |
| 400 | `정산 계좌를 먼저 등록해주세요` — 본인 `bank_code`/`bank_account_number` 없음 |
| 409 | `이미 진행 중인 거래가 있습니다.` — 같은 채팅방에 `paid`/`released` 거래, 또는 생성 24시간 이내 `pending` 거래 존재 |
| 404 | `채팅방을 찾을 수 없습니다.` — RLS상 참여자가 아니면 여기서 걸림 |
| 404 | `구매자를 찾을 수 없습니다.` |
| 500 | 거래 INSERT·메시지 INSERT 실패 |

- **데이터**: 세션 클라이언트 — `users`, `posts` SELECT, `chats` SELECT/UPDATE, `messages` INSERT, RPC `increment_unread`, `chats.last_message_*` UPDATE. admin 클라이언트 — `transactions` SELECT(차단 판정), INSERT `{ post_id, post_title(스냅샷), chat_id, buyer_id(상대방), seller_id, amount, external_id: "txn_<uuid>" }`(status 기본 `pending`).
- **부수 효과**: 결제 카드 메시지(`type='payment'`) 전송, 상대가 채팅방을 나간 상태(`user_id_X_left=true`)면 `false`로 복귀, 상대 미읽음 +1. Xendit 호출 없음(인보이스는 POST-API-12에서 생성).
- **Node 전환 메모**: 거래 INSERT 후 메시지 INSERT가 실패하면 메시지 없는 `pending` 거래가 24시간 동안 결제 요청을 막는다(트랜잭션 없음). 차단 판정과 INSERT가 원자적이지 않아 동시 요청 시 중복 거래 가능. 사용자 권한 쓰기(RLS)를 유지하려면 요청 JWT로 Supabase 클라이언트를 만들 것.

<a id="post-api-12-post-apitransactionsidcheckout"></a>
### POST-API-12 `POST /api/transactions/{id}/checkout (제안)` — 결제 시작(인보이스 URL 발급)
- **현재 구현**: Server Action `startCheckoutAction(transactionId)` in `paymentActions.ts` → `src/lib/xendit.ts` `createInvoice`
- **권한**: 본인(구매자) — `transaction.buyer_id === me.id`
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `id` | number | Y | 거래 ID |

- **응답**: `200` (제안). 현재는 URL 문자열 그대로 반환.
```json
{ "invoiceUrl": "https://checkout.xendit.co/..." }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 / 404 | 세션 없음 / 사용자 없음 |
| 404 | `거래를 찾을 수 없습니다.` |
| 403 | `결제는 구매자만 진행할 수 있습니다.` |
| 409 | `이미 진행되었거나 종료된 거래입니다.` — status ≠ `pending` |
| 500 | `NEXT_PUBLIC_BASE_URL 환경변수가 필요합니다.` / Xendit 실패 `Xendit invoice 생성 실패: <status> <body>` / `XENDIT_SECRET_KEY` 미설정 |

- **데이터**: admin 클라이언트 `transactions` SELECT/UPDATE `xendit_invoice_id, xendit_invoice_url`. 외부 API Xendit `POST https://api.xendit.co/v2/invoices` (Basic `XENDIT_SECRET_KEY:`), 본문 `{ external_id, amount, currency: "PHP", description: "안전결제 거래 #<id>", success_redirect_url: "<BASE>/payment/return?txn=<id>", failure_redirect_url: "<BASE>/payment/return?txn=<id>&failed=1" }`.
- **부수 효과**: 이미 `xendit_invoice_url`이 있으면 Xendit 호출 없이 그 URL 반환(재사용). 24시간 지난 `pending` 거래도 status가 `pending`이면 결제 가능.
- **Node 전환 메모**: `NEXT_PUBLIC_BASE_URL`(리다이렉트 대상은 Next 페이지)을 Node 환경 변수로도 둘 것. 동시 호출 시 인보이스가 두 번 생성될 수 있음(같은 `external_id`) [NEEDS CLARIFICATION: Xendit의 external_id 중복 처리].

<a id="post-api-13-post-apitransactionsidconfirm-receipt"></a>
### POST-API-13 `POST /api/transactions/{id}/confirm-receipt (제안)` — 수령 확인 + 정산 송금
- **현재 구현**: Server Action `confirmReceiptAction(transactionId)` in `paymentActions.ts` → `claimTransactionRelease`, `createDisbursement`
- **권한**: 본인(구매자)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `id` | number | Y | 거래 ID |

- **응답**: `200` — `released`로 바뀐 거래 행(`transactions` 전체 컬럼, `xendit_disbursement_id`는 반영 전 값)
```json
{ "id": 7, "status": "released", "released_at": "...", "paid_at": "...", "amount": 1500, "...": "..." }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 / 404 | 세션 없음 / 사용자 없음 |
| 404 | `거래를 찾을 수 없습니다.` |
| 403 | `수령 확인은 구매자만 할 수 있습니다.` |
| 409 | `결제 완료된 거래만 수령 확인할 수 있습니다.` — status ≠ `paid` |
| 400 | `판매자가 정산 계좌를 등록하지 않았습니다. ...` |
| 409 | `이미 처리 중인 거래입니다. 잠시 후 확인해주세요.` — 조건부 UPDATE 0행 |

- **데이터**:
  1. 세션 클라이언트 `users` SELECT 판매자 `bank_code, bank_account_number, bank_account_name, name`
  2. admin 클라이언트 `transactions` UPDATE `status='released', released_at=now()` WHERE `id AND buyer_id AND status='paid'` (원자적 선점)
  3. 세션 클라이언트 `posts` UPDATE `is_sold=true, is_reserved=false` (post_id가 있을 때, 오류 무시)
  4. 외부 API Xendit `POST /disbursements` `{ external_id: "release_<id>", bank_code, account_holder_name: bank_account_name ?? name ?? "", account_number, description: "칸토 에스크로 정산 #<id>", amount }` → 성공 시 `transactions.xendit_disbursement_id` UPDATE
- **부수 효과**: 시스템 메시지 "구매자가 물건을 수령했습니다 · 거래 후기를 남겨보세요"(POST-API-05와 같은 `postSystemMessage`, 실패 로그만). 송금 실패는 로그만 남기고 성공 응답(재시도 없음).
- **Node 전환 메모**: 3번 `posts` UPDATE는 구매자 세션이라 RLS(`posts` UPDATE는 작성자·admin만)상 0행 처리될 가능성이 크다 [NEEDS CLARIFICATION: 현재 판매완료 표시가 실제로 반영되는지, admin 클라이언트로 바꿀지]. 송금 실패 거래의 재처리 경로가 없음 [NEEDS CLARIFICATION: 정산 실패 재시도/알림 방식]. Disbursement 콜백 처리 없음.

<a id="post-api-14-post-apitransactionsidcancel"></a>
### POST-API-14 `POST /api/transactions/{id}/cancel (제안)` — 결제 대기 거래 취소
- **현재 구현**: Server Action `cancelTransactionAction(transactionId)` in `paymentActions.ts`
- **권한**: 본인(거래 당사자 — 구매자 또는 판매자)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `id` | number | Y | 거래 ID |

- **응답**: `200` — `status='cancelled'`인 거래 행
- **오류**:

| status | 조건 |
| --- | --- |
| 401 / 404 | 세션 없음 / 사용자 없음 |
| 404 | `거래를 찾을 수 없습니다.` |
| 403 | `거래 당사자만 취소할 수 있습니다.` |
| 409 | `결제 대기 중인 거래만 취소할 수 있습니다.` |
| 500 | UPDATE 실패 |

- **데이터**: admin 클라이언트 `transactions` SELECT, UPDATE `status='cancelled'`(조건 없는 UPDATE).
- **부수 효과**: 없음 — 시스템 메시지 없음, Xendit 인보이스 만료 처리 없음.
- **Node 전환 메모**: 읽기와 UPDATE 사이에 웹훅이 `paid`로 바꾸면 결제된 거래가 `cancelled`로 덮어써질 수 있다. `.eq("status","pending")` 조건부 UPDATE 권장 [NEEDS CLARIFICATION: 취소 후 발급된 인보이스를 Xendit에서 만료시킬지].

<a id="post-api-15-post-apitransactionsidreviews"></a>
### POST-API-15 `POST /api/transactions/{id}/reviews (제안)` — 거래 후기 작성
- **현재 구현**: Server Action `createReviewAction({ transactionId, rating, content })` in `paymentActions.ts` → `src/services/review/review.ts`
- **권한**: 본인(거래 당사자)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `id` | number | Y | 거래 ID |
| body | `rating` | integer | Y | 1~5 |
| body | `content` | string | Y | `trim()` 후 저장. 빈 문자열 허용, 길이·금칙어 검사 없음 |

- **응답**: `201` (제안). 현재 반환값 없음.
- **오류**:

| status | 조건 |
| --- | --- |
| 401 / 404 | 세션 없음 / 사용자 없음 |
| 404 | `거래를 찾을 수 없습니다.` |
| 409 | `거래가 완료된 후에만 후기를 작성할 수 있습니다.` — status ≠ `released` |
| 403 | `거래 당사자만 후기를 작성할 수 있습니다.` |
| 400 | `별점은 1~5 사이여야 합니다.` |
| 409 | `이미 이 거래에 후기를 작성했습니다.` — 같은 거래·작성자의 삭제되지 않은 후기 존재 |
| 500 | INSERT 실패 |

- **데이터** (admin 클라이언트): `transactions` SELECT, `reviews` SELECT(중복), INSERT `{ reviewer_id, reviewee_id(상대방), role("buyer"|"seller"), rating, content, transaction_id, post_id, post_title, post_price: amount }`, `reviews` SELECT(평균) → `users.avg_rating` UPDATE.
- **부수 효과**: `reviews` INSERT 트리거 `reviews_sync_avg_rating_insert`가 `users.avg_rating`을 `ROUND(AVG,2)`로 갱신한 뒤, 코드의 `recalcAvgRating`이 반올림 없는 평균으로 다시 덮어쓴다.
- **Node 전환 메모**: 중복 확인이 애플리케이션 레벨뿐(`(transaction_id, reviewer_id)` UNIQUE 제약은 스키마 문서에 없음) — 동시 요청 시 중복 가능. 평균 갱신을 트리거로 일원화할지 [NEEDS CLARIFICATION: `avg_rating` 소수 자릿수 기준].

<a id="post-api-16-get-apichatchatidbanner-state"></a>
### POST-API-16 `GET /api/chat/{chatId}/banner-state (제안)` — 채팅 배너 상태
- **현재 구현**: Server Action `getChatBannerStateAction(chatId)` in `paymentActions.ts`
- **권한**: 로그인 사용자. 채팅방 참여 여부는 확인하지 않음(후기 가능 여부만 당사자 확인).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `chatId` | number | Y | 채팅방 |

- **응답**: `200`
```json
{ "reviewableTransactionId": 7, "paymentRequestBlocked": true }
```
  - `reviewableTransactionId`: 채팅방의 가장 최근 `released` 거래(`released_at DESC NULLS LAST, id DESC`)의 당사자가 나이고 아직 후기를 안 썼으면 그 ID, 아니면 `null`.
  - `paymentRequestBlocked`: POST-API-11의 차단 조건과 동일.
- **오류**: 401(`Unauthorized`), 404(`사용자를 찾을 수 없습니다.`).
- **데이터**: admin 클라이언트 `transactions` SELECT 2회, `reviews` SELECT.
- **부수 효과**: 없음
- **Node 전환 메모**: 참여자가 아니어도 임의 채팅방의 `paymentRequestBlocked`를 알 수 있음 — 참여자 검사 추가 여부 [NEEDS CLARIFICATION].

<a id="post-api-17-patch-apipostsidreserve"></a>
### POST-API-17 `PATCH /api/posts/{id}/reserve (제안)` — 예약중 표시 변경
- **현재 구현**: Server Action `toggleReserveAction(postId, isReserved)` in `src/components/common/chat/features/reserve/toggleReserveAction.ts` (호출: 채팅방 `useReserveToggle.ts`, 이어서 POST-API-18 호출)
- **권한**: 본인 — 코드에 인증·소유 검사 없음. 세션 클라이언트 UPDATE라 RLS(`posts` UPDATE: 작성자 또는 admin)로만 제한.
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `id` | number | Y | 게시글 |
| body | `isReserved` | boolean | Y | 예약중 여부 |

- **응답**: `204` (제안). 현재 반환값 없음.
- **오류**: Supabase UPDATE 오류 시 throw(제안 500). RLS로 0행이 갱신돼도(미로그인·타인 글) **오류 없이 성공**.
- **데이터**: 세션 클라이언트 `posts` UPDATE `is_reserved`.
- **부수 효과**: `posts.updated_at` 트리거(`handle_updated_at`). 재검증 없음.
- **Node 전환 메모**: 401/403을 명시적으로 돌려주도록 소유 검사 추가 권장. 상세 페이지 ISR 캐시 갱신 여부 [NEEDS CLARIFICATION: 예약 표시 변경 시 `revalidatePostPages` 필요 여부].

<a id="post-api-18-post-apichatchatidreserve-messages"></a>
### POST-API-18 `POST /api/chat/{chatId}/reserve-messages (제안)` — 예약 변경 시스템 메시지 전송
- **현재 구현**: Server Action `sendReserveSystemMessageAction(postId, isReserved, chatId)` in `toggleReserveAction.ts` → `src/services/chat/message.ts` `postMessage`
- **권한**: 로그인 사용자 + RLS(`messages` INSERT: `sender_id = my_user_id()` 이고 채팅방 참여자). 판매자인지는 확인하지 않음.
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `chatId` | number | Y | 채팅방 |
| body | `postId` | number | Y | 게시글 |
| body | `isReserved` | boolean | Y | `true` → "판매자가 예약중으로 변경했습니다", `false` → "판매자가 예약중을 취소했습니다" |

- **응답**: `201` (제안). 현재 반환값 없음.
- **오류**: 401(`Unauthorized`), 404(`사용자를 찾을 수 없습니다.`), 500(메시지 INSERT 실패, RLS 거부 포함).
- **데이터**: 세션 클라이언트 `users` SELECT, `messages` INSERT(`type='system'`, `sender_id=me`), `chats` SELECT, RPC `increment_unread`(상대 +1), `chats.last_message_at/last_message_content` UPDATE.
- **부수 효과**: `messages` INSERT 트리거 `trg_update_last_message_at`. 채팅 알림 트리거는 2026-06-23 마이그레이션(`20260623000000_drop_chat_notifications.sql`)으로 제거돼 알림 없음.
- **Node 전환 메모**: POST-API-17과 하나의 API로 합치면(예약 변경 + 메시지) 클라이언트 2회 호출과 부분 실패를 없앨 수 있음 [NEEDS CLARIFICATION: 두 API 통합 여부].
