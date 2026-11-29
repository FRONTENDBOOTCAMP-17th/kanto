# 관리자 API

범위: 관리자 백오피스(`/admin`)가 호출하는 서버 기능 — `src/app/api/admin/**` Route Handler와 `src/app/[locale]/(admin)/admin/**` Server Action, 그리고 감사 로그 조회(서버 컴포넌트에서 직접 호출하는 `getAuditLogs`).

## 요약

| ID | Method | Path | 이름 | 권한 | 현재 구현 |
|---|---|---|---|---|---|
| ADMIN-API-01 | GET | `/api/admin/notices` | 공지 목록 | 없음(공개) | Route Handler |
| ADMIN-API-02 | POST | `/api/admin/notices` | 공지 생성 | admin | Route Handler |
| ADMIN-API-03 | PUT | `/api/admin/notices/{id}` | 공지 수정 | admin | Route Handler |
| ADMIN-API-04 | DELETE | `/api/admin/notices/{id}` | 공지 삭제 | admin | Route Handler |
| ADMIN-API-05 | GET | `/api/admin/profanity-rules` | 금칙어 규칙 목록 | admin | Route Handler |
| ADMIN-API-06 | POST | `/api/admin/profanity-rules` | 금칙어 규칙 생성 | admin | Route Handler |
| ADMIN-API-07 | PUT | `/api/admin/profanity-rules/{id}` | 금칙어 규칙 수정 | admin | Route Handler |
| ADMIN-API-08 | DELETE | `/api/admin/profanity-rules/{id}` | 금칙어 규칙 삭제 | admin | Route Handler |
| ADMIN-API-09 | GET | `/api/admin/profanity-rules/check` | 금칙어 포함 여부 검사 | 없음(공개) | Route Handler |
| ADMIN-API-10 | GET | `/api/admin/profanity-rules/search-posts` | 금칙어 영향 게시글 검색 | 없음(공개) | Route Handler |
| ADMIN-API-11 | GET | `/api/admin/spam-config` | 스팸 설정 조회 | 없음(공개) | Route Handler |
| ADMIN-API-12 | PUT | `/api/admin/spam-config` | 스팸 설정 수정 | admin | Route Handler |
| ADMIN-API-13 | GET | `/api/admin/sanction-templates` | 제재 알림 템플릿 목록 | 없음(공개) | Route Handler |
| ADMIN-API-14 | PUT | `/api/admin/sanction-templates/{id}` | 제재 알림 템플릿 수정 | admin | Route Handler |
| ADMIN-API-15 | GET | `/api/admin/posts/{id}` (제안) | 게시글 상세 | 없음(검사 없음) | Server Action `getPostDetailAction` |
| ADMIN-API-16 | PATCH | `/api/admin/posts/{id}/status` (제안) | 게시글 활성/비활성 전환 | admin | Server Action `togglePostStatus` |
| ADMIN-API-17 | DELETE | `/api/admin/posts/{id}` (제안) | 게시글 삭제(소프트) | admin | Server Action `deletePost` |
| ADMIN-API-18 | POST | `/api/admin/posts/bulk/toggle-status` (제안) | 게시글 일괄 상태 전환 | admin | Server Action `bulkTogglePostStatus` |
| ADMIN-API-19 | POST | `/api/admin/posts/bulk/restore` (제안) | 게시글 일괄 복구 | admin | Server Action `bulkRestorePosts` |
| ADMIN-API-20 | POST | `/api/admin/posts/bulk/delete` (제안) | 게시글 일괄 삭제(소프트) | admin | Server Action `bulkDeletePosts` |
| ADMIN-API-21 | GET | `/api/admin/posts/{id}/reports` (제안) | 게시글 신고 이력 | admin | Server Action `getPostReports` |
| ADMIN-API-22 | POST | `/api/admin/posts/{id}/reports/resolve` (제안) | 게시글 대기 신고 일괄 처리완료 | 없음(검사 없음) | Server Action `resolvePostReports` |
| ADMIN-API-23 | POST | `/api/admin/reports/{id}/resolve` (제안) | 신고 처리(제재 포함) | admin | Server Action `resolveReport` |
| ADMIN-API-24 | POST | `/api/admin/reports/{id}/dismiss` (제안) | 신고 무시 | admin | Server Action `dismissReport` |
| ADMIN-API-25 | PATCH | `/api/admin/reports/{id}/resolution` (제안) | 신고 처리 결과 수정 | admin | Server Action `updateReportResolution` |
| ADMIN-API-26 | GET | `/api/admin/users/{id}` (제안) | 회원 상세 | 없음(검사 없음) | Server Action `getUserDetailAction` |
| ADMIN-API-27 | POST | `/api/admin/users/{id}/sanctions` (제안) | 회원 제재 | admin | Server Action `applySanction` |
| ADMIN-API-28 | POST | `/api/admin/users/{id}/sanctions/lift` (제안) | 회원 제재 해제 | admin | Server Action `liftSanction` |
| ADMIN-API-29 | POST | `/api/admin/users/bulk/sanctions` (제안) | 회원 일괄 제재 | admin | Server Action `bulkApplySanction` |
| ADMIN-API-30 | POST | `/api/admin/users/bulk/delete` (제안) | 회원 일괄 삭제(소프트) | admin | Server Action `bulkDeleteUsers` |
| ADMIN-API-31 | POST | `/api/admin/users/{id}/reports/resolve` (제안) | 회원 대기 신고 일괄 처리완료 | 없음(검사 없음) | Server Action `resolveUserReports` |
| ADMIN-API-32 | GET | `/api/admin/admins` (제안) | 관리자 계정 목록 | 없음(검사 없음, 페이지는 super_admin) | Server Action `getAdmins` |
| ADMIN-API-33 | GET | `/api/admin/teams` (제안) | 팀 목록(권한 포함) | 없음(검사 없음, 페이지는 super_admin) | Server Action `getTeams` |
| ADMIN-API-34 | GET | `/api/admin/admins/candidates` (제안) | 관리자 후보 회원 검색 | 없음(검사 없음) | Server Action `searchUsers` |
| ADMIN-API-35 | POST | `/api/admin/admins` (제안) | 관리자 승격 | 없음(검사 없음) | Server Action `promoteToAdmin` |
| ADMIN-API-36 | DELETE | `/api/admin/admins/{userId}` (제안) | 관리자 해제 | 없음(검사 없음) | Server Action `revokeAdmin` |
| ADMIN-API-37 | PATCH | `/api/admin/admins/{userId}/team` (제안) | 관리자 팀 배정 | 없음(검사 없음) | Server Action `assignTeam` |
| ADMIN-API-38 | PATCH | `/api/admin/admins/{userId}/role` (제안) | 관리자 역할 변경 | 없음(검사 없음) | Server Action `setAdminRole` |
| ADMIN-API-39 | POST | `/api/admin/teams` (제안) | 팀 생성 | 없음(검사 없음) | Server Action `createTeam` |
| ADMIN-API-40 | DELETE | `/api/admin/teams/{id}` (제안) | 팀 삭제 | 없음(검사 없음) | Server Action `deleteTeam` |
| ADMIN-API-41 | PUT | `/api/admin/teams/{id}/permissions` (제안) | 팀 권한 설정 | 없음(검사 없음) | Server Action `setTeamPermissions` |
| ADMIN-API-42 | GET | `/api/admin/audit-logs` (제안) | 감사 로그 조회 | super_admin | 서버 컴포넌트 → `getAuditLogs` |
| ADMIN-API-43 | GET | `/api/admin/chats/{chatId}/messages` (제안) | 채팅 메시지 열람 | admin | Server Action `fetchChatMessages` |
| ADMIN-API-44 | GET | `/api/admin/popular-jobs` | 인기 공고 후보 목록 | super_admin | Route Handler |
| ADMIN-API-45 | PATCH | `/api/admin/popular-jobs` | 인기 공고 순위 지정 | super_admin | Route Handler |

