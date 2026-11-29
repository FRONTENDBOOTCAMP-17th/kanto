# 관리자 기능 명세

## 개요

관리자 백오피스는 운영자가 공지 노출, 콘텐츠 정책(금칙어·스팸 한도·제재 알림 문구), 게시글 상태, 신고 처리와 회원 제재, 관리자 계정·팀 권한, 인기 공고 순위를 관리하고 1:1 채팅과 감사 로그를 열람하는 기능이다. 모든 데이터 변경은 서버에서 service-role 키로 수행하며, 주요 조치는 `audit_logs`에 남긴다. API 상세는 [관리자 API](../api/admin.md) 참조.

## 사용자 시나리오

1. **공지 등록**
   - 주어진 상황: 관리자(admin 또는 super_admin)가 로그인해 있다.
   - 관리자가 할 때: 한국어 제목과 노출 시작·종료 시각을 입력해 공지를 등록한다.
   - 그러면 결과: 공지가 저장되고 영어·필리핀어 제목이 자동 번역되어 함께 저장된다.
   - 인수 기준: 응답 201에 `title_en`, `title_fil`이 포함된다. 번역 실패 시 두 필드에 원문이 저장된다. `audit_logs`에 `write_notice` 행이 생긴다. 공개 공지 캐시(`/api/notices/{locale}`)가 모든 locale에 대해 무효화된다. 필수 항목 누락 시 400.

2. **공지 수정·삭제**
   - 주어진 상황: 기존 공지가 있다.
   - 관리자가 할 때: 제목·기간을 수정하거나 공지를 삭제한다.
   - 그러면 결과: 수정 시 재번역 후 저장, 삭제 시 행이 하드 삭제된다.
   - 인수 기준: 수정 200, 삭제 204. 삭제는 `delete_notice` 감사 로그를 남긴다(수정은 남기지 않음). 두 경우 모두 공개 공지 캐시 무효화.

3. **금칙어 규칙 관리**
   - 주어진 상황: 관리자가 콘텐츠 관리 화면에 있다.
   - 관리자가 할 때: 적용 범위(`chat`/`post`/`nickname`)와 단어 목록으로 규칙을 추가·수정·삭제하고, 단어가 들어간 기존 게시글을 검색한다.
   - 그러면 결과: 규칙이 저장되며 이후 글 작성 시 `post` 범위 규칙으로 검사된다.
   - 인수 기준: 범위·단어 중 하나라도 비면 400. 추가는 `add_profanity`, 삭제는 `delete_profanity` 감사 로그. 영향 게시글 검색은 제목 부분일치로 최대 100건.

4. **글 작성 시 금칙어 검사**
   - 주어진 상황: 일반 사용자가 중고·임대·구인 글을 작성 중이다.
   - 관리자가 할 때: (해당 없음 — 사용자 폼이 검사 API를 호출한다.)
   - 그러면 결과: `post` 범위 규칙 단어가 대소문자 무시 부분일치로 포함되면 `blocked: true`.
   - 인수 기준: 규칙 조회 실패 시 `blocked: false`(fail-open).

5. **스팸 한도 설정**
   - 주어진 상황: `spam_config` 싱글톤(id=1)이 있다.
   - 관리자가 할 때: 채팅·게시글 도배 한도, URL 수, 누적 한도, 자동 제재 여부 9개 값을 저장한다.
   - 그러면 결과: id=1 행이 갱신되고 `updated_by`가 기록된다.
   - 인수 기준: 9개 중 하나라도 null/누락이면 400. `update_spam` 감사 로그.

6. **제재 알림 템플릿 수정**
   - 주어진 상황: 트리거 `profanity`/`spam`/`report` 템플릿 3개가 시드되어 있다.
   - 관리자가 할 때: 템플릿 제목·본문을 수정한다.
   - 그러면 결과: 템플릿이 갱신된다.
   - 인수 기준: 제목/내용이 비면 400. 생성·삭제 기능은 없다.

