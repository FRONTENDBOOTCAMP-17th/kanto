# 인증·사용자 API

범위: 로그인·OAuth 콜백·이메일 중복 확인·비밀번호 재설정·회원 탈퇴/철회·본인인증·약관 조회·KTS 재계산·내 거래 목록·사용자 차단 (domain code `AUTH`).

| ID | Method | Path | 이름 | 권한 | 현재 구현 |
| --- | --- | --- | --- | --- | --- |
| AUTH-API-01 | POST | `/api/login` | 이메일 로그인 | 공개 | Route Handler |
| AUTH-API-02 | POST | `/api/auth/check-email` | 이메일 가입 여부 확인 | 공개 | Route Handler |
| AUTH-API-03 | POST | `/api/auth/reset-password` | 비밀번호 재설정 인증번호 발송 | 공개 | Route Handler |
| AUTH-API-04 | PATCH | `/api/auth/reset-password` | 비밀번호 재설정 인증번호 확인 | 공개 | Route Handler |
| AUTH-API-05 | PUT | `/api/auth/reset-password` | 비밀번호 변경 | 공개 | Route Handler |
| AUTH-API-06 | GET | `/auth/callback` | OAuth 콜백(코드 → 세션 교환) | 공개 | Route Handler |
| AUTH-API-07 | DELETE | `/api/user` | 회원 탈퇴 요청(소프트 삭제) | 본인 | Route Handler |
| AUTH-API-08 | PATCH | `/api/user` | 회원 탈퇴 철회 | 본인 | Route Handler |
| AUTH-API-09 | POST | `/api/profile/verification` | 본인인증 인증번호 발송 | 로그인 사용자 | Route Handler |
| AUTH-API-10 | PATCH | `/api/profile/verification` | 본인인증 인증번호 확인 | 로그인 사용자 | Route Handler |
| AUTH-API-11 | GET | `/api/terms` | 약관 본문 조회 | 공개 | Route Handler |
| AUTH-API-12 | POST | `/api/scores/recalculate` (제안) | KTS·KPPS 전체 재계산 | 공개(검사 없음) | Server Action |
| AUTH-API-13 | GET | `/api/me/transactions` (제안) | 내 거래 목록 | 로그인 사용자 | Server Action |
| AUTH-API-14 | POST | `/api/users/{blockedId}/block` (제안) | 사용자 차단 | 로그인 사용자 | Server Action |
| AUTH-API-15 | DELETE | `/api/users/{blockedId}/block` (제안) | 사용자 차단 해제 | 로그인 사용자 | Server Action |

공통 사항
- "세션 클라이언트" = `src/utils/supabase/server.ts`의 `createClient()` (`@supabase/ssr`, publishable key, `cookies()`로 세션 쿠키 읽기/쓰기, RLS 적용).
- "admin 클라이언트" = `SUPABASE_SECRET_KEY` 사용(RLS 우회). `src/lib/supabaseAdmin.ts`, `src/utils/supabase/admin.ts`, 또는 라우트 내부 `createClient(url, SECRET_KEY)`.
- 인증번호 유틸 `src/utils/verificationCode.ts`: 6자리 숫자(`Math.random`), TTL 180초. Upstash Redis(`UPSTASH_REDIS_REST_URL/TOKEN`)가 있으면 Redis `SET ex=180`, 없거나 실패 시 프로세스 메모리 `Map`에 저장. 메일은 nodemailer Gmail(`GMAIL_USER`, `GMAIL_APP_PASSWORD`).
- `src/proxy.ts`: `/api/*`, `/auth/*`는 로케일 라우팅·로그인 리다이렉트 대상이 아니다. 단 `sb-*-auth-token` 쿠키가 있으면 `getClaims()`로 세션을 갱신하고 갱신 쿠키를 응답에 싣는다.

---