## 공통

### 권한 표기

- **admin**: `requireAdmin()` (`src/services/user/user.ts`) — 세션 사용자의 `users.role`이 `admin` 또는 `super_admin`. 즉 super_admin도 통과한다.
- **super_admin**: `requireSuperAdmin()` — `users.role === "super_admin"`.
- **팀 권한 키**(`team_permissions.permission`): `delete_post` | `handle_report` | `sanction_user` | `write_notice` | `view_stats` | `view_chat` (`operation/permissions/actions.ts`의 `AdminPermission`). 저장·편집만 되고 **어떤 서버 코드도 이 키로 접근을 검사하지 않는다**. 아래 각 엔드포인트의 권한 칸에는 실제 검사만 적는다.
- **없음(검사 없음)**: 함수 안에 권한 검사가 없다. Server Action은 `/admin` 레이아웃의 `AdminGuard`와 무관하게 POST로 직접 호출 가능하므로 실제로 무방비다.

### 인증 오류 (Route Handler)

`src/app/api/admin/_lib/requireAdmin.ts`의 `requireAdminOrApiError` / `requireSuperAdminOrApiError`는 미로그인(`UNAUTHORIZED`)과 권한 부족(`FORBIDDEN`)을 구분하지 않고 둘 다 다음으로 응답한다.

```json
{ "error": "권한이 없습니다." }
```
status `403`.

Server Action은 `requireAdmin()`이 `Error("UNAUTHORIZED")` 또는 `Error("FORBIDDEN")`를 throw하고 그대로 호출자에게 전파된다.

### DB 클라이언트

이 도메인의 모든 DB 접근은 **service-role 클라이언트**(`createAdminClient()` in `src/utils/supabase/admin.ts`, 또는 `supabaseAdmin` in `src/lib/supabaseAdmin.ts`, 키 `SUPABASE_SECRET_KEY`)로 수행되어 RLS를 우회한다. 사용자 클라이언트(`@/utils/supabase/server`의 `createClient`)는 세션 확인(`auth.getUser()`)에만 쓰인다.

### 감사 로그 기록

`insertAuditLog(actor, action, { targetType, targetId, detail })` (`src/services/admin/auditLog.ts`)가 `audit_logs`에 `actor_id, actor_role, action, target_type, target_id, detail`을 insert한다. **insert 실패는 try/catch로 삼켜** 본 요청 결과에 영향을 주지 않는다. `detail._label`은 조회 시 `target_label`로 분리된다.

### 공통 Node 전환 규칙

- 세션: Next의 쿠키 세션(`createClient()` + `cookies()`) 대신 `Authorization: Bearer <Supabase access token>`을 검증(JWKS/`auth.getUser`)하고 `users`에서 `auth_id = sub`로 `id, name, role, admin_team_id`를 로드한다. 미로그인 401 / 권한 부족 403으로 구분할 것을 권장(현재는 둘 다 403).
- `NextResponse.json(body, { status })` → 일반 JSON 응답. `new NextResponse(null, {status:204})` → 본문 없는 204.
- `revalidatePath(...)` → Node 서버가 Next 앱의 on-demand revalidation 엔드포인트(비밀 토큰 보호)를 호출하거나, 클라이언트가 React Query 무효화로 대체.
- Server Action의 throw → HTTP 상태 코드(401/403/400/500)와 `{ "error": string }` 본문으로 변환.
- service-role 키는 Node 서버 환경 변수로만 보관하고 응답·로그에 노출하지 않는다.

---

## 공지

### ADMIN-API-01 `GET /api/admin/notices` — 공지 목록

- **현재 구현**: Route Handler `src/app/api/admin/notices/route.ts` (`GET`)
- **권한**: 없음(공개). 권한 검사 호출이 없다.
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| header(cookie) | `NEXT_LOCALE` | `"ko"\|"en"\|"fil"` | N | 제목 언어 선택. 없으면 `ko` |

- **응답**: `200` — 기간 필터 없이 전체 공지, `created_at` 내림차순. `title`은 locale에 따라 `title_en`/`title_fil`(null이면 원문 `title`)로 치환되고 `title_en`, `title_fil` 필드는 제거된다.

```json
[{ "id": 1, "title": "string", "starts_at": "ISO8601", "ends_at": "ISO8601", "created_at": "ISO8601" }]
```

- **오류**:

| status | 조건 |
|---|---|
| 500 | DB 조회 실패 `{ "error": message }` |

- **데이터**: `notices` SELECT (`getNotices`, `src/services/admin/adminNotices.ts`). service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: `cookies()`로 읽는 `NEXT_LOCALE` → `?locale=` 쿼리 또는 `Accept-Language` 헤더로 대체. 공개 공지용 `/api/notices/{locale}`(별도 도메인)와 역할이 겹친다.

### ADMIN-API-02 `POST /api/admin/notices` — 공지 생성

- **현재 구현**: Route Handler `src/app/api/admin/notices/route.ts` (`POST`)
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `title` | string | Y | 한국어 제목 |
| body | `starts_at` | string(ISO8601) | Y | 노출 시작 |
| body | `ends_at` | string(ISO8601) | Y | 노출 종료 |

- **응답**: `201`

```json
{ "id": 1, "title": "string", "title_en": "string", "title_fil": "string", "starts_at": "ISO8601", "ends_at": "ISO8601", "created_at": "ISO8601" }
```

- **오류**:

| status | 조건 |
|---|---|
| 400 | `title`/`starts_at`/`ends_at` 중 하나라도 falsy — `"필수 항목이 누락되었습니다."` |
| 403 | 권한 없음 |
| 500 | DB 오류 `{ "error": message }` |