7. **게시글 상태 관리**
   - 주어진 상황: 관리자가 게시글 목록/상세에 있다.
   - 관리자가 할 때: 단건 활성/비활성 전환, 단건·일괄 소프트 삭제, 일괄 상태 토글, 일괄 복구를 한다.
   - 그러면 결과: `posts.status`가 `active`/`inactive`/`deleted`로 바뀌고 삭제 시 `deleted_at`이 기록된다.
   - 인수 기준: 상태 전환은 `handled_by`, `handled_at`을 기록. 일괄 토글은 `active`↔`inactive`만 뒤집고 다른 상태는 건드리지 않는다. 단건 삭제만 `delete_post` 감사 로그를 남긴다.

8. **신고 처리**
   - 주어진 상황: 대기(`pending`) 신고가 있다.
   - 관리자가 할 때: 게시글 비활성화 여부와 제재(`none`/`7d`/`30d`/`perm`)를 골라 처리하거나, 무시한다.
   - 그러면 결과: 신고가 `resolved`(또는 `dismissed`)가 되고, 제재 시 대상 사용자의 `suspended_until`이 설정되며 `user_sanctions`(`report_id` 연결)와 정지 알림이 생성된다.
   - 인수 기준: post 신고의 제재 대상은 게시글 작성자. `perm` 만료는 `9999-12-31T23:59:59Z`. 처리 `resolve_report`, 무시 `dismiss_report` 감사 로그.

9. **신고 처리 결과 수정**
   - 주어진 상황: 이미 처리된 신고가 있다.
   - 관리자가 할 때: 비활성화 여부나 제재를 바꾼다.
   - 그러면 결과: 비활성화 변경이 게시글 상태에 반영되고, 제재가 바뀌면 해당 신고의 `user_sanctions` 행을 지우고 새로 만든다.
   - 인수 기준: 제재를 `none`으로 바꾸면 `suspended_until`이 null이 된다. 새 제재가 걸릴 때만 알림 발송.

10. **회원 제재·해제**
    - 주어진 상황: 관리자가 회원 목록/상세에 있다.
    - 관리자가 할 때: 단건 제재, 단건 해제, 일괄 제재, 일괄 소프트 삭제를 한다.
    - 그러면 결과: `suspended_until`이 설정/해제되고 `user_sanctions`에 이력(`7d`/`30d`/`perm`/`lifted`)이 쌓이며 회원에게 `suspension` 알림이 간다. 일괄 제재 시 대상 회원의 대기 신고가 모두 `resolved`가 된다.
    - 인수 기준: 단건 제재 `sanction_user`, 해제 `revoke_sanction` 감사 로그. 일괄 삭제는 `users.deleted_at`만 기록.

11. **관리자 계정·팀 관리**
    - 주어진 상황: super_admin이 권한 관리 화면에 있다.
    - 관리자가 할 때: 회원을 검색해 admin으로 승격(팀 지정), 해제, 팀 배정, 역할 변경(admin↔super_admin), 팀 생성·삭제, 팀 권한 키 설정을 한다.
    - 그러면 결과: `users.role`, `users.admin_team_id`, `admin_teams`, `team_permissions`가 갱신된다.
    - 인수 기준: 승격 `promote_admin`, 해제 `revoke_admin` 감사 로그. 팀 삭제 시 팀 권한은 CASCADE 삭제, 소속 관리자의 `admin_team_id`는 null.

12. **감사 로그·채팅 열람**
    - 주어진 상황: super_admin(감사 로그) 또는 admin(채팅)이 로그인해 있다.
    - 관리자가 할 때: 감사 로그 목록을 보거나 1:1 채팅방 메시지를 커서로 불러온다.
    - 그러면 결과: 감사 로그 최근 500건, 채팅 메시지 20건씩(오래된 순 정렬) 반환.
    - 인수 기준: admin이 감사 로그 화면 진입 시 `/admin`으로 리다이렉트.

13. **인기 공고 순위 지정**
    - 주어진 상황: super_admin이 인기 공고 화면에 있다.
    - 관리자가 할 때: 활성 구인 공고를 검색하고 1~5 순위를 지정하거나 해제(null)한다.
    - 그러면 결과: `jobs.popular_count`가 갱신된다.
    - 인수 기준: 범위 밖이면 400. `update_job_popular_count` 감사 로그.