<a id="auth-api-01-post-apilogin"></a>
### AUTH-API-01 `POST /api/login` — 이메일 로그인
- **현재 구현**: Route Handler `src/app/api/login/route.ts`
- **권한**: 공개
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| header | `x-forwarded-for` / `x-real-ip` | string | N | 클라이언트 IP. `x-forwarded-for` 첫 값 → `x-real-ip` → `"unknown"` 순 |
| body | `email` | string | Y | 검증 없음(그대로 Supabase에 전달) |
| body | `password` | string | Y | 검증 없음 |

- **응답**: `200`
```json
{ "session": { "access_token": "...", "refresh_token": "...", "expires_in": 3600, "user": {} } }
```
  (Supabase `signInWithPassword`의 `data.session` 그대로)
- **오류**:

| status | 조건 |
| --- | --- |
| 429 | 최근 15분 내 해당 IP `login_fail` 이벤트 ≥ 5. 본문 `{ "code": "too_many_requests", "failedAttempts": 5 }` |
| `error.status` (없으면 400) | Supabase 로그인 실패. 본문 `{ "code": error.code, "failedAttempts": 이전실패수+1 }` (클라이언트는 `invalid_credentials`, `email_not_confirmed`를 구분 처리) |

- **데이터**: `rate_limit_events`(scope=`login_fail`, identifier=IP) DELETE/SELECT count/INSERT — admin 클라이언트. Supabase Auth `signInWithPassword`(admin 클라이언트, `X-Forwarded-For` 헤더 전달).
- **부수 효과**:
  1. 윈도우(15분) 밖의 해당 IP 이벤트 lazy delete
  2. 실패 시 이벤트 1행 INSERT, 성공 시 해당 IP의 `login_fail` 이벤트 전부 DELETE
  3. 쿠키를 설정하지 않음 — 클라이언트(`LoginForm.tsx`)가 받은 session으로 `supabase.auth.setSession()` 호출
  4. 백스톱: pg_cron `rate-limit-events-cleanup`(매시 정각)
- **Node 전환 메모**: `NextResponse.json` → 일반 JSON 응답. 프록시(ALB/CloudFront) 뒤에서 실제 클라이언트 IP를 얻도록 trust proxy 설정 필요. 카운트 조회와 INSERT가 원자적이지 않음(동시 요청 시 한도 초과 가능) — 현재 동작 그대로 유지할지 [NEEDS CLARIFICATION: 원자적 rate limit 필요 여부].

<a id="auth-api-02-post-apiauthcheck-email"></a>
### AUTH-API-02 `POST /api/auth/check-email` — 이메일 가입 여부 확인
- **현재 구현**: Route Handler `src/app/api/auth/check-email/route.ts` (호출: `signup/_lib/checkEmailDuplication.ts`)
- **권한**: 공개
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `email` | string | Y | trim + 소문자 변환 후 비교 |