- **데이터**: `notices` INSERT (`created_by = admin.id`). service-role. `starts_at < ends_at` 검증 없음.
- **부수 효과**: 번역 — `translateNoticeTitle`(`src/lib/translate.ts`)이 MyMemory API(`https://api.mymemory.translated.net/get`, `ko|en`, `ko|tl`)로 제목을 번역해 `title_en`, `title_fil` 저장. 번역 실패 시 원문을 그대로 저장. 감사 로그 `write_notice` (target `notice`, detail `{title, starts_at, ends_at}`). `revalidatePublicNotices()` → `routing.locales` 각각에 `revalidatePath("/api/notices/{locale}")`.
- **Node 전환 메모**: `revalidatePath` → Next revalidation 엔드포인트 호출(locale별 `/api/notices/{locale}`). 번역 호출은 외부 HTTP 그대로 이식.

### ADMIN-API-03 `PUT /api/admin/notices/{id}` — 공지 수정

- **현재 구현**: Route Handler `src/app/api/admin/notices/[id]/route.ts` (`PUT`)
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 공지 ID (`Number(id)`) |
| body | `title` | string | Y | 한국어 제목 |
| body | `starts_at` | string | Y | 노출 시작 |
| body | `ends_at` | string | Y | 노출 종료 |

- **응답**: `200` — ADMIN-API-02와 같은 Notice 객체.
- **오류**:

| status | 조건 |
|---|---|
| 400 | 필수 항목 누락 |
| 403 | 권한 없음 |
| 500 | DB 오류. 존재하지 않는 id도 `.single()` 오류로 500 |

- **데이터**: `notices` UPDATE. service-role.
- **부수 효과**: 제목 재번역(ADMIN-API-02와 동일), `revalidatePublicNotices()`. **감사 로그 없음.**
- **Node 전환 메모**: 공통 규칙. 404 분리 권장.

### ADMIN-API-04 `DELETE /api/admin/notices/{id}` — 공지 삭제

- **현재 구현**: Route Handler `src/app/api/admin/notices/[id]/route.ts` (`DELETE`)
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 공지 ID |

- **응답**: `204` 본문 없음. 존재하지 않는 id도 204.
- **오류**:

| status | 조건 |
|---|---|
| 403 | 권한 없음 |
| 500 | DB 오류 |

- **데이터**: `notices` DELETE(하드 삭제). service-role.
- **부수 효과**: 감사 로그 `delete_notice` (target `notice`, id). `revalidatePublicNotices()`.
- **Node 전환 메모**: 공통 규칙.

---

## 콘텐츠 정책(금칙어·스팸·제재 템플릿)

### ADMIN-API-05 `GET /api/admin/profanity-rules` — 금칙어 규칙 목록

- **현재 구현**: Route Handler `src/app/api/admin/profanity-rules/route.ts` (`GET`)
- **권한**: admin
- **요청**: 없음
- **응답**: `200` — `created_at` 내림차순.

```json
[{ "id": 1, "scopes": ["chat", "post", "nickname"], "words": ["string"], "updated_at": "ISO8601", "created_at": "ISO8601" }]
```

- **오류**:

| status | 조건 |
|---|---|
| 403 | 권한 없음 |
| 500 | DB 오류 |

- **데이터**: `profanity_rules` SELECT (`getProfanityRules`, `src/services/admin/adminContent.ts`). service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-06 `POST /api/admin/profanity-rules` — 금칙어 규칙 생성

- **현재 구현**: Route Handler `src/app/api/admin/profanity-rules/route.ts` (`POST`)
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `scopes` | `("chat"\|"post"\|"nickname")[]` | Y | 1개 이상. 값 검증 없음 |
| body | `words` | string[] | Y | 1개 이상 |

- **응답**: `201` — ProfanityRule 객체(ADMIN-API-05 원소와 같은 모양).
- **오류**:

| status | 조건 |
|---|---|
| 400 | `scopes` 또는 `words`가 비었음 — `"범위와 금칙어를 입력해주세요."` |
| 403 | 권한 없음 |
| 500 | DB 오류 |

- **데이터**: `profanity_rules` INSERT (`created_by = admin.id`). service-role.
- **부수 효과**: 감사 로그 `add_profanity` (target `profanity`, detail `{scopes, words}`).
- **Node 전환 메모**: 공통 규칙. `scopes` 허용값 검증 추가 권장.

### ADMIN-API-07 `PUT /api/admin/profanity-rules/{id}` — 금칙어 규칙 수정

- **현재 구현**: Route Handler `src/app/api/admin/profanity-rules/[id]/route.ts` (`PUT`)
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 규칙 ID |
| body | `scopes` | string[] | Y | 1개 이상 |
| body | `words` | string[] | Y | 1개 이상 |

- **응답**: `200` — ProfanityRule 객체.
- **오류**:

| status | 조건 |
|---|---|
| 400 | 범위/금칙어 비었음 |
| 403 | 권한 없음 |
| 500 | DB 오류(없는 id 포함) |

- **데이터**: `profanity_rules` UPDATE (`updated_at = now`). service-role.
- **부수 효과**: **감사 로그 없음.**
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-08 `DELETE /api/admin/profanity-rules/{id}` — 금칙어 규칙 삭제

- **현재 구현**: Route Handler `src/app/api/admin/profanity-rules/[id]/route.ts` (`DELETE`)
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 규칙 ID |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 403 | 권한 없음 |
| 500 | DB 오류 |

- **데이터**: `profanity_rules` DELETE(하드). service-role.
- **부수 효과**: 감사 로그 `delete_profanity` (target `profanity`, id).
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-09 `GET /api/admin/profanity-rules/check` — 금칙어 포함 여부 검사

- **현재 구현**: Route Handler `src/app/api/admin/profanity-rules/check/route.ts`
- **권한**: 없음(공개). 일반 사용자 글쓰기 폼(`RentalCreateForm`, `CreateUsedGoodsForm`, `useCreateJobForm`)이 호출한다.
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| query | `text` | string | N | 검사할 텍스트. 없으면 `""` |

- **응답**: `200` — scope `post` 규칙 중 하나라도 단어가 포함(대소문자 무시 부분일치)되면 `true`.

```json
{ "blocked": false }
```

- **오류**: 없음. 규칙 조회 실패 시 `containsProfanity`가 fail-open으로 `false` 반환.
- **데이터**: `profanity_rules` SELECT 전체 후 메모리 필터. service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: 관리자 경로 밖(공개 API)으로 옮기는 것을 권장. `containsProfanity`는 글 등록 서버 로직에서도 공용으로 쓰이므로 Node 내부 모듈로 공유.

### ADMIN-API-10 `GET /api/admin/profanity-rules/search-posts` — 금칙어 영향 게시글 검색

- **현재 구현**: Route Handler `src/app/api/admin/profanity-rules/search-posts/route.ts`
- **권한**: 없음(공개). 권한 검사 호출이 없다.
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| query | `words` | string | N | 쉼표 구분 단어 목록. trim 후 빈 값 제거 |

- **응답**: `200` — 단어가 비면 `[]`. 제목 `ilike %word%` OR 매칭, `created_at` 내림차순, 최대 100건. 상태(`status`) 무관.

```json
[{ "id": 1, "title": "string", "post_type": "string", "status": "string", "created_at": "ISO8601", "matched_in": "title" }]
```