## 기능 요구사항

### 공지

- **FR-ADMIN-01** 시스템은 전체 공지를 작성일 내림차순으로 반환하고, 요청 locale(`ko`/`en`/`fil`)에 맞는 제목(번역이 없으면 원문)을 제공해야 한다. ([ADMIN-API-01](../api/admin.md#admin-api-01-get-apiadminnotices--공지-목록))
- **FR-ADMIN-02** 시스템은 admin 이상이 공지를 생성·수정할 때 `title`, `starts_at`, `ends_at`을 필수로 검증하고, 제목을 영어·필리핀어로 자동 번역(실패 시 원문)해 저장해야 한다. ([ADMIN-API-02](../api/admin.md#admin-api-02-post-apiadminnotices--공지-생성), [ADMIN-API-03](../api/admin.md#admin-api-03-put-apiadminnoticesid--공지-수정))
- **FR-ADMIN-03** 시스템은 공지 삭제를 하드 삭제로 처리하고, 공지 생성·수정·삭제 후 모든 locale의 공개 공지 캐시를 무효화해야 한다. ([ADMIN-API-04](../api/admin.md#admin-api-04-delete-apiadminnoticesid--공지-삭제))

### 콘텐츠 정책

- **FR-ADMIN-04** 시스템은 admin 이상에게 금칙어 규칙(범위 배열 + 단어 배열)의 조회·생성·수정·삭제를 제공하고, 범위·단어가 비면 400으로 거부해야 한다. ([ADMIN-API-05](../api/admin.md#admin-api-05-get-apiadminprofanity-rules--금칙어-규칙-목록), [ADMIN-API-06](../api/admin.md#admin-api-06-post-apiadminprofanity-rules--금칙어-규칙-생성), [ADMIN-API-07](../api/admin.md#admin-api-07-put-apiadminprofanity-rulesid--금칙어-규칙-수정), [ADMIN-API-08](../api/admin.md#admin-api-08-delete-apiadminprofanity-rulesid--금칙어-규칙-삭제))
- **FR-ADMIN-05** 시스템은 텍스트에 `post` 범위 금칙어가 대소문자 무시 부분일치로 포함되는지 판정해야 하며, 규칙 조회 실패 시 통과(fail-open)시켜야 한다. ([ADMIN-API-09](../api/admin.md#admin-api-09-get-apiadminprofanity-rulescheck--금칙어-포함-여부-검사))
- **FR-ADMIN-06** 시스템은 쉼표 구분 단어 목록으로 제목이 매칭되는 게시글을 최신순 최대 100건 반환해야 한다. ([ADMIN-API-10](../api/admin.md#admin-api-10-get-apiadminprofanity-rulessearch-posts--금칙어-영향-게시글-검색))
- **FR-ADMIN-07** 시스템은 `spam_config` 싱글톤(id=1)을 공개 조회로 제공하고, admin 이상이 9개 설정값을 모두 지정해야만 갱신하도록 해야 한다. ([ADMIN-API-11](../api/admin.md#admin-api-11-get-apiadminspam-config--스팸-설정-조회), [ADMIN-API-12](../api/admin.md#admin-api-12-put-apiadminspam-config--스팸-설정-수정))
- **FR-ADMIN-08** 시스템은 제재 알림 템플릿 목록을 제공하고, admin 이상이 템플릿의 제목·본문을 수정(둘 다 필수)할 수 있게 해야 한다. ([ADMIN-API-13](../api/admin.md#admin-api-13-get-apiadminsanction-templates--제재-알림-템플릿-목록), [ADMIN-API-14](../api/admin.md#admin-api-14-put-apiadminsanction-templatesid--제재-알림-템플릿-수정))

### 게시글 관리

- **FR-ADMIN-09** 시스템은 관리자에게 게시글 단건 상세(작성자·처리자 이름 포함, `meetup` 제외)를 제공해야 한다. ([ADMIN-API-15](../api/admin.md#admin-api-15-get-apiadminpostsid-제안--게시글-상세))
- **FR-ADMIN-10** 시스템은 게시글 상태를 `active`/`inactive`로 바꿀 때 `handled_by`, `handled_at`을 기록해야 한다. 일괄 토글은 현재 `active`↔`inactive`인 글만 뒤집어야 한다. ([ADMIN-API-16](../api/admin.md#admin-api-16-patch-apiadminpostsidstatus-제안--게시글-활성비활성-전환), [ADMIN-API-18](../api/admin.md#admin-api-18-post-apiadminpostsbulktoggle-status-제안--게시글-일괄-상태-전환))
- **FR-ADMIN-11** 시스템은 게시글 삭제를 `status='deleted'`, `deleted_at=now`의 소프트 삭제로, 복구를 `status='active'`, `deleted_at=null`로 처리해야 한다. ([ADMIN-API-17](../api/admin.md#admin-api-17-delete-apiadminpostsid-제안--게시글-삭제소프트), [ADMIN-API-19](../api/admin.md#admin-api-19-post-apiadminpostsbulkrestore-제안--게시글-일괄-복구), [ADMIN-API-20](../api/admin.md#admin-api-20-post-apiadminpostsbulkdelete-제안--게시글-일괄-삭제소프트))
- **FR-ADMIN-12** 시스템은 게시글의 신고 이력을 처리 관리자 이름과 연결된 제재 유형(`user_sanctions.report_id` 기준)과 함께 반환해야 한다. ([ADMIN-API-21](../api/admin.md#admin-api-21-get-apiadminpostsidreports-제안--게시글-신고-이력))
- **FR-ADMIN-13** 시스템은 특정 게시글/회원의 `pending` 신고를 일괄 `resolved`로 바꾸고 `handled_by`, `resolved_at`을 기록해야 한다. ([ADMIN-API-22](../api/admin.md#admin-api-22-post-apiadminpostsidreportsresolve-제안--게시글-대기-신고-일괄-처리완료), [ADMIN-API-31](../api/admin.md#admin-api-31-post-apiadminusersidreportsresolve-제안--회원-대기-신고-일괄-처리완료))

### 신고·제재

- **FR-ADMIN-14** 시스템은 신고 처리 시 신고를 `resolved`로 바꾸고, 요청 시 대상 게시글을 `inactive`로 만들며, 제재가 `none`이 아니면 대상 사용자(user 신고는 대상, post 신고는 작성자)의 `suspended_until`을 설정하고 `report_id`가 연결된 `user_sanctions` 행과 `suspension` 알림을 생성해야 한다. ([ADMIN-API-23](../api/admin.md#admin-api-23-post-apiadminreportsidresolve-제안--신고-처리제재-포함))
- **FR-ADMIN-15** 시스템은 신고 무시 시 `status='dismissed'`, `post_deactivated=false`로 기록해야 한다. ([ADMIN-API-24](../api/admin.md#admin-api-24-post-apiadminreportsiddismiss-제안--신고-무시))
- **FR-ADMIN-16** 시스템은 처리된 신고의 결과 수정 시 비활성화 변경을 게시글 상태에 반영하고, 제재가 바뀌면 해당 신고의 기존 `user_sanctions`를 삭제 후 새 제재를 적용해야 한다. ([ADMIN-API-25](../api/admin.md#admin-api-25-patch-apiadminreportsidresolution-제안--신고-처리-결과-수정))
- **FR-ADMIN-17** 시스템은 제재 만료 시각을 `7d`=현재+7일, `30d`=현재+30일, `perm`=`9999-12-31T23:59:59Z`로 계산해야 한다. ([ADMIN-API-23](../api/admin.md#admin-api-23-post-apiadminreportsidresolve-제안--신고-처리제재-포함), [ADMIN-API-27](../api/admin.md#admin-api-27-post-apiadminusersidsanctions-제안--회원-제재), [ADMIN-API-29](../api/admin.md#admin-api-29-post-apiadminusersbulksanctions-제안--회원-일괄-제재))

### 회원 관리

- **FR-ADMIN-18** 시스템은 관리자에게 회원 상세(신고 수, 대기 신고 목록, 제재 이력, 정지 만료)를 제공해야 하며, 탈퇴(`deleted_at` 있음) 회원은 제외해야 한다. ([ADMIN-API-26](../api/admin.md#admin-api-26-get-apiadminusersid-제안--회원-상세))
- **FR-ADMIN-19** 시스템은 회원 단건·일괄 제재 시 `suspended_until` 설정, `user_sanctions` 이력 추가, `suspension` 알림 발송을 해야 하며, 일괄 제재는 대상 회원의 `pending` 신고를 `resolved`로 바꿔야 한다. ([ADMIN-API-27](../api/admin.md#admin-api-27-post-apiadminusersidsanctions-제안--회원-제재), [ADMIN-API-29](../api/admin.md#admin-api-29-post-apiadminusersbulksanctions-제안--회원-일괄-제재))
- **FR-ADMIN-20** 시스템은 제재 해제 시 `suspended_until=null`, `user_sanctions`에 `lifted` 이력 추가, 해제 알림 발송을 해야 한다. ([ADMIN-API-28](../api/admin.md#admin-api-28-post-apiadminusersidsanctionslift-제안--회원-제재-해제))
- **FR-ADMIN-21** 시스템은 회원 일괄 삭제를 `users.deleted_at=now`의 소프트 삭제로 처리해야 한다. ([ADMIN-API-30](../api/admin.md#admin-api-30-post-apiadminusersbulkdelete-제안--회원-일괄-삭제소프트))

### 권한·감사 로그

- **FR-ADMIN-22** 시스템은 super_admin에게 관리자 목록, 팀 목록(권한 키 포함), 이름/이메일 부분일치 회원 검색(최대 20건)을 제공해야 한다. ([ADMIN-API-32](../api/admin.md#admin-api-32-get-apiadminadmins-제안--관리자-계정-목록), [ADMIN-API-33](../api/admin.md#admin-api-33-get-apiadminteams-제안--팀-목록권한-포함), [ADMIN-API-34](../api/admin.md#admin-api-34-get-apiadminadminscandidates-제안--관리자-후보-회원-검색))
- **FR-ADMIN-23** 시스템은 관리자 승격(`role='admin'` + 팀), 해제(`role='user'`, 팀 null), 팀 배정, 역할 변경(`admin`/`super_admin`)을 제공해야 한다. ([ADMIN-API-35](../api/admin.md#admin-api-35-post-apiadminadmins-제안--관리자-승격), [ADMIN-API-36](../api/admin.md#admin-api-36-delete-apiadminadminsuserid-제안--관리자-해제), [ADMIN-API-37](../api/admin.md#admin-api-37-patch-apiadminadminsuseridteam-제안--관리자-팀-배정), [ADMIN-API-38](../api/admin.md#admin-api-38-patch-apiadminadminsuseridrole-제안--관리자-역할-변경))
- **FR-ADMIN-24** 시스템은 팀 생성·삭제와 팀 권한 키 집합의 전체 교체를 제공해야 한다. 권한 키는 `delete_post`, `handle_report`, `sanction_user`, `write_notice`, `view_stats`, `view_chat`이다. ([ADMIN-API-39](../api/admin.md#admin-api-39-post-apiadminteams-제안--팀-생성), [ADMIN-API-40](../api/admin.md#admin-api-40-delete-apiadminteamsid-제안--팀-삭제), [ADMIN-API-41](../api/admin.md#admin-api-41-put-apiadminteamsidpermissions-제안--팀-권한-설정))
- **FR-ADMIN-25** 시스템은 super_admin에게 감사 로그를 최신순(기본 500건)으로, 행위자 이름과 `detail._label`에서 분리한 `target_label`을 포함해 제공해야 한다. ([ADMIN-API-42](../api/admin.md#admin-api-42-get-apiadminaudit-logs-제안--감사-로그-조회))

### 채팅 열람

- **FR-ADMIN-26** 시스템은 admin 이상에게 1:1 채팅방 메시지를 `before` 커서 기준 20건씩, 발신자 정보와 함께 오래된 순으로 제공해야 한다. ([ADMIN-API-43](../api/admin.md#admin-api-43-get-apiadminchatschatidmessages-제안--채팅-메시지-열람))

### 인기 공고

- **FR-ADMIN-27** 시스템은 super_admin에게 활성 구인 게시글(+`jobs` 정보)을 제목 검색과 함께 제공하고, `jobs.popular_count`를 1~5 또는 null로만 설정하게 해야 한다. ([ADMIN-API-44](../api/admin.md#admin-api-44-get-apiadminpopular-jobs--인기-공고-후보-목록), [ADMIN-API-45](../api/admin.md#admin-api-45-patch-apiadminpopular-jobs--인기-공고-순위-지정))

## 비기능 요구사항

### 권한 모델 (현재 구현)

- **역할**: `users.role` 텍스트 컬럼. `admin`, `super_admin`, 그 외(일반 `user`). `requireAdmin()`은 `admin`·`super_admin` 모두 통과, `requireSuperAdmin()`은 `super_admin`만 통과(`src/services/user/user.ts`). 세션은 쿠키 기반 Supabase 세션 → `auth.getUser()` → `users.auth_id`로 행 조회.
- **화면 가드**: `src/app/[locale]/(admin)/layout.tsx`의 `AdminGuard`가 `requireAdmin()` 실패 시 미로그인은 `/login`, 권한 부족은 `/`로 리다이렉트. 권한 관리·감사 로그·인기 공고 페이지는 추가로 `requireSuperAdminOrRedirect()`(실패 시 `/admin`).
- **API 가드**: Route Handler는 `requireAdminOrApiError`/`requireSuperAdminOrApiError`로 403. Server Action은 함수마다 개별 `requireAdmin()` 호출.
- **팀 권한**: `admin_teams`, `team_permissions`(PK `(team_id, permission)`), `users.admin_team_id`로 저장되지만, 서버 코드 어디에서도 팀 권한 키로 접근을 제한하지 않는다(설계 문서의 `requirePermission`은 미구현).
- **검사 누락(현재 사실)**: 권한 검사가 없는 서버 기능 — ADMIN-API-01, 09, 10, 11, 13(공개 Route Handler), 15, 22, 26, 31, 32~41(Server Action). 특히 ADMIN-API-35~41은 역할·팀을 바꾸는 쓰기인데 함수 내 검사가 없다.
- **Node 서버 요구**: 모든 관리자 엔드포인트는 Bearer JWT 검증 후 `users.role`을 로드해 검사한다. 권한 관리(32~41)와 감사 로그(42), 인기 공고(44~45)는 super_admin, 나머지 쓰기는 admin 이상. 사용자 측이 쓰는 ADMIN-API-09, 11만 공개로 남긴다.

### RLS

- 이 도메인의 서버 코드는 전부 service-role 키로 접근해 RLS를 우회한다. RLS는 사용자 클라이언트가 직접 접근할 때의 2차 방어선이다.
- `admin_teams`/`team_permissions`: SELECT는 role `admin`·`super_admin`, ALL(쓰기)은 `super_admin`(`20260625200000_admin_teams_permissions.sql`).
- `profanity_rules`/`spam_config`/`sanction_templates`: `role = 'admin'`만 ALL 허용 — super_admin은 포함되지 않는다(`20260625000000_content_management.sql`).
- `notices`: SELECT 전체 공개, ALL은 `is_admin()`. `common_reports`/`posts`/`users`의 관리자 정책도 `is_admin()`이며 이 함수는 `role = 'admin'`만 참으로 본다(`docs/데이터베이스/supabase-db-객체-정리.md`).
- `audit_logs`, `user_sanctions`: RLS 정책이 없어 service-role만 접근 가능(같은 문서).

### 감사 로그

- `insertAuditLog`가 `audit_logs(actor_id, actor_role, action, target_type, target_id, detail)`에 기록한다. 기록 실패는 삼키고 본 처리를 계속한다.
- 기록되는 action: `write_notice`, `delete_notice`, `add_profanity`, `delete_profanity`, `update_spam`, `delete_post`, `resolve_report`, `dismiss_report`, `sanction_user`, `revoke_sanction`, `promote_admin`, `revoke_admin`, `update_job_popular_count`.
- 기록하지 않는 쓰기: 공지 수정, 금칙어 수정, 제재 템플릿 수정, 게시글 상태 전환·일괄 작업, 대기 신고 일괄 처리, 신고 결과 수정, 일괄 제재, 일괄 회원 삭제, 팀 배정, 역할 변경, 팀 생성·삭제·권한 설정.
- `target_type` 허용값(타입 정의): `user`, `post`, `report`, `notice`, `maintenance`, `spam_config`, `profanity`.

### 데이터 일관성

- 여러 테이블에 걸친 쓰기(신고 처리, 제재, 팀 권한 교체)는 트랜잭션·RPC 없이 순차 호출하며, 대부분 중간 단계 오류를 확인하지 않는다. 부분 실패 시 롤백되지 않는다.
- 제재 적용 시 `users.suspended_until`은 기존 값과 비교 없이 새 만료값으로 덮어쓴다. 신고 결과를 `none`으로 수정하면 다른 제재가 남아 있어도 `suspended_until`이 null이 된다.
- 제재 결과의 단일 출처는 `user_sanctions`(`report_id`로 신고와 연결). `common_reports.sanction_type`/`sanction_expires_at`은 `20260619010000_drop_report_sanction_columns.sql`에서 DROP 대상이다.
- 캐시 무효화는 `revalidatePath`로 `/admin`, `/admin/posts`, `/admin/users`, `/admin/reports`, `/admin/operation/permissions`, `/api/notices/{locale}`를 대상으로 한다. Node 이전 후에는 Next on-demand revalidation 엔드포인트 호출로 대체한다.
- 외부 연동: 공지 제목 번역에 MyMemory 공개 API를 사용하며 실패 시 원문으로 대체(요청은 실패하지 않음).

## 미확인 사항

- [NEEDS CLARIFICATION: 팀 권한 키(`delete_post` 등)를 Node 서버에서 실제 접근 제어에 적용할지, 현재처럼 role만 볼지]
- [NEEDS CLARIFICATION: 권한 검사가 없는 Server Action(ADMIN-API-15, 22, 26, 31, 32~41)과 공개 Route Handler(ADMIN-API-10, 13)가 의도된 것인지 — Node에서는 admin/super_admin 검사를 추가하는 것으로 제안함]
- [NEEDS CLARIFICATION: `getPostReports`가 select하는 `common_reports.reason` 컬럼이 실제 DB에 있는지(생성 타입에는 `category`만 있음)]
- [NEEDS CLARIFICATION: `common_reports.sanction_type`/`sanction_expires_at` DROP 마이그레이션이 운영 DB에 적용되었는지(`src/type/supabase.ts`에는 아직 존재)]
- [NEEDS CLARIFICATION: `audit_logs`, `notices` 테이블과 `spam_config.post_window_sec`/`post_max_count` 컬럼을 만드는 마이그레이션이 `supabase/migrations`에 없다 — 스키마의 원본 위치]
- [NEEDS CLARIFICATION: `profanity_rules`/`spam_config`/`sanction_templates` RLS와 `is_admin()`이 `super_admin`을 포함하지 않는 것이 의도인지]
- [NEEDS CLARIFICATION: `revalidatePath("/admin/...")`가 locale 접두사 경로(`/[locale]/admin/...`, next-intl rewrite)에 실제로 적용되는지]
- [NEEDS CLARIFICATION: 신고 처리 시 post 신고의 제재 대상(`authorId`)을 클라이언트 값으로 받는 현 방식을 유지할지, 서버에서 `posts.user_id`로 조회할지]
- [NEEDS CLARIFICATION: 제재 중첩 정책 — 더 긴 기존 정지를 짧은 제재가 덮어쓰는 현재 동작이 의도인지]
- [NEEDS CLARIFICATION: 감사 로그 누락 쓰기(역할 변경, 일괄 제재 등)에 로그를 추가할지, 그리고 `update_job_popular_count`의 `target_type='post'` + `target_id=job_id` 불일치를 바로잡을지]
- [NEEDS CLARIFICATION: 회원 일괄 삭제 시 Supabase Auth 계정·게시글 처리 정책(현재 `deleted_at`만 설정)]