- **응답**: `200`
```json
{ "exists": true }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 400 | `email` 누락/공백 → `{ "error": "missing_fields" }` |
| 500 | DB 조회 오류 → `{ "error": "check_failed" }` |

- **데이터**: `public.users` SELECT `id` WHERE `email = normalizedEmail` (admin 클라이언트, `maybeSingle`). `deleted_at` 조건 없음(탈퇴 대기 계정도 exists=true).
- **부수 효과**: 없음. rate limit 없음.
- **Node 전환 메모**: Next 의존성은 `NextResponse`뿐. 이메일 존재 여부 노출(계정 열거) 엔드포인트이므로 rate limit 추가 여부 [NEEDS CLARIFICATION: check-email rate limit 정책].

<a id="auth-api-03-post-apiauthreset-password"></a>
### AUTH-API-03 `POST /api/auth/reset-password` — 비밀번호 재설정 인증번호 발송
- **현재 구현**: Route Handler `src/app/api/auth/reset-password/route.ts` `POST` (호출: `login/_components/FindPasswordModal.tsx`)
- **권한**: 공개
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `name` | string | Y | trim 후 `users.name`과 정확히 일치 |
| body | `email` | string | Y | trim+소문자로 `users.email`과 비교 |
| body | `locale` | `ko`\|`en`\|`fil` | N | 메일 문구 언어. 미지정/미지원 시 `ko` |

- **응답**: `200` (+ `Server-Timing: match;dur=…, save;dur=…, total;dur=…` 헤더)
```json
{ "expiresIn": 180, "isEmailSent": true, "devCode": "123456" }
```
  `devCode`는 메일 미설정 && `NODE_ENV !== "production"`일 때만 포함.
- **오류**:

| status | 조건 |
| --- | --- |
| 400 | `name` 또는 `email` 누락 → `missing_fields` |
| 404 | 이름 일치 사용자 없음 → `name_not_found` / 이름은 있으나 이메일+`auth_id` 일치 없음 → `email_not_found` |
| 500 | production에서 Gmail 미설정 → `email_not_configured` |

- **데이터**: `public.users` SELECT `auth_id, email` WHERE `name = trimmedName` (admin). 인증번호 저장 키 `password_reset:{email.toLowerCase()}` (Redis 또는 메모리, TTL 180초). Gmail SMTP.
- **부수 효과**: 응답 후 `after()`로 메일 발송(제목/본문 locale별: ko/en/fil). 발송 실패 시 저장된 코드 삭제. rate limit 없음. 재요청 시 코드 덮어씀.
- **Node 전환 메모**: `after()` → 응답 후 비동기 작업(큐 또는 `setImmediate`/fire-and-forget, Lambda라면 SQS 등). 메모리 fallback은 다중 인스턴스에서 공유되지 않으므로 Redis 필수화 권장 [NEEDS CLARIFICATION: Redis 미설정 시 메모리 fallback 유지 여부]. 키 생성 시 email을 trim하지 않음(소문자화만) — 현재 동작.

<a id="auth-api-04-patch-apiauthreset-password"></a>
### AUTH-API-04 `PATCH /api/auth/reset-password` — 비밀번호 재설정 인증번호 확인
- **현재 구현**: Route Handler `src/app/api/auth/reset-password/route.ts` `PATCH`
- **권한**: 공개
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `email` | string | Y | 키 `password_reset:{email.toLowerCase()}` |
| body | `code` | string | Y | trim 후 비교 |

- **응답**: `200`
```json
{ "verified": true }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 400 | 누락 → `missing_fields` / 저장 코드 없음(만료) → `code_expired` / 불일치 → `code_mismatch` |

- **데이터**: 인증번호 저장소 읽기만. DB 접근 없음.
- **부수 효과**: 없음(코드 삭제 안 함 — AUTH-API-05에서 재검증). 시도 횟수 제한 없음.
- **Node 전환 메모**: `NextResponse`만 대체. 6자리 코드에 시도 제한이 없음 [NEEDS CLARIFICATION: 인증번호 오입력 횟수 제한 도입 여부].

<a id="auth-api-05-put-apiauthreset-password"></a>
### AUTH-API-05 `PUT /api/auth/reset-password` — 비밀번호 변경
- **현재 구현**: Route Handler `src/app/api/auth/reset-password/route.ts` `PUT`
- **권한**: 공개(유효한 인증번호 보유 필요)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `name` | string | Y | |
| body | `email` | string | Y | |
| body | `code` | string | Y | |
| body | `newPassword` | string | Y | `/^(?=.*[a-zA-Z])(?=.*\d).{8,}$/` (영문+숫자 포함 8자 이상) |

- **응답**: `200`
```json
{ "success": true }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 400 | 누락 → `missing_fields` / 정규식 불일치 → `invalid_password` / 코드 없음·불일치 → `code_invalid_or_expired` |
| 404 | `name_not_found` / `email_not_found` (AUTH-API-03과 동일 매칭) |
| 500 | `auth.admin.updateUserById` 실패 → `update_failed` |

- **데이터**: 인증번호 저장소 읽기 → `public.users` SELECT(admin) → Supabase Auth Admin `updateUserById(authId, { password })`.
- **부수 효과**: 성공 시 인증번호 삭제. 기존 세션 무효화 처리 없음.
- **Node 전환 메모**: Next 의존성 `NextResponse`만. Service role key가 필요한 Auth Admin API 호출.

<a id="auth-api-06-get-authcallback"></a>
### AUTH-API-06 `GET /auth/callback` — OAuth 콜백
- **현재 구현**: Route Handler `src/app/auth/callback/route.ts` (OAuth 제공자: kakao, google, facebook — `LoginForm.tsx`의 `signInWithOAuth` `redirectTo`)
- **권한**: 공개
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| query | `code` | string | N | Supabase PKCE auth code |
| query | `next` | string | N | 성공 후 이동 경로. 기본 `/`. `/`로 시작하고 `//`로 시작하지 않을 때만 허용, 아니면 `/` |