- **오류**:

| status | 조건 |
|---|---|
| 500 | DB 오류 |

- **데이터**: `posts` SELECT (`searchPostsByWords`). service-role. 단어가 PostgREST `or` 필터 문자열에 그대로 삽입된다(이스케이프 없음).
- **부수 효과**: 없음.
- **Node 전환 메모**: admin 권한 검사 추가 권장. 필터 값 이스케이프/파라미터화.

### ADMIN-API-11 `GET /api/admin/spam-config` — 스팸 설정 조회

- **현재 구현**: Route Handler `src/app/api/admin/spam-config/route.ts` (`GET`)
- **권한**: 없음(공개). 관리자 화면(`SpamConfigCard`)과 일반 사용자 폼(`RentalCreateForm`)이 모두 호출한다.
- **요청**: 없음
- **응답**: `200` — `spam_config` id=1 싱글톤.

```json
{
  "chat_window_sec": 3, "chat_max_count": 5, "chat_cooldown_sec": 10,
  "post_window_sec": 60, "post_max_count": 3, "max_urls_per_post": 3,
  "profanity_strike_max": 3, "report_strike_max": 5,
  "auto_sanction_enabled": false, "updated_at": "ISO8601"
}
```

- **오류**:

| status | 조건 |
|---|---|
| 500 | DB 오류 |

- **데이터**: `spam_config` SELECT (`getSpamConfig`). service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: 사용자 측 소비가 있으므로 공개 유지 필요. 공개용 읽기 경로 분리 권장.

### ADMIN-API-12 `PUT /api/admin/spam-config` — 스팸 설정 수정

- **현재 구현**: Route Handler `src/app/api/admin/spam-config/route.ts` (`PUT`)
- **권한**: admin
- **요청**: 9개 필드 모두 필수(`== null`이면 400). 범위·타입 검증 없음.

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `chat_window_sec` | int | Y | 채팅 도배 판정 창(초) |
| body | `chat_max_count` | int | Y | 창 내 최대 메시지 수 |
| body | `chat_cooldown_sec` | int | Y | 도배 감지 후 쿨다운(초) |
| body | `post_window_sec` | int | Y | 게시글 도배 판정 창(초) |
| body | `post_max_count` | int | Y | 창 내 최대 게시글 수 |
| body | `max_urls_per_post` | int | Y | 게시글 최대 URL 수 |
| body | `profanity_strike_max` | int | Y | 금칙어 누적 한도 |
| body | `report_strike_max` | int | Y | 신고 누적 한도 |
| body | `auto_sanction_enabled` | boolean | Y | 자동 제재 사용 |

- **응답**: `200` — ADMIN-API-11과 같은 모양.
- **오류**:

| status | 조건 |
|---|---|
| 400 | 필드 누락 — `"필수 항목이 누락되었습니다."` |
| 403 | 권한 없음 |
| 500 | DB 오류 |

- **데이터**: `spam_config` UPDATE where id=1 (`updated_by`, `updated_at`). service-role.
- **부수 효과**: 감사 로그 `update_spam` (target `spam_config`, id 1, detail = 9개 값).
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-13 `GET /api/admin/sanction-templates` — 제재 알림 템플릿 목록

- **현재 구현**: Route Handler `src/app/api/admin/sanction-templates/route.ts`
- **권한**: 없음(공개). 권한 검사 호출이 없다.
- **요청**: 없음
- **응답**: `200` — `id` 오름차순.

```json
[{ "id": 1, "trigger": "profanity|spam|report", "title": "string", "body": "string", "updated_at": "ISO8601" }]
```

- **오류**:

| status | 조건 |
|---|---|
| 500 | DB 오류 |

- **데이터**: `sanction_templates` SELECT. service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: 현재 소비처는 관리자 화면(`SanctionTemplateList`)뿐이므로 admin 권한 추가 가능.

### ADMIN-API-14 `PUT /api/admin/sanction-templates/{id}` — 제재 알림 템플릿 수정

- **현재 구현**: Route Handler `src/app/api/admin/sanction-templates/[id]/route.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 템플릿 ID |
| body | `title` | string | Y | 제목 |
| body | `body` | string | Y | 본문 |

- **응답**: `200` — SanctionTemplate 객체.
- **오류**:

| status | 조건 |
|---|---|
| 400 | 제목/내용 비었음 — `"제목과 내용을 입력해주세요."` |
| 403 | 권한 없음 |
| 500 | DB 오류(없는 id 포함) |

- **데이터**: `sanction_templates` UPDATE (`updated_by`, `updated_at`). service-role. 생성/삭제 API는 없다(트리거 3종은 마이그레이션 시드).
- **부수 효과**: **감사 로그 없음.**
- **Node 전환 메모**: 공통 규칙.

---

## 게시글 관리

### ADMIN-API-15 `GET /api/admin/posts/{id}` (제안) — 게시글 상세

- **현재 구현**: Server Action `getPostDetailAction` in `src/app/[locale]/(admin)/admin/_actions/getReportDetail.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 게시글 ID |

- **응답**: `200` — 없으면 `null`. `meetup` 타입은 제외된다.

```json
{ "id": 1, "title": "string", "post_type": "string", "status": "string", "view_count": 0, "created_at": "ISO8601", "author_name": "string|null", "handled_by_name": "string|null", "handled_at": "ISO8601|null" }
```

- **오류**: DB 오류 시 throw.
- **데이터**: `getAdminPosts()`(`src/services/admin/adminPosts.ts`)로 `posts`(+`users` 작성자/처리자 조인) **전체를 조회한 뒤** 메모리에서 id로 찾는다. service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: 단건 쿼리로 대체하고 admin 권한 추가. 없으면 404.

### ADMIN-API-16 `PATCH /api/admin/posts/{id}/status` (제안) — 게시글 활성/비활성 전환

- **현재 구현**: Server Action `togglePostStatus` in `src/app/[locale]/(admin)/admin/posts/_actions/togglePostStatus.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 게시글 ID |
| body | `status` | `"active"\|"inactive"` | Y | 목표 상태 |

- **응답**: `204`(현재 반환값 없음).
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |
| 500 | DB 오류(throw) |

- **데이터**: `posts` UPDATE `status, handled_by = 세션 사용자 id, handled_at = now`. service-role.
- **부수 효과**: 없음(감사 로그·revalidatePath 없음). UI(`PostDetailDrawer`)는 이 호출 직후 ADMIN-API-22를 이어서 호출한다.
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-17 `DELETE /api/admin/posts/{id}` (제안) — 게시글 삭제(소프트)

- **현재 구현**: Server Action `deletePost` in `src/app/[locale]/(admin)/admin/posts/_actions/deletePost.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 게시글 ID |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |
| 500 | DB 오류(throw) |

