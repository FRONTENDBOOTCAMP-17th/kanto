# 인증·사용자 기능 명세

## 개요

이메일/비밀번호 로그인(IP 기반 실패 제한), 소셜 OAuth 콜백, 가입 전 이메일 중복 확인, 이메일 인증번호 기반 비밀번호 재설정과 본인인증, 회원 탈퇴(30일 유예 소프트 삭제)와 철회, 가입 약관 조회, 내 거래 목록, 사용자 차단을 제공한다.
인증 주체는 Supabase Auth이며, 앱 사용자 행은 `public.users`(`auth_id = auth.users.id`)로 연결된다. 본인인증 결과(`user_metadata.identity_verified`)는 게시글 작성 페이지 진입 조건이다.

## 사용자 시나리오

1. **이메일 로그인**
   - 주어진 상황: 가입된 사용자가 로그인 화면에 있다.
   - 사용자가 할 때: 이메일·비밀번호를 제출한다.
   - 그러면 결과: 세션 JSON을 받고 클라이언트가 `setSession` 후 `/`로 이동한다.
   - 수용 기준: 실패 시 `code`와 누적 `failedAttempts`를 반환한다. 같은 IP에서 15분 내 5회 실패하면 이후 요청은 Supabase 호출 없이 429 `too_many_requests`. 성공하면 해당 IP 실패 기록이 초기화된다.
2. **소셜 로그인**
   - 주어진 상황: 사용자가 kakao/google/facebook 로그인을 선택해 제공자 인증을 마쳤다.
   - 사용자가 할 때: 제공자가 `/auth/callback?code=…&next=…`로 되돌린다.
   - 그러면 결과: 세션 쿠키가 설정되고 `next`(안전한 상대 경로만, 기본 `/`)로 리다이렉트된다.
   - 수용 기준: `code` 없음/교환 실패 시 `/login`으로 리다이렉트. `next`가 `/`로 시작하지 않거나 `//`로 시작하면 `/`로 보낸다.
3. **가입 전 이메일 중복 확인**
   - 주어진 상황: 회원가입 화면.
   - 사용자가 할 때: 이메일을 입력해 중복 확인한다.
   - 그러면 결과: `{ exists }`를 받는다.
   - 수용 기준: 대소문자·앞뒤 공백 무시. 빈 값은 400.
4. **비밀번호 재설정**
   - 주어진 상황: 비밀번호를 잊은 사용자.
   - 사용자가 할 때: 이름+이메일 제출 → 메일로 받은 6자리 코드 확인 → 새 비밀번호 제출.
   - 그러면 결과: 비밀번호가 변경된다.
   - 수용 기준: 이름 불일치 404 `name_not_found`, 이메일 불일치 404 `email_not_found`. 코드 유효 3분. 새 비밀번호는 영문+숫자 포함 8자 이상. 변경 성공 시 코드 삭제. 메일 문구는 ko/en/fil.
5. **회원 탈퇴와 철회**
   - 주어진 상황: 로그인 사용자.
   - 사용자가 할 때: 탈퇴를 요청한다 / 유예 중 탈퇴를 철회한다.
   - 그러면 결과: 탈퇴 시 `users.deleted_at` 기록 + 중고/구인/렌탈 게시글 `inactive`. 철회 시 `deleted_at = null` + 해당 유형의 `inactive` 게시글 `active`.
   - 수용 기준: 비로그인 401, `users` 행 없음 404.
6. **본인인증**
   - 주어진 상황: 로그인 사용자가 게시글 작성 전 본인인증을 한다.
   - 사용자가 할 때: 이름+가입 이메일로 코드 요청 → 코드 입력.
   - 그러면 결과: `user_metadata.identity_verified = true`가 되어 작성 페이지 진입이 허용된다.
   - 수용 기준: 입력 이메일이 로그인 계정 이메일과 다르면 400. 코드 유효 3분, 확인 성공 시 코드 삭제. 메일 발송 실패 시 502.
7. **약관 조회**
   - 주어진 상황: 회원가입 약관 동의 화면.
   - 사용자가 할 때: 약관 유형과 locale로 본문을 요청한다.
   - 그러면 결과: Notion 페이지의 제목과 Markdown 본문(또는 `age` 고정 문구)을 받는다.
   - 수용 기준: 알 수 없는 유형 400, Notion 실패 502, 캐시 헤더 포함.
8. **KTS 점수 새로고침**
   - 주어진 상황: 프로필 점수 영역 또는 메인 인기 영역.
   - 사용자가 할 때: 새로고침 버튼을 누른다.
   - 그러면 결과: 전체 KTS → KPPS 재계산이 실행된다.
9. **내 거래 목록**
   - 주어진 상황: 로그인 사용자가 프로필 거래 탭을 연다.
   - 그러면 결과: 본인이 구매자 또는 판매자인 거래가 최신순으로 반환된다.
   - 수용 기준: 비로그인 시 현재는 빈 배열.