- **응답**: `302`(Next `NextResponse.redirect` 기본) → `{origin}{next}` (교환 성공)
- **오류**:

| status | 조건 |
| --- | --- |
| 302 → `{origin}/login` | `code` 없음 또는 `exchangeCodeForSession` 실패(서버 로그 `console.error`) |

- **데이터**: Supabase Auth `exchangeCodeForSession(code)` (세션 클라이언트). DB 직접 접근 없음.
- **부수 효과**: 세션 쿠키(`sb-<project>-auth-token[.N]`) 설정 — `cookies()` 경유. PKCE code verifier 쿠키 읽기.
- **Node 전환 메모**: 이 라우트는 브라우저 쿠키 기반 세션을 만드는 것이 본질이라 Node 서버로 옮기면 쿠키 도메인/PKCE verifier 쿠키 공유 문제가 생긴다 [NEEDS CLARIFICATION: OAuth 콜백을 Next에 남길지, Node로 옮기고 쿠키 도메인을 공유할지]. 옮길 경우 `redirect` → `302 Location` 헤더 직접 설정, open redirect 방지 규칙 유지.

<a id="auth-api-07-delete-apiuser"></a>
### AUTH-API-07 `DELETE /api/user` — 회원 탈퇴 요청
- **현재 구현**: Route Handler `src/app/api/user/route.ts` `DELETE` (호출: `hooks/profile/useProfileInfo.ts`)
- **권한**: 본인
- **요청**: 본문 없음. 세션 쿠키로 사용자 식별.
- **응답**: `200`
```json
{ "success": true }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 → `"인증되지 않은 요청입니다."` |
| 404 | `users` 행 없음 → `"사용자 정보를 찾을 수 없습니다."` |
| 500 | 게시글 비공개 실패 → `"게시글 비공개 처리에 실패했습니다."` / `deleted_at` 기록 실패 → `"계정 삭제 요청에 실패했습니다."` |

- **데이터** (admin 클라이언트):
  1. `users` SELECT `id` WHERE `auth_id = user.id`
  2. `posts` UPDATE `status='inactive'` WHERE `user_id = id AND post_type IN ('used_goods','jobs','rental')`
  3. `users` UPDATE `deleted_at = now()` WHERE `auth_id = user.id`
- **부수 효과**: 오류 본문 키는 `error`(한국어 메시지). 2와 3은 트랜잭션이 아님(3 실패 시 게시글만 숨겨진 상태로 남음). 30일 후 하드 삭제는 DB 함수 `cleanup_deleted_users()`가 담당하나 스케줄 등록 여부 미확인. 이미 `inactive`였던 게시글과 탈퇴로 숨겨진 게시글을 구분하지 않음.
- **Node 전환 메모**: 세션 쿠키 → `Authorization: Bearer <Supabase JWT>` 검증(`auth.getUser(jwt)` 또는 JWKS). 2·3을 단일 DB 트랜잭션/RPC로 묶는 것 고려.

<a id="auth-api-08-patch-apiuser"></a>
### AUTH-API-08 `PATCH /api/user` — 회원 탈퇴 철회
- **현재 구현**: Route Handler `src/app/api/user/route.ts` `PATCH` (호출: `useProfileInfo.ts`, `components/common/DeletionPendingBanner.tsx`)
- **권한**: 본인
- **요청**: 본문 없음.
- **응답**: `200`
```json
{ "success": true }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 |
| 404 | `users` 행 없음 |
| 500 | `deleted_at` 해제 실패 → `"탈퇴 철회에 실패했습니다."` / 게시글 복구 실패 → `"게시글 복구에 실패했습니다."` |