- **데이터**: `posts` UPDATE `status = "deleted", deleted_at = now`. service-role.
- **부수 효과**: 감사 로그 `delete_post` (target `post`, id). `revalidatePath("/admin/posts")`, `revalidatePath("/admin")`.
- **Node 전환 메모**: revalidatePath → Next revalidation 엔드포인트.

### ADMIN-API-18 `POST /api/admin/posts/bulk/toggle-status` (제안) — 게시글 일괄 상태 전환

- **현재 구현**: Server Action `bulkTogglePostStatus` in `src/app/[locale]/(admin)/admin/posts/_actions/bulkPostActions.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `ids` | number[] | Y | 빈 배열이면 아무것도 하지 않음 |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |

  UPDATE 오류는 확인하지 않는다(무시).
- **데이터**: `posts` SELECT `id,status` → `active`인 것은 `inactive`로, `inactive`인 것은 `active`로 각각 UPDATE(`handled_by`, `handled_at`). 그 외 상태(`deleted` 등)는 건드리지 않음. `handled_by`는 `auth.getUser()` → `users.auth_id` 재조회로 구한다. service-role.
- **부수 효과**: `revalidatePath("/admin/posts")`, `revalidatePath("/admin")`. 감사 로그 없음.
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-19 `POST /api/admin/posts/bulk/restore` (제안) — 게시글 일괄 복구

- **현재 구현**: Server Action `bulkRestorePosts` in `bulkPostActions.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `ids` | number[] | Y | 빈 배열이면 no-op |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |
| 500 | DB 오류(throw) |

- **데이터**: `posts` UPDATE `status = "active", deleted_at = null` (이전 상태 무관). service-role.
- **부수 효과**: `revalidatePath("/admin/posts")`, `revalidatePath("/admin")`. 감사 로그 없음.
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-20 `POST /api/admin/posts/bulk/delete` (제안) — 게시글 일괄 삭제(소프트)

- **현재 구현**: Server Action `bulkDeletePosts` in `bulkPostActions.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `ids` | number[] | Y | 빈 배열이면 no-op |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |
| 500 | DB 오류(throw) |

- **데이터**: `posts` UPDATE `status = "deleted", deleted_at = now`. service-role.
- **부수 효과**: `revalidatePath("/admin/posts")`, `revalidatePath("/admin")`. 감사 로그 없음(단건 삭제 ADMIN-API-17은 기록함).
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-21 `GET /api/admin/posts/{id}/reports` (제안) — 게시글 신고 이력

- **현재 구현**: Server Action `getPostReports` in `src/app/[locale]/(admin)/admin/posts/_actions/getPostReports.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 게시글 ID |

- **응답**: `200` — `created_at` 내림차순.

```json
[{ "id": 1, "reason": "string|null", "status": "pending|resolved|dismissed", "sanction_type": "7d|30d|perm|null", "post_deactivated": false, "resolved_at": "ISO8601|null", "admin_name": "string|null" }]
```

- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |

  DB 오류는 확인하지 않고 빈 배열로 처리된다.
- **데이터**: `common_reports` SELECT (`target_type='post'`, `target_id`) → `users`(처리 관리자 이름), `user_sanctions`(`report_id in (...)`, `created_at` 오름차순 — 같은 신고에 여러 행이면 마지막 행의 `sanction_type`). service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: 공통 규칙. 코드는 `common_reports.reason`을 select하지만 `src/type/supabase.ts`·스키마 문서에는 `reason` 컬럼이 없고 `category`만 있다. 컬럼이 없으면 PostgREST 오류 → 오류 무시로 항상 `[]`가 된다. [NEEDS CLARIFICATION: `reason` 컬럼 실존 여부 / `category`를 의도한 것인지]

### ADMIN-API-22 `POST /api/admin/posts/{id}/reports/resolve` (제안) — 게시글 대기 신고 일괄 처리완료

- **현재 구현**: Server Action `resolvePostReports` in `src/app/[locale]/(admin)/admin/posts/_actions/resolvePostReports.ts`
- **권한**: 없음(검사 없음). 호출 화면은 admin 전용이나 함수 자체는 무방비.
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 게시글 ID |

- **응답**: `204`
- **오류**: 없음(DB 오류 무시). 비로그인이면 `handled_by = null`로 그대로 갱신된다.
- **데이터**: `common_reports` UPDATE `status='resolved', resolved_at=now, handled_by` where `target_type='post' AND target_id=id AND status='pending'`. service-role.
- **부수 효과**: `revalidatePath("/admin/posts")`, `revalidatePath("/admin")`. 감사 로그 없음.
- **Node 전환 메모**: admin 권한 검사 필수로 추가.

---

## 신고·제재

공통 상수: 신고 테이블 `common_reports`(`REPORTS_TABLE`), 상태 `pending|resolved|dismissed`. 제재 `Sanction = "none"|"7d"|"30d"|"perm"`. 만료 시각: `7d`/`30d` = 현재 + 7/30일, `perm` = `9999-12-31T23:59:59Z`, `none` = null. 제재 대상 사용자: `targetType === "user"`면 `targetId`, `post`면 요청의 `authorId`.

### ADMIN-API-23 `POST /api/admin/reports/{id}/resolve` (제안) — 신고 처리(제재 포함)

- **현재 구현**: Server Action `resolveReport` in `src/app/[locale]/(admin)/admin/reports/_lib/actions.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 신고 ID |
| body | `targetType` | `"post"\|"user"` | Y | 신고 대상 유형 |
| body | `targetId` | number | Y | 대상 ID |
| body | `authorId` | number | N | 게시글 작성자 ID(post 신고 제재 시 필요). 클라이언트가 전달 |
| body | `deactivatePost` | boolean | Y | 게시글 비활성화 여부 |
| body | `sanction` | `"none"\|"7d"\|"30d"\|"perm"` | Y | 제재 |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |

  각 DB 쓰기의 오류는 확인하지 않는다.
- **데이터**(순차, 트랜잭션 없음, service-role):
  1. `common_reports` UPDATE `status='resolved', resolved_at, post_deactivated, handled_by`
  2. `deactivatePost && targetType==='post'` → `posts` UPDATE `status='inactive'`
  3. `sanction !== 'none'` 이고 대상 사용자 존재 → `users.suspended_until = expiresAt`(기존 값 덮어씀), `user_sanctions` INSERT(`user_id, admin_id, sanction_type, expires_at, report_id`), `common_notifications` INSERT
- **부수 효과**: 알림 `common_notifications` `{receiver_id, title:"계정이 정지되었습니다", body: "신고 처리로 인해 7일간/30일간 서비스 이용이 제한됩니다." 또는 "...계정이 영구 정지되었습니다.", type:"suspension"}`. 감사 로그 `resolve_report` (target `report`, detail `{sanction, deactivatePost}`). `revalidatePath("/admin/reports")`.
- **Node 전환 메모**: 대상 사용자(`authorId`)를 클라이언트 값 대신 서버에서 `posts.user_id`로 조회 권장. 여러 쓰기를 DB 함수/트랜잭션으로 묶는 것 권장.

### ADMIN-API-24 `POST /api/admin/reports/{id}/dismiss` (제안) — 신고 무시

- **현재 구현**: Server Action `dismissReport` in `reports/_lib/actions.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 신고 ID |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |

