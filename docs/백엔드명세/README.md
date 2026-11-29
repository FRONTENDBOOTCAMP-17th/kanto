# Kanto 백엔드 명세

Next.js에 흩어진 서버 기능(Route Handler, Server Action)을 **AWS의 Node.js 서버**로 옮기기 위한 스펙 문서입니다. 스펙 주도 개발(SDD) 방식으로, 이 문서를 기준으로 구현하고 검증합니다.

- 작성 기준: `develop` 브랜치 (2026-11-29)
- 범위: Route Handler 26개 + Server Action 파일 26개 → API **112개**

## 문서 구성

| 문서 | 내용 |
|---|---|
| [00-공통규칙](./00-공통규칙.md) | 전환 범위, 인증, 권한 등급, 응답 형식, Next 전용 기능 대체, 환경 변수, 예약 작업 |
| 기능명세/ | **무엇을 왜** 만드는지: 사용자 시나리오, 기능 요구사항(FR), 비기능 요구사항, 미확인 사항 |
| api/ | **어떻게** 호출하는지: 엔드포인트별 권한, 요청, 응답, 오류, 데이터, 부수 효과, Node 전환 메모 |

## 도메인

| 도메인 | 기능 명세 | API 문서 | API 수 | 구성 |
|---|---|---|---|---|
| 인증·사용자 | [auth](./기능명세/auth.md) | [auth](./api/auth.md) | 15 | 로그인, 이메일 확인, 비밀번호 재설정, OAuth 콜백, 탈퇴, 본인인증, 약관, 차단 |
| 게시글·거래·결제 | [post](./기능명세/post.md) | [post](./api/post.md) | 18 | 게시글 작성·삭제·정리, 도배 방지, 이미지 검수, Xendit 결제·웹훅, 거래·후기, 예약 |
| 채팅·모임·AI | [chat](./기능명세/chat.md) | [chat](./api/chat.md) | 34 | 1:1 채팅, 모임(Kanto Go), 단체 채팅, AI 챗봇(SSE) |
| 관리자 | [admin](./기능명세/admin.md) | [admin](./api/admin.md) | 45 | 공지, 금칙어·스팸·제재 템플릿, 게시글·회원 관리, 신고·제재, 권한·팀, 감사 로그 |

## 읽는 법

- **ID**: `FR-<도메인>-NN`은 기능 요구사항, `<도메인>-API-NN`은 엔드포인트입니다. 기능 요구사항마다 관련 API로 링크가 걸려 있습니다.
- **`(제안)` 경로**: Server Action은 URL이 없어서, REST 경로를 새로 제안해 두었습니다. 구현할 때 이 경로를 확정합니다.
- **`[NEEDS CLARIFICATION]`**: 코드만으로 판단할 수 없는 부분입니다. 구현 전에 결정하고 문서를 갱신합니다.

## SDD 진행 순서

1. **명세 확정**: 각 기능 명세의 `미확인 사항`을 결정하고 문서에 반영
2. **계획**: 도메인 단위로 Node 서버 구조, 배포(AWS), MAU 기준 비용 비교 작성
3. **작업 분해**: API 단위로 쪼개기 (`<도메인>-API-NN` 하나가 작업 하나)
4. **구현·검증**: API 문서의 요청·응답·오류를 테스트로 먼저 쓰고 구현 → Next 쪽 호출을 새 경로로 교체 → 기존 Route Handler·Server Action 삭제

## 전환 전에 먼저 고칠 것

문서를 쓰면서 확인한 **현재 운영 코드의 문제**입니다. Node 서버로 옮기기 전에, 지금 서비스에서 먼저 고쳐야 합니다.

| 심각도 | 문제 | 위치 | 확인 |
|---|---|---|---|
| ~~긴급~~ **해결됨** (#730) | 관리자 권한 변경 Server Action에 권한 검사가 없음. 서비스 롤 키로 `users.role`을 바꾸기 때문에, Action ID를 알아내면 누구나 자신을 `super_admin`으로 올릴 수 있음 (`setAdminRole`, `promoteToAdmin`, `revokeAdmin`, `assignTeam`, `createTeam`, `deleteTeam`, `setTeamPermissions`). 파일 내 모든 액션에 `requireSuperAdmin()` 추가로 해결 | `src/app/[locale]/(admin)/admin/operation/permissions/actions.ts` | 코드로 직접 확인 |
| 높음 | 신고 처리·회원 상세 Server Action에 권한 검사가 없음 (`resolvePostReports`, `resolveUserReports`, `getUserDetailAction`, `getPostDetailAction`) | `src/app/[locale]/(admin)/admin/**` | 분석 결과 |
| 높음 | 점수 재계산 Server Action에 인증이 없어, 누구나 전체 KTS/KPPS 배치를 실행할 수 있음 (`refreshKtsScore`) | `src/app/[locale]/(user)/profile/_lib/actions.ts` | 코드로 직접 확인 |
| 높음 | `mark_chat_read` RPC가 참여자 검사 없이 SECURITY DEFINER로 실행됨 | Supabase 함수 | 분석 결과 |
| 중간 | 팀 권한 키(`delete_post`, `view_chat` 등)를 저장만 하고 서버에서 검사하지 않음 | 관리자 전체 | 분석 결과 |
| 중간 | 삭제 게시글 정리 cron이 실행되지 않을 수 있음 (Vercel Cron은 `GET`, API는 `POST`만 제공) | `src/app/api/posts/cleanup/route.ts` | 코드로 직접 확인 |
| 중간 | 수령 확인 시 `posts.is_sold` 갱신을 구매자 세션으로 실행함. RLS 때문에 0행이 갱신될 가능성이 있음 | `src/components/common/chat/features/payment/paymentActions.ts` | 클라이언트는 확인, 정책은 미확인 |
| 중간 | 웹훅·취소가 상태 조건 없이 갱신함. 중복 웹훅이나 동시 취소 시 상태가 덮어써질 수 있음 | 결제 | 분석 결과 |

도메인별 상세 내용은 각 기능 명세의 `미확인 사항`에 있습니다.