- **데이터** (admin): `users` UPDATE `deleted_at = null` → `posts` UPDATE `status='active'` WHERE `user_id = id AND post_type IN (...) AND status='inactive'`.
- **부수 효과**: 탈퇴 전부터 `inactive`였던 게시글도 `active`로 복구됨(현재 동작). `deleted_at`이 null인 사용자가 호출해도 성공 처리.
- **Node 전환 메모**: AUTH-API-07과 동일.

<a id="auth-api-09-post-apiprofileverification"></a>
### AUTH-API-09 `POST /api/profile/verification` — 본인인증 인증번호 발송
- **현재 구현**: Route Handler `src/app/api/profile/verification/route.ts` `POST` (호출: `profile/_components/IdentityVerificationModal.tsx`)
- **권한**: 로그인 사용자
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `name` | string | Y | 메일 본문 인사말에만 사용(DB 대조 없음) |
| body | `email` | string | Y | trim+소문자가 `auth.user.email`(소문자)과 같아야 함 |

- **응답**: `200`
```json
{ "expiresIn": 180, "isEmailSent": true, "devCode": "123456", "storage": "redis" }
```
  `storage`: `"redis"` | `"memory"`. `devCode`는 메일 미설정 && 비 production일 때만.
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 |
| 400 | `name`/`email` 누락 / 이메일이 가입 이메일과 불일치 |
| 502 | 메일 발송 예외 → `"인증번호 이메일 발송에 실패했습니다. {message}"` (코드 삭제) |
| 500 | production에서 메일 미설정 (코드 삭제) |

- **데이터**: Supabase Auth `getUser`. 인증번호 키 `profile_verification:{authUserId}:{email}`. Gmail SMTP(기본 제목 `[Kanto] 본인인증 인증번호`, 한국어 고정).
- **부수 효과**: 메일은 응답 전에 동기 발송(`after()` 미사용). rate limit 없음.
- **Node 전환 메모**: 세션 쿠키 → Bearer JWT. 응답의 `storage` 필드는 디버그 성격 [NEEDS CLARIFICATION: `storage` 필드를 Node API 응답에 유지할지].

<a id="auth-api-10-patch-apiprofileverification"></a>
### AUTH-API-10 `PATCH /api/profile/verification` — 본인인증 인증번호 확인
- **현재 구현**: Route Handler `src/app/api/profile/verification/route.ts` `PATCH`
- **권한**: 로그인 사용자
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| body | `email` | string | Y | |
| body | `code` | string | Y | |

- **응답**: `200`
```json
{ "verified": true }
```
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 |
| 400 | 누락 → `"이메일과 인증번호를 입력해주세요."` / 만료 → `"인증 시간이 만료되었습니다."` / 불일치 → `"인증번호가 일치하지 않습니다."` |

- **데이터**: 인증번호 저장소 읽기·삭제. Supabase Auth `updateUser({ data: { identity_verified: true } })` — 사용자 `user_metadata` 갱신(세션 클라이언트).
- **부수 효과**: `updateUser` 오류는 무시됨(응답은 항상 `verified: true`). 세션 쿠키 갱신 가능. `identity_verified`는 `/create`, `/job/create`, `/rental/create`, `/usedgoods/create` 페이지 진입 조건으로 사용됨.
- **Node 전환 메모**: 세션 쿠키 → Bearer JWT. 서버에서는 `auth.admin.updateUserById(id, { user_metadata })`로 대체 가능. 갱신된 메타데이터는 클라이언트가 세션을 refresh해야 JWT에 반영됨. `user_metadata`는 사용자가 클라이언트 SDK로 직접 수정 가능한 영역이라 위조 가능 [NEEDS CLARIFICATION: `identity_verified`를 `app_metadata` 또는 DB 컬럼으로 옮길지].