- **데이터**: `common_reports` UPDATE `status='dismissed', resolved_at=now, post_deactivated=false, handled_by`. service-role.
- **부수 효과**: 감사 로그 `dismiss_report` (target `report`). `revalidatePath("/admin/reports")`.
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-25 `PATCH /api/admin/reports/{id}/resolution` (제안) — 신고 처리 결과 수정

- **현재 구현**: Server Action `updateReportResolution` in `reports/_lib/actions.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 신고 ID |
| body | `targetType` | `"post"\|"user"` | Y | |
| body | `targetId` | number | Y | |
| body | `authorId` | number | N | 게시글 작성자 |
| body | `prevDeactivated` | boolean | Y | 이전 비활성화 여부(클라이언트 전달) |
| body | `deactivatePost` | boolean | Y | 새 비활성화 여부 |
| body | `prevSanction` | Sanction \| null | Y | 이전 제재(클라이언트 전달) |
| body | `sanction` | Sanction | Y | 새 제재 |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |

- **데이터**(service-role, 트랜잭션 없음):
  1. `common_reports` UPDATE `post_deactivated, resolved_at=now, handled_by`(status는 변경하지 않음)
  2. post 대상: 비활성화 off→on이면 `posts.status='inactive'`, on→off이면 `'active'`
  3. `sanction !== prevSanction` 이면: `user_sanctions` DELETE where `report_id = id` → `users.suspended_until = expiresAt`(`none`이면 null) → `sanction !== 'none'`이면 `user_sanctions` INSERT + `common_notifications` INSERT(ADMIN-API-23과 같은 문구)
- **부수 효과**: 알림(제재가 새로 걸릴 때만). `revalidatePath("/admin/reports")`. **감사 로그 없음.**
- **Node 전환 메모**: 이전 상태를 클라이언트 값이 아닌 DB(`common_reports.post_deactivated`, `user_sanctions` by `report_id`)에서 읽도록 권장.

---

## 회원 관리

### ADMIN-API-26 `GET /api/admin/users/{id}` (제안) — 회원 상세

- **현재 구현**: Server Action `getUserDetailAction` in `src/app/[locale]/(admin)/admin/_actions/getReportDetail.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 회원 ID |

- **응답**: `200` — 없거나 `deleted_at`이 있으면 `null`.

```json
{
  "id": 1, "name": "string", "email": "string|null", "post_count": 0, "created_at": "ISO8601",
  "suspended_until": "ISO8601|null", "report_count": 0, "pending_report_count": 0,
  "pending_reports": [{ "reason": "string", "description": "string|null", "created_at": "ISO8601" }],
  "sanctions": [{ "id": 1, "label": "7일 정지", "sanction_type": "7d", "expires_at": "ISO8601|null", "created_at": "ISO8601", "admin_name": "string|null" }]
}
```

- **오류**: DB 오류(`users` 조회) 시 throw.
- **데이터**: `getAdminUsers()`(`src/services/admin/adminUsers.ts`)가 `users`(`deleted_at is null`) 전체, `common_reports`(`target_type='user'`) 전체, `user_sanctions` 전체, 관리자 이름을 조회한 뒤 메모리에서 id로 찾는다. service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: 단건 쿼리로 대체하고 admin 권한 추가. 응답에 이메일이 포함되므로 권한 검사 필수.

### ADMIN-API-27 `POST /api/admin/users/{id}/sanctions` (제안) — 회원 제재

- **현재 구현**: Server Action `applySanction` in `src/app/[locale]/(admin)/admin/users/_actions/applySanction.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 회원 ID |
| body | `sanctionType` | `"7d"\|"30d"\|"perm"` | Y | 제재 유형 |

- **응답**: `201`

```json
{ "id": 1, "label": "7일 정지|30일 정지|영구 정지", "sanction_type": "7d", "expires_at": "ISO8601", "created_at": "ISO8601", "admin_name": "string" }
```
  INSERT 결과가 없으면 `id = Date.now()`, `created_at = 현재 시각`으로 채워 반환한다.
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |

  DB 오류는 확인하지 않는다.
- **데이터**: `users.suspended_until = expiresAt` UPDATE → `user_sanctions` INSERT(`report_id` 없음) → `common_notifications` INSERT. service-role.
- **부수 효과**: 알림 `{title:"계정이 정지되었습니다", body:"관리자 조치로 인해 7일간/30일간 서비스 이용이 제한됩니다." | "관리자 조치로 인해 계정이 영구 정지되었습니다.", type:"suspension"}`. 감사 로그 `sanction_user` (target `user`, detail `{sanction_type}`). revalidatePath 없음.
- **Node 전환 메모**: DB 실패 시 가짜 id 반환 대신 500. 트랜잭션 권장.

### ADMIN-API-28 `POST /api/admin/users/{id}/sanctions/lift` (제안) — 회원 제재 해제

- **현재 구현**: Server Action `liftSanction` in `src/app/[locale]/(admin)/admin/users/_actions/liftSanction.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 회원 ID |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |

- **데이터**: `users.suspended_until = null` → `user_sanctions` INSERT `sanction_type='lifted', expires_at=null` → `common_notifications` INSERT. service-role. 현재 정지 중인지 확인하지 않음.
- **부수 효과**: 알림 `{title:"계정 정지가 해제되었습니다", body:"관리자 조치로 인해 계정 정지가 해제되었습니다. 서비스를 정상적으로 이용하실 수 있습니다.", type:"suspension"}`. 감사 로그 `revoke_sanction` (target `user`). revalidatePath 없음.
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-29 `POST /api/admin/users/bulk/sanctions` (제안) — 회원 일괄 제재

- **현재 구현**: Server Action `bulkApplySanction` in `src/app/[locale]/(admin)/admin/users/_actions/bulkUserActions.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `ids` | number[] | Y | 빈 배열이면 no-op |
| body | `type` | `"7d"\|"30d"\|"perm"` | Y | 제재 유형 |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |

- **데이터**: `users.suspended_until` 일괄 UPDATE → `user_sanctions` 일괄 INSERT → `common_notifications` 일괄 INSERT → `common_reports` UPDATE `status='resolved', resolved_at, handled_by` where `target_type='user' AND target_id in ids AND status='pending'`. `admin_id/handled_by`는 세션 재조회. service-role.
- **부수 효과**: 알림(ADMIN-API-27과 같은 문구). `revalidatePath("/admin/users")`, `revalidatePath("/admin")`. **감사 로그 없음.**
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-30 `POST /api/admin/users/bulk/delete` (제안) — 회원 일괄 삭제(소프트)

- **현재 구현**: Server Action `bulkDeleteUsers` in `bulkUserActions.ts`
- **권한**: admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `ids` | number[] | Y | 빈 배열이면 no-op |

- **응답**: `204`
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |
| 500 | DB 오류(throw) |

- **데이터**: `users` UPDATE `deleted_at = now`만 수행. Supabase Auth 계정·게시글은 건드리지 않음. service-role.
- **부수 효과**: `revalidatePath("/admin/users")`, `revalidatePath("/admin")`. **감사 로그 없음.**
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-31 `POST /api/admin/users/{id}/reports/resolve` (제안) — 회원 대기 신고 일괄 처리완료

- **현재 구현**: Server Action `resolveUserReports` in `src/app/[locale]/(admin)/admin/users/_actions/resolveUserReports.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 회원 ID |