10. **사용자 차단/해제**
    - 주어진 상황: 공개 프로필, 1:1 채팅, 단체채팅에서 상대를 본다.
    - 사용자가 할 때: 차단 또는 차단 해제한다.
    - 그러면 결과: `user_blocks` 행이 생성/삭제된다.
    - 수용 기준: 자기 자신 차단 불가. 중복 차단은 멱등. 없는 차단 해제도 성공.

## 기능 요구사항

- **FR-AUTH-01** 시스템은 이메일·비밀번호로 Supabase 세션을 발급하고 세션 객체를 JSON으로 반환해야 한다. ([AUTH-API-01](../api/auth.md#auth-api-01-post-apilogin))
- **FR-AUTH-02** 시스템은 IP별 로그인 실패를 `rate_limit_events(scope='login_fail')`에 기록하고, 15분 슬라이딩 윈도우 내 5회 이상이면 429를 반환해야 하며, 성공 시 해당 IP 기록을 삭제해야 한다. ([AUTH-API-01](../api/auth.md#auth-api-01-post-apilogin))
- **FR-AUTH-03** 시스템은 OAuth 인증 코드를 세션으로 교환해 세션 쿠키를 설정하고, 안전한 상대 경로(`next`)로만 리다이렉트해야 한다. ([AUTH-API-06](../api/auth.md#auth-api-06-get-authcallback))
- **FR-AUTH-04** 시스템은 정규화(trim·소문자)된 이메일이 `users.email`에 존재하는지 반환해야 한다. ([AUTH-API-02](../api/auth.md#auth-api-02-post-apiauthcheck-email))
- **FR-AUTH-05** 시스템은 이름과 이메일이 일치하는 사용자에게 6자리 인증번호(TTL 180초)를 저장하고 locale별 메일로 발송해야 하며, 발송은 응답 후 비동기로 처리하고 실패 시 코드를 삭제해야 한다. ([AUTH-API-03](../api/auth.md#auth-api-03-post-apiauthreset-password))
- **FR-AUTH-06** 시스템은 비밀번호 재설정 인증번호의 유효성을 만료/불일치로 구분해 확인해야 한다. ([AUTH-API-04](../api/auth.md#auth-api-04-patch-apiauthreset-password))
- **FR-AUTH-07** 시스템은 유효한 인증번호와 정책(영문+숫자 8자 이상)을 만족하는 새 비밀번호로 Auth Admin API를 통해 비밀번호를 변경하고 인증번호를 삭제해야 한다. ([AUTH-API-05](../api/auth.md#auth-api-05-put-apiauthreset-password))
- **FR-AUTH-08** 시스템은 탈퇴 요청 시 본인의 `used_goods`/`jobs`/`rental` 게시글을 `inactive`로 바꾸고 `users.deleted_at`을 현재 시각으로 기록해야 한다. ([AUTH-API-07](../api/auth.md#auth-api-07-delete-apiuser))
- **FR-AUTH-09** 시스템은 탈퇴 철회 시 `deleted_at`을 해제하고 해당 유형의 `inactive` 게시글을 `active`로 복구해야 한다. ([AUTH-API-08](../api/auth.md#auth-api-08-patch-apiuser))
- **FR-AUTH-10** 시스템은 로그인 사용자의 가입 이메일로만 본인인증 인증번호를 발송해야 한다. ([AUTH-API-09](../api/auth.md#auth-api-09-post-apiprofileverification))
- **FR-AUTH-11** 시스템은 본인인증 코드가 일치하면 코드를 삭제하고 `user_metadata.identity_verified = true`로 설정해야 한다. ([AUTH-API-10](../api/auth.md#auth-api-10-patch-apiprofileverification))
- **FR-AUTH-12** 시스템은 유형·locale별 약관을 Notion에서 Markdown으로 변환해 캐시 헤더와 함께 반환하고, `age` 유형은 고정 문구를 반환해야 한다. ([AUTH-API-11](../api/auth.md#auth-api-11-get-apiterms))
- **FR-AUTH-13** 시스템은 요청 시 `recalculate_kts()` 후 `recalculate_kpps()`를 순서대로 실행해야 한다. ([AUTH-API-12](../api/auth.md#auth-api-12-post-apiscoresrecalculate))
- **FR-AUTH-14** 시스템은 로그인 사용자가 구매자 또는 판매자인 거래를 `created_at` 내림차순으로 반환해야 한다. ([AUTH-API-13](../api/auth.md#auth-api-13-get-apimetransactions))
- **FR-AUTH-15** 시스템은 자기 자신이 아닌 사용자에 대한 차단을 멱등하게 생성해야 한다. ([AUTH-API-14](../api/auth.md#auth-api-14-post-apiusersblockedidblock))
- **FR-AUTH-16** 시스템은 본인이 생성한 차단만 삭제해야 한다. ([AUTH-API-15](../api/auth.md#auth-api-15-delete-apiusersblockedidblock))

## 비기능 요구사항

- **권한/RLS**
  - service role(RLS 우회) 사용: AUTH-API-01, 02, 03, 05, 07, 08, 12. 이 엔드포인트들은 서버 코드가 대상 행 필터(`auth_id = user.id` 등)를 직접 보장해야 한다.
  - 사용자 세션(RLS 적용) 사용: AUTH-API-06, 09, 10, 13, 14, 15.
  - `rate_limit_events`: RLS on, 정책 없음(service role만 접근).
  - `user_blocks`: SELECT/INSERT/DELETE 모두 `blocker_id = my_user_id()`. UNIQUE `(blocker_id, blocked_id)`.
  - `transactions`: SELECT `buyer_id = my_user_id() OR seller_id = my_user_id()`, INSERT/UPDATE 정책 없음.
  - `users`: authenticated 전체 SELECT, 본인 UPDATE(`role` 변경 불가), admin UPDATE/DELETE.
- **Rate limiting**: 로그인 실패만 제한(IP, 15분/5회, DB 이벤트 행 기반 + 매시 pg_cron 정리). check-email, 재설정 인증번호 발송/확인, 본인인증 발송/확인, KTS 재계산에는 제한 없음. 인증번호 오입력 횟수 제한 없음.
- **보안(현재 구현 그대로)**
  - 로그인 IP는 `x-forwarded-for` 첫 값을 신뢰한다(위조 가능).
  - 재설정 API는 `name_not_found`/`email_not_found`를 구분해 반환하고 check-email은 존재 여부를 반환한다(계정 열거 가능).
  - 인증번호는 `Math.random` 기반 6자리.
  - 비 production에서 메일 미설정 시 `devCode`로 인증번호를 응답에 포함한다.
  - `identity_verified`는 `user_metadata`(사용자 수정 가능 영역)에 저장된다.
  - `refreshKtsScore`는 인증 검사 없이 전체 배치를 실행한다.
  - OAuth 콜백은 `next`에 대해 open redirect를 막는다.
- **데이터 일관성**
  - 탈퇴/철회의 게시글 갱신과 `deleted_at` 갱신은 별도 쿼리(비트랜잭션).
  - 철회 시 탈퇴 이전부터 `inactive`였던 게시글도 복구된다.
  - 30일 후 하드 삭제는 DB 함수 `cleanup_deleted_users()` 담당(스케줄 미확인).
  - 차단 upsert/삭제, KTS RPC, 본인인증 `updateUser`의 오류는 검사하지 않는다.
  - 로그인 실패 카운트 조회와 INSERT는 원자적이지 않다.
- **인증번호 저장소**: Upstash Redis 우선, 미설정·오류 시 프로세스 메모리(다중 인스턴스 간 비공유). 키: `password_reset:{email}`, `profile_verification:{authUserId}:{email}`.
- **성능**
  - 재설정 메일은 `after()`로 응답 후 발송, `Server-Timing` 헤더로 단계별 시간 노출.
  - 약관은 Notion 응답을 인스턴스 메모리에 1시간 캐시 + `Cache-Control: public, max-age=300, s-maxage=3600, stale-while-revalidate=86400`.
  - 거래 목록은 페이지네이션 없음.
- **Node 전환 공통**
  - 세션 쿠키(`cookies()`) 기반 인증 → `Authorization: Bearer <Supabase access token>` 검증으로 대체.
  - `NextResponse` → 표준 HTTP 응답, `after()` → 응답 후 비동기 작업.
  - Server Action의 `throw` → HTTP status 코드.
  - 이 도메인에는 `revalidatePath`, `next-intl` 서버 의존성이 없다.

## 미확인 사항

- [NEEDS CLARIFICATION: OAuth 콜백(`/auth/callback`)을 Next에 남길지, Node로 옮기고 세션/PKCE 쿠키 도메인을 공유할지]
- [NEEDS CLARIFICATION: `refreshKtsScore`의 의도된 권한(공개/로그인/admin)과 호출 빈도 제한]
- [NEEDS CLARIFICATION: `cleanup_deleted_users()`가 pg_cron 등에 실제 등록되어 있는지(30일 후 하드 삭제 동작 여부)]
- [NEEDS CLARIFICATION: Redis 미설정 시 메모리 fallback을 Node 서버에서도 유지할지(다중 인스턴스 불일치)]
- [NEEDS CLARIFICATION: 인증번호 오입력 횟수 제한 및 재설정/본인인증/check-email rate limit 도입 여부]
- [NEEDS CLARIFICATION: 로그인 실패 제한을 원자적으로 처리해야 하는지]
- [NEEDS CLARIFICATION: `identity_verified`를 `user_metadata`에 계속 둘지, `app_metadata` 또는 DB 컬럼으로 옮길지]
- [NEEDS CLARIFICATION: 본인인증 발송 응답의 `storage` 필드 유지 여부]
- [NEEDS CLARIFICATION: 탈퇴 철회 시 탈퇴 이전부터 `inactive`였던 게시글까지 복구되는 현재 동작이 의도된 것인지]
- [NEEDS CLARIFICATION: Server Action의 비로그인 처리(`getMyTransactions`는 빈 배열 반환)를 Node에서 401로 바꿀지]