<a id="auth-api-11-get-apiterms"></a>
### AUTH-API-11 `GET /api/terms` — 약관 본문 조회
- **현재 구현**: Route Handler `src/app/api/terms/route.ts` (호출: `signup/_hooks/useSignupTerms.ts`), `src/services/notion/notion.ts`의 `getNotionPage`
- **권한**: 공개
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| query | `type` | `service`\|`terms`\|`privacy`\|`payment`\|`policy`\|`youth`\|`age` | Y | `terms`는 `service`와 같은 페이지. `age`는 코드 내 고정 문구 |
| query | `locale` | `ko`\|`en`\|`fil` | N | 기본/미지원 시 `ko` |

- **응답**: `200`, 헤더 `Cache-Control: public, max-age=300, s-maxage=3600, stale-while-revalidate=86400`
```json
{ "title": "서비스 이용약관", "content": "# markdown..." }
```
  `type=age`이면 `title: ""`, `content`는 locale별 만 18세 확인 문구.
- **오류**:

| status | 조건 |
| --- | --- |
| 400 | `type` 누락 또는 해당 locale의 페이지 ID env 미설정 → `{ "error": "invalid type" }` |
| 502 | Notion 조회 실패 → `{ "error": "failed to load content" }` |

- **데이터**: Notion API(`NOTION_API_KEY`) `pages.retrieve` + `notion-to-md` 변환. 페이지 ID env: `NOTION_TERMS_{SERVICE|PRIVACY|PAYMENT|POLICY|YOUTH}_PAGE_ID`, `NOTION_TERMS_EN_*`, `NOTION_TERMS_FIL_*`.
- **부수 효과**: 프로세스 메모리 캐시 1시간(`pageCache`). DB 접근 없음.
- **Node 전환 메모**: `req.nextUrl.searchParams` → 표준 query 파싱. 인스턴스 메모리 캐시는 인스턴스별로 동작(유지 가능). CDN 캐시 헤더 그대로 유지.

<a id="auth-api-12-post-apiscoresrecalculate"></a>
### AUTH-API-12 `POST /api/scores/recalculate` (제안) — KTS·KPPS 전체 재계산
- **현재 구현**: Server Action `refreshKtsScore` in `src/app/[locale]/(user)/profile/_lib/actions.ts` (호출: `profile/_components/ProfileScore.tsx`, `main/_components/popular/PopularRefreshButton.tsx`)
- **권한**: 공개 — 코드상 인증·권한 검사 없음 [NEEDS CLARIFICATION: 의도된 권한(로그인 사용자/admin)과 호출 빈도 제한]
- **요청**: 인자 없음.
- **응답**: `204` (현재 반환값 `void`)
- **오류**:

| status | 조건 |
| --- | --- |
| — | RPC 오류를 확인하지 않음(항상 성공으로 끝남). Node에서는 500 반환 제안 |

- **데이터**: admin 클라이언트로 RPC `recalculate_kts()` → `recalculate_kpps()` 순차 호출. 전체 유저 `users.kts_score/kts_grade` 갱신, `user_trust_history` 스냅샷, `rental`/`used_goods` 게시글 KPPS·`is_popular` 갱신(`docs/데이터베이스/supabase-db-객체-정리.md` 2-9).
- **부수 효과**: 전체 테이블 대상 배치 연산. 동일 작업이 pg_cron(`recalculate-kts` 03:00/15:00, `recalculate-kpps` 03:30/15:30)으로도 실행됨. revalidatePath 없음.
- **Node 전환 메모**: `"use server"` → REST 엔드포인트. 순서(KTS 후 KPPS) 유지 필수.

<a id="auth-api-13-get-apimetransactions"></a>
### AUTH-API-13 `GET /api/me/transactions` (제안) — 내 거래 목록
- **현재 구현**: Server Action `getMyTransactions` in `src/app/[locale]/(user)/profile/_lib/actions.ts` (호출: `ProfileTransactionsSection.tsx`, React Query `queryFn`)
- **권한**: 로그인 사용자 (본인 거래만)
- **요청**: 인자 없음.
- **응답**: `200` — `created_at` 내림차순, 페이지네이션 없음
```json
[
  {
    "id": 1, "amount": 10000, "status": "paid",
    "created_at": "...", "paid_at": "...", "released_at": null,
    "buyer_id": 10, "seller_id": 20, "post_id": 5, "post_title": "...", "chat_id": 3
  }
]
```
  `status`: `pending`|`paid`|`released`|`cancelled`|`expired`.