- **응답**: `204`
- **오류**: 없음(DB 오류 무시).
- **데이터**: `common_reports` UPDATE `status='resolved', resolved_at, handled_by` where `target_type='user' AND target_id=id AND status='pending'`. service-role.
- **부수 효과**: `revalidatePath("/admin/users")`, `revalidatePath("/admin")`. 감사 로그 없음.
- **Node 전환 메모**: admin 권한 검사 필수로 추가.

---

## 권한·감사 로그

권한 관리 화면(`operation/permissions/page.tsx`)은 `requireSuperAdminOrRedirect()`로 보호되지만, `operation/permissions/actions.ts`의 모든 export 함수는 **자체 권한 검사가 없다**. 또한 DB 오류를 확인하지 않는다. 설계 문서(`docs/설계/20260625-운영관리-페이지-설계.md` §5)상 권한 관리는 슈퍼어드민 전용이다.

### ADMIN-API-32 `GET /api/admin/admins` (제안) — 관리자 계정 목록

- **현재 구현**: Server Action `getAdmins` in `src/app/[locale]/(admin)/admin/operation/permissions/actions.ts` (페이지 서버 컴포넌트에서도 직접 호출)
- **권한**: 없음(검사 없음). 페이지는 super_admin.
- **요청**: 없음
- **응답**: `200` — `role in ('admin','super_admin')`, `created_at` 오름차순.

```json
[{ "id": 1, "name": "string", "email": "string", "role": "admin|super_admin", "teamId": 1, "createdAt": "YYYY-MM-DD" }]
```

- **오류**: 없음(오류 시 빈 배열).
- **데이터**: `users` SELECT. service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: super_admin 검사 추가.

### ADMIN-API-33 `GET /api/admin/teams` (제안) — 팀 목록(권한 포함)

- **현재 구현**: Server Action `getTeams` in `permissions/actions.ts`
- **권한**: 없음(검사 없음). 페이지는 super_admin.
- **요청**: 없음
- **응답**: `200`

```json
[{ "id": 1, "name": "string", "createdAt": "YYYY-MM-DD", "permissions": ["delete_post", "view_chat"] }]
```

- **오류**: 없음(오류 시 빈 배열).
- **데이터**: `admin_teams` SELECT + `team_permissions(permission)` 임베드. service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: super_admin 검사 추가.

### ADMIN-API-34 `GET /api/admin/admins/candidates` (제안) — 관리자 후보 회원 검색

- **현재 구현**: Server Action `searchUsers` in `permissions/actions.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| query | `q` | string | Y | 이름/이메일 부분일치. 공백뿐이면 `[]` |

- **응답**: `200` — 최대 20건. role 필터 없음(이미 관리자인 사용자·탈퇴 사용자 포함).

```json
[{ "id": 1, "name": "string", "email": "string", "joinedAt": "YYYY-MM-DD" }]
```

- **오류**: 없음.
- **데이터**: `users` SELECT `or(name.ilike.%q%, email.ilike.%q%)` — 입력이 필터 문자열에 그대로 삽입된다. service-role.
- **부수 효과**: 없음.
- **Node 전환 메모**: super_admin 검사 추가, 필터 값 이스케이프. 이메일이 응답에 포함됨.

### ADMIN-API-35 `POST /api/admin/admins` (제안) — 관리자 승격

- **현재 구현**: Server Action `promoteToAdmin` in `permissions/actions.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `userId` | number | Y | 대상 회원 |
| body | `teamId` | number \| null | Y | 배정할 팀 |

- **응답**: `204`
- **오류**: 없음(DB 오류 무시).
- **데이터**: `users` UPDATE `role='admin', admin_team_id=teamId`. service-role.
- **부수 효과**: 세션 사용자가 있으면 감사 로그 `promote_admin` (target `user`). `revalidatePath("/admin/operation/permissions")`.
- **Node 전환 메모**: super_admin 검사 필수. 대상이 이미 super_admin이면 강등되는 점 주의.

### ADMIN-API-36 `DELETE /api/admin/admins/{userId}` (제안) — 관리자 해제

- **현재 구현**: Server Action `revokeAdmin` in `permissions/actions.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `userId` | number | Y | 대상 관리자 |

- **응답**: `204`
- **오류**: 없음.
- **데이터**: `users` UPDATE `role='user', admin_team_id=null`. service-role. 자기 자신·마지막 super_admin 해제 방지 없음.
- **부수 효과**: 감사 로그 `revoke_admin` (target `user`). `revalidatePath("/admin/operation/permissions")`.
- **Node 전환 메모**: super_admin 검사 필수.

### ADMIN-API-37 `PATCH /api/admin/admins/{userId}/team` (제안) — 관리자 팀 배정

- **현재 구현**: Server Action `assignTeam` in `permissions/actions.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `userId` | number | Y | 관리자 ID |
| body | `teamId` | number \| null | Y | 팀(null = 미배정) |

- **응답**: `204`
- **오류**: 없음.
- **데이터**: `users` UPDATE `admin_team_id`. 대상이 관리자인지 확인하지 않음. service-role.
- **부수 효과**: `revalidatePath("/admin/operation/permissions")`. 감사 로그 없음.
- **Node 전환 메모**: super_admin 검사 필수.

### ADMIN-API-38 `PATCH /api/admin/admins/{userId}/role` (제안) — 관리자 역할 변경

- **현재 구현**: Server Action `setAdminRole` in `permissions/actions.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `userId` | number | Y | 대상 |
| body | `role` | `"admin"\|"super_admin"` | Y | 새 역할 |

- **응답**: `204`
- **오류**: 없음.
- **데이터**: `users` UPDATE `role`. service-role.
- **부수 효과**: `revalidatePath("/admin/operation/permissions")`. **감사 로그 없음.**
- **Node 전환 메모**: super_admin 검사 필수. 권한 상승 경로이므로 감사 로그 추가 권장.

### ADMIN-API-39 `POST /api/admin/teams` (제안) — 팀 생성

- **현재 구현**: Server Action `createTeam` in `permissions/actions.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `name` | string | Y | 팀 이름(검증 없음) |

- **응답**: `201` — 실패 시 현재는 `null`.

```json
{ "id": 1, "name": "string", "createdAt": "YYYY-MM-DD", "permissions": [] }
```