- **오류**:

| status | 조건 |
| --- | --- |
| 200 `[]` | 현재: 비로그인 또는 `users` 행 없음 또는 조회 오류 시 빈 배열. Node에서는 비로그인 401 제안 |

- **데이터**: 세션 클라이언트(RLS 적용). `users` SELECT `id` WHERE `auth_id` → `transactions` SELECT WHERE `buyer_id = me OR seller_id = me`. RLS `transactions_select_participants`가 동일 조건 보장.
- **부수 효과**: 없음.
- **Node 전환 메모**: 사용자 JWT로 Supabase 클라이언트를 만들어(RLS 유지) 조회하거나, service role 사용 시 참여자 필터를 반드시 서버에서 적용.

<a id="auth-api-14-post-apiusersblockedidblock"></a>
### AUTH-API-14 `POST /api/users/{blockedId}/block` (제안) — 사용자 차단
- **현재 구현**: Server Action `blockUserStandaloneAction(blockedId: number)` in `src/services/user/blockUser.ts` (호출: `PublicProfileView.tsx`, `ChatHeader/_hooks/useUserBlock.ts`, `GroupChatRoom/_hooks/useMemberModeration.ts`)
- **권한**: 로그인 사용자
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `blockedId` | number | Y | 차단 대상 `users.id`(내부 숫자 ID). 존재 여부 검증 없음(FK가 거부) |

- **응답**: `204` (현재 `void`)
- **오류** (현재는 `throw new Error`로 클라이언트에 예외 전달):

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 (`"Unauthorized"`) |
| 404 | 본인 `users` 행 없음 (`"유저를 찾을 수 없습니다."`) |
| 400 | `blockedId`가 본인 (`"자기 자신은 차단할 수 없습니다."`) |

- **데이터**: 세션 클라이언트. `user_blocks` UPSERT `{ blocker_id, blocked_id }` `onConflict: blocker_id,blocked_id`, `ignoreDuplicates` (중복 차단은 무시, 멱등). RLS `own blocks - insert`: `blocker_id = my_user_id()`. UNIQUE `(blocker_id, blocked_id)`, FK `users(id) ON DELETE CASCADE`.
- **부수 효과**: upsert 오류를 확인하지 않음(실패해도 성공 처리). revalidatePath 없음. 알림 없음.
- **Node 전환 메모**: 예외 throw → HTTP status. 현재 호출부는 숫자 `users.id`를 그대로 넘긴다(`profile.id`, `partnerId`, `userId`).

<a id="auth-api-15-delete-apiusersblockedidblock"></a>
### AUTH-API-15 `DELETE /api/users/{blockedId}/block` (제안) — 사용자 차단 해제
- **현재 구현**: Server Action `unblockUserStandaloneAction(blockedId: number)` in `src/services/user/blockUser.ts` (호출: `ProfileBlockedSection.tsx`, `useUserBlock.ts`, `useMemberModeration.ts`)
- **권한**: 로그인 사용자
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
| --- | --- | --- | --- | --- |
| path | `blockedId` | number | Y | 차단 해제 대상 `users.id` |

- **응답**: `204`
- **오류**:

| status | 조건 |
| --- | --- |
| 401 | 세션 없음 |
| 404 | 본인 `users` 행 없음 |

- **데이터**: 세션 클라이언트. `user_blocks` DELETE WHERE `blocker_id = me AND blocked_id = blockedId`. RLS `own blocks - delete`.
- **부수 효과**: 대상 행이 없어도 성공. 삭제 오류 미확인.
- **Node 전환 메모**: AUTH-API-14와 동일.