- **오류**: 현재는 없음(`null` 반환).
- **데이터**: `admin_teams` INSERT. service-role.
- **부수 효과**: `revalidatePath("/admin/operation/permissions")`. 감사 로그 없음.
- **Node 전환 메모**: super_admin 검사 필수. 실패 시 500.

### ADMIN-API-40 `DELETE /api/admin/teams/{id}` (제안) — 팀 삭제

- **현재 구현**: Server Action `deleteTeam` in `permissions/actions.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 팀 ID |

- **응답**: `204`
- **오류**: 없음.
- **데이터**: `admin_teams` DELETE. FK에 의해 `team_permissions` CASCADE 삭제, `users.admin_team_id` SET NULL. service-role.
- **부수 효과**: `revalidatePath("/admin/operation/permissions")`. 감사 로그 없음.
- **Node 전환 메모**: super_admin 검사 필수.

### ADMIN-API-41 `PUT /api/admin/teams/{id}/permissions` (제안) — 팀 권한 설정

- **현재 구현**: Server Action `setTeamPermissions` in `permissions/actions.ts`
- **권한**: 없음(검사 없음).
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `id` | number | Y | 팀 ID |
| body | `permissions` | `AdminPermission[]` | Y | `delete_post`/`handle_report`/`sanction_user`/`write_notice`/`view_stats`/`view_chat`. 서버 측 값 검증 없음 |

- **응답**: `204`
- **오류**: 없음.
- **데이터**: `team_permissions` DELETE where `team_id` → 비어있지 않으면 INSERT(전체 교체, 트랜잭션 없음). service-role.
- **부수 효과**: `revalidatePath("/admin/operation/permissions")`. 감사 로그 없음.
- **Node 전환 메모**: super_admin 검사 필수, 허용 키 검증.

### ADMIN-API-42 `GET /api/admin/audit-logs` (제안) — 감사 로그 조회

- **현재 구현**: 서버 컴포넌트 `src/app/[locale]/(admin)/admin/operation/audit-logs/page.tsx`가 `getAuditLogs()`(`src/services/admin/auditLog.ts`)를 직접 호출
- **권한**: super_admin (`requireSuperAdminOrRedirect`, 실패 시 `/admin`으로 redirect)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| query | `limit` | number | N | 기본 500(현재 호출은 기본값만 사용) |

- **응답**: `200` — `created_at` 내림차순.

```json
[{
  "id": 1, "actor_id": 1, "actor_nickname": "string", "actor_role": "admin|super_admin",
  "action": "string", "target_type": "user|post|report|notice|maintenance|spam_config|profanity|null",
  "target_id": 1, "target_label": "string|null", "detail": {}, "created_at": "ISO8601"
}]
```
  `actor_nickname`은 `users.name`, 없으면 `"관리자 #{actor_id}"`. `target_label`은 `detail._label`에서 분리.
- **오류**:

| status | 조건 |
|---|---|
| 401/403 | super_admin 아님 |
| 500 | DB 오류(throw) |

- **데이터**: `audit_logs` SELECT, `users` SELECT(행위자 이름). service-role. `audit_logs`에는 RLS 정책이 없어 service-role만 접근 가능.
- **부수 효과**: 없음.
- **Node 전환 메모**: `redirect()` → 403 응답. 페이지네이션 추가 권장.

---

## 채팅 열람

### ADMIN-API-43 `GET /api/admin/chats/{chatId}/messages` (제안) — 채팅 메시지 열람

- **현재 구현**: Server Action `fetchChatMessages` in `src/app/[locale]/(admin)/admin/chats/_actions/fetchChatMessages.ts`
- **권한**: admin (팀 권한 `view_chat`은 검사하지 않음)
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| path | `chatId` | number | Y | 1:1 채팅방 ID(`chats.id`) |
| query | `before` | string(ISO8601) | N | 이 시각보다 이전 메시지(커서) |

- **응답**: `200` — 최신순 20건을 가져와 오래된 순으로 뒤집어 반환.

```json
[{ "id": 1, "content": "string", "created_at": "ISO8601", "sender": { "id": 1, "name": "string" } }]
```

- **오류**:

| status | 조건 |
|---|---|
| 401/403 | `requireAdmin` 실패 |
| 500 | DB 오류(throw) |

- **데이터**: `messages` SELECT + `users`(sender) 조인 (`getAdminChatMessages`, `src/services/admin/adminChats.ts`). service-role.
- **부수 효과**: 없음(열람 감사 로그 없음).
- **Node 전환 메모**: 공통 규칙.

---

## 인기 공고

### ADMIN-API-44 `GET /api/admin/popular-jobs` — 인기 공고 후보 목록

- **현재 구현**: Route Handler `src/app/api/admin/popular-jobs/route.ts` (`GET`)
- **권한**: super_admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| query | `search` | string | N | 제목 `ilike %search%` |

- **응답**: `200` — `post_type='jobs' AND status='active'`, `created_at` 내림차순, 개수 제한 없음.

```json
[{ "id": 1, "title": "string", "created_at": "ISO8601", "jobs": [{ "id": 1, "company_name": "string", "popular_count": 1 }] }]
```
  `src/type/supabase.ts`에서 `jobs_post_id_fkey`가 `isOneToOne: false`이므로 `jobs`는 배열로 임베드된다.
- **오류**:

| status | 조건 |
|---|---|
| 403 | super_admin 아님 |
| 500 | DB 오류 |

- **데이터**: `posts` SELECT + `jobs!inner` 조인. service-role(`supabaseAdmin`).
- **부수 효과**: 없음.
- **Node 전환 메모**: 공통 규칙.

### ADMIN-API-45 `PATCH /api/admin/popular-jobs` — 인기 공고 순위 지정

- **현재 구현**: Route Handler `src/app/api/admin/popular-jobs/route.ts` (`PATCH`)
- **권한**: super_admin
- **요청**:

| 위치 | 필드 | 타입 | 필수 | 설명 |
|---|---|---|---|---|
| body | `job_id` | number | Y | `jobs.id`(게시글 id 아님) |
| body | `popular_count` | number \| null | Y | 1~5 또는 null(해제) |
| body | `post_title` | string | N | 감사 로그 라벨용 |

- **응답**: `200`

```json
{ "ok": true }
```

- **오류**:

| status | 조건 |
|---|---|
| 400 | `job_id`가 number가 아님 — `"job_id가 필요합니다."` |
| 400 | `popular_count`가 null이 아니고 1 미만 또는 5 초과 — `"popular_count는 1~5 사이여야 합니다."` |
| 403 | super_admin 아님 |
| 500 | DB 오류 |

- **데이터**: `jobs` UPDATE `popular_count` where `id = job_id`. 같은 순위 중복 허용 여부 검사 없음. service-role.
- **부수 효과**: 감사 로그 `update_job_popular_count` (target_type `post`이지만 target_id는 `job_id`, detail `{popular_count, _label: post_title ?? "job #{job_id}"}`). revalidatePath 없음.
- **Node 전환 메모**: 공통 규칙.
