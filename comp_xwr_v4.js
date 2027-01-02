/* ═══ 주정GG 조합 승률 상세 (comp_xwr v4) ═══════════════════════════════════════
   opgg.html 매치 카드 펼침 → [자세히 보기] → 오버레이 시트(폰은 전체 화면)
   데이터는 처음 열 때만 lazy fetch: comp_xwr_model.json · comp_xwr_killfeed_pilot.json · comp_xwr_map_rates.json
   아이콘 자리표시자(__ICON_*)는 build_live.py가 SVG path로 채운다. */
(function(){
  "use strict";
  const SEASON = "2026:6";            // 우상단 시즌 표기 — 시즌이 바뀌면 여기만 고친다
  const SEASON_NOTE = "";             // 시즌 중간 표기(예: " mid")가 필요하면 여기에만
  const AXIS_LO = 30, AXIS_HI = 70;   // 조합 승률 바 축 30~70%
  const NICK_MAX = 6;                 // 상대 닉네임: 6글자까지, 넘으면 자르고 말줄임
  const ROLE_EN = { "돌격": "tank", "공격": "dmg", "지원": "sup" };
  const ROLE_ICON = { tank: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" fill="currentColor"><path d="M36.8022 5.87733C36.8922 2.31733 34.0621 1.77733 31.6521 1.17733C27.9633 0.333167 24.1856 -0.0597094 20.4021 0.00733291C16.6186 -0.0597094 12.8409 0.333167 9.1521 1.17733C6.7421 1.77733 3.91219 2.31733 4.00219 5.87733C4.13219 10.7973 4.00219 15.7173 4.00219 20.6373C3.97714 21.4489 4.16692 22.2526 4.55224 22.9673C8.14312 29.5379 13.209 35.1859 19.352 39.4673C19.637 39.6977 19.9864 39.834 20.352 39.8573C20.7177 39.834 21.0671 39.6977 21.352 39.4673C27.4951 35.1859 32.5612 29.5379 36.1521 22.9673C36.5374 22.2526 36.7272 21.4489 36.7021 20.6373C36.7721 15.7173 36.6722 10.7973 36.8022 5.87733Z"/></svg>', dmg: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" fill="currentColor"><path d="M2.13965 35.1085V38.8528C2.13965 39.157 2.26061 39.4488 2.47576 39.664C2.69091 39.8791 2.98274 40 3.28701 40H9.83685C10.1411 40 10.433 39.8791 10.6481 39.664C10.8633 39.4488 10.984 39.157 10.984 38.8528V35.1085H2.13965Z"/><path d="M6.89593 0.05448C6.71162 -0.01816 6.50656 -0.01816 6.32225 0.05448C2.24426 1.83795 2.15039 7.75154 2.15039 7.75154V31.6771H10.9947V7.75154C10.9947 7.75154 10.9322 1.85881 6.89593 0.05448Z"/><path d="M15.1562 35.1085V38.8528C15.1563 39.157 15.2772 39.4488 15.4924 39.664C15.7075 39.8791 15.9993 40 16.3036 40H22.8639C23.1673 39.9973 23.4575 39.8756 23.6721 39.661C23.8867 39.4464 24.0083 39.1562 24.011 38.8528V35.1085H15.1562Z"/><path d="M19.8705 0.05448C19.6862 -0.01816 19.4812 -0.01816 19.2969 0.05448C15.2189 1.83795 15.125 7.75154 15.125 7.75154V31.6771H23.9798V7.75154C23.9798 7.75154 23.9485 1.85881 19.8705 0.05448Z"/><path d="M28.1719 35.1085V38.8528C28.1719 39.157 28.2928 39.4488 28.508 39.664C28.7231 39.8791 29.015 40 29.3192 40H35.8795C36.1838 40 36.4756 39.8791 36.6908 39.664C36.9059 39.4488 37.0266 39.157 37.0266 38.8528V35.1085H28.1719Z"/><path d="M32.8869 0.05448C32.7026 -0.01816 32.4978 -0.01816 32.3135 0.05448C28.2355 1.83795 28.1416 7.75154 28.1416 7.75154V31.6771H36.9964V7.75154C36.9964 7.75154 36.9649 1.85881 32.8869 0.05448Z"/></svg>', sup: '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false" fill="currentColor"><path d="M38.9455 12.7133H27.7087C27.5959 12.7108 27.4886 12.6643 27.4098 12.5836C27.3309 12.503 27.2866 12.3947 27.2866 12.2819V1.05464C27.2866 0.774931 27.1757 0.506677 26.9779 0.308892C26.7801 0.111106 26.5118 0 26.2321 0H13.7681C13.4884 0 13.2201 0.111106 13.0223 0.308892C12.8245 0.506677 12.7133 0.774931 12.7133 1.05464V12.2819C12.7133 12.3963 12.6678 12.506 12.5869 12.5869C12.506 12.6679 12.3964 12.7133 12.2819 12.7133H1.05474C0.775033 12.7133 0.506765 12.8244 0.308979 13.0222C0.111194 13.22 0 13.4883 0 13.768V26.232C0 26.5117 0.111194 26.78 0.308979 26.9778C0.506765 27.1756 0.775033 27.2867 1.05474 27.2867H12.2819C12.3964 27.2867 12.506 27.3321 12.5869 27.413C12.6678 27.4939 12.7133 27.6037 12.7133 27.7181V38.9453C12.7133 39.2251 12.8245 39.4933 13.0223 39.6911C13.2201 39.8889 13.4884 40 13.7681 40H26.2321C26.5118 40 26.7801 39.8889 26.9779 39.6911C27.1757 39.4933 27.2866 39.2251 27.2866 38.9453V27.7373C27.2866 27.6245 27.3309 27.5162 27.4098 27.4356C27.4886 27.3549 27.5959 27.3083 27.7087 27.3058H38.9455C39.2252 27.3058 39.4934 27.1947 39.6912 26.9969C39.889 26.7992 40 26.5309 40 26.2512V13.7871C40.0025 13.647 39.9772 13.5078 39.9253 13.3777C39.8734 13.2475 39.7962 13.1289 39.698 13.029C39.5998 12.929 39.4827 12.8496 39.3535 12.7954C39.2242 12.7412 39.0856 12.7133 38.9455 12.7133Z" fill-rule="evenodd" clip-rule="evenodd"/></svg>' };
  const MODE_ICON = { "밀기": '<svg viewBox="0 0 227.58 227.58" aria-hidden="true" focusable="false" fill="currentColor"><path d="m27.97 22.528c-2.6733 6.58e-4 -4.8403 2.3372-4.8409 5.2197v141.17l-21.066 26.632c-2.6788 3.3892-0.44557 8.6065 3.6843 8.6074h67.406c4.1299-8.5e-4 6.3631-5.2181 3.6843-8.6074l-21.069-26.632v-83.451l21.232-2.2884 18.666 2.0377v15.167c-9.09e-4 0.57584 0.21026 1.1285 0.58723 1.5364l20.228 21.165c0.78652 0.84953 2.0632 0.84953 2.8497 0l40.158-43.3c0.78787-0.84808 0.78787-2.2246 0-3.0727l-30.264-31.987c-0.38844-0.41768-0.91812-0.64637-1.4666-0.63318-0.51953 0.01067-1.0151 0.23757-1.3831 0.63318l-22.595 24.363c-1.1002-0.39304-12.681-4.5319-25.427-9.0895-6.6683-2.3846-13.353-4.7761-18.404-6.5857-1.7197-0.61621-2.9074-1.0428-4.1821-1.501v-24.168c-6.1e-4 -2.8825-2.1676-5.219-4.8409-5.2197zm71.224 18.666c-0.72412-0.01306-1.4191 0.30726-1.9107 0.88067l-9.5893 11.188c-1.2537 1.4653-0.68506 3.8376 1.0701 4.4644 4.9658 1.7741 9.748 3.4809 12.105 4.323 0.9134 0.32601 1.9192 0.06855 2.5993-0.66532l8.6683-9.3498c1.2193-1.3177 0.89351-3.5342-0.64387-4.3808l-11.184-6.1614c-0.34562-0.18998-0.72695-0.29222-1.1148-0.29891zm65.575 46.296c-0.87488-0.01317-1.7285 0.29137-2.4234 0.86459l-2.8676 2.3624c-0.16478 0.13545-0.31928 0.28484-0.46204 0.44676l-49.562 56.385c-1.3677 1.556-1.4307 3.9724-0.14605 5.6086l22.821 29.068-9.7205 0.32463c-2.1514 0.0735-3.8405 2.0129-3.7737 4.3326l0.40837 14.097c0.0661 2.2689 1.7907 4.0715 3.8959 4.0723h40.638c2.1533-1.2e-4 3.8988-1.8823 3.8989-4.2041v-18.269c1.6e-4 -1.1072-0.40471-2.1697-1.1268-2.957l-27.492-29.949 33.761-36.094c0.73842-0.78957 1.1537-1.8645 1.1536-2.9859v-7.8071c-1.8e-4 -0.6298-0.13154-1.2515-0.38451-1.8192l-4.7872-10.754c-0.23963-0.53904-0.58311-1.0168-1.0075-1.4014l-0.3726-0.33748c-0.68744-0.62213-1.5529-0.96951-2.4502-0.98352zm5.9796 37.268c-0.77704 3e-3 -1.5198 0.34567-2.0598 0.94815l-10.025 11.182c-1.1342 1.266-1.0679 3.294 0.14605 4.4708l36.351 35.227-6.686 9.6552c-0.96255 1.3901-0.68346 3.3607 0.62001 4.3776l10.519 8.2056c1.3028 1.0156 3.1242 0.68582 4.048-0.73282l22.496-34.568c0.92359-1.4198 0.59088-3.38-0.73923-4.3551l-25.274-18.52c-0.41203-0.3019-0.88957-0.4835-1.3861-0.52711l-12.078-1.0574-13.998-13.512c-0.53147-0.51376-1.2208-0.79665-1.9346-0.79388z"/></svg>', "플래시포인트": '<svg viewBox="0 0 227.58 227.58" aria-hidden="true" focusable="false" fill="currentColor"><path d="m150.68 71.39-3.1375 20.793-85.326 0.01793-7.9833 43.898h0.0031l84.179 0.018-0.85567 17.941 50.032-42.192z"/><path d="m150.89 36.854a8.4715 8.4715 0 0 0-5.946 2.4795l-44.366 44.368 39.656-0.01003 2.0482-13.569a8.4931 8.4931 0 0 1 8.255-7.2219 8.4931 8.4931 0 0 1 6.4174 2.7664l36.912 40.475a8.4931 8.4931 0 0 1-0.80041 12.215l-50.032 42.192a8.4931 8.4931 0 0 1-13.956-6.8949l0.43131-9.0474-28.926-6e-3 43.221 43.221a8.4715 8.4715 0 0 0 11.98 0l68.826-68.824a8.4715 8.4715 0 0 0 0-11.98l-67.687-67.683a8.4715 8.4715 0 0 0-6.0343-2.4795z"/><path d="m77.352 36.854c-2.2306 0.01123-4.3691 0.90349-5.946 2.4795l-68.822 68.824c-3.291 3.2912-3.291 8.6891 0 11.98l67.683 67.683c3.2912 3.291 8.6891 3.291 11.98 0l16.963-16.963a2.3799 2.3799 0 0 0 0-3.3662l-0.58778-0.58779a2.3799 2.3799 0 0 0-3.3662 0l-16.963 16.963c-1.2092 1.2092-2.8631 1.2092-4.0723 0l-11.982-11.982a2.8103 2.8103 0 0 0 0.26681-0.2006l0.49951-1.8596a2.8103 2.8103 0 0 0-0.72821-2.7142l-38.651-38.651a2.8103 2.8103 0 0 0-2.7142-0.72822l-1.8596 0.49952a2.8103 2.8103 0 0 0-0.0983 0.36911l-12.416-12.416c-1.2092-1.2092-1.2092-2.8631 0-4.0723l12.103-12.105a2.8103 2.8103 0 0 0 0.41125 0.14645l1.8596 0.49952a2.8103 2.8103 0 0 0 2.7142-0.72821l38.651-38.651a2.8103 2.8103 0 0 0 0.72821-2.7142l-0.49951-1.8596a2.8103 2.8103 0 0 0-0.14644-0.41125l12.999-13.001c0.55596-0.55566 1.2349-0.83856 2.0221-0.84255a2.3799 2.3799 0 0 0 2e-3 0c0.79875-0.0043 1.4876 0.27825 2.0522 0.84255l16.963 16.963a2.3799 2.3799 0 0 0 3.3662 0l0.58777-0.58778a2.3799 2.3799 0 0 0 0-3.3662l-16.965-16.963c-1.5988-1.598-3.7731-2.4917-6.0343-2.4795z" fill-rule="evenodd" clip-rule="evenodd"/></svg>', "쟁탈": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="6.2"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4"/></svg>', "호위": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.8" y="8.2" width="9" height="7.2" rx="1.2"/><path d="M11.8 11.8H21M17.8 8.2l3.4 3.6-3.4 3.6"/></svg>', "혼합": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.6" cy="16.2" r="3.4"/><circle cx="7.6" cy="16.2" r=".9" fill="currentColor" stroke="none"/><path d="M10.3 13.4L19 5.4M14.4 5.4H19v4.5"/></svg>' };
  const MODE_CLS = { "밀기": "push", "플래시포인트": "flash", "쟁탈": "control", "호위": "escort", "혼합": "hybrid" };
  // 공식 공수 아이콘 — 오버워치 2 인게임 핑/커뮤니케이션 휠(Attacking = 교차한 검 · Defending = 방패+룩) 공식 텍스처를 벡터 트레이스한 인라인 SVG
  const ICON_ATK = '<svg viewBox="0 0 100 100" fill="currentColor" fill-rule="evenodd" aria-hidden="true" focusable="false"><path d="M53.6,66.7 53.0,67.6 53.3,69.0 76.7,92.0 79.1,93.4 86.7,94.3 88.4,93.7 87.7,85.5 86.3,83.0 62.5,59.3 61.4,59.2ZM98.3,6.2 95.0,5.6 92.0,5.7 88.6,9.5 88.4,12.0 88.0,12.8 78.0,22.7 75.8,24.2 74.8,23.9 71.8,21.4 63.7,13.7 63.0,13.7 66.3,23.9 68.7,26.8 68.4,28.0 13.4,82.7 12.2,84.6 12.0,87.3 11.0,90.8 10.8,92.9 11.3,94.1 20.6,93.4 23.0,91.7 78.5,37.0 79.2,37.0 83.7,40.4 86.0,40.7 90.5,42.6 92.2,42.8 92.2,41.9 90.7,39.9 81.9,31.2 81.6,30.1 83.7,27.3 91.9,19.0 93.8,17.5 96.7,17.5 99.5,14.3 99.8,13.6 99.7,8.3ZM0.8,6.5 0.2,7.4 -0.0,13.7 0.5,15.1 3.2,17.5 5.1,17.3 6.0,17.8 17.9,30.0 17.8,30.9 8.4,40.4 7.1,42.2 7.4,42.6 8.6,42.6 13.6,40.7 15.7,40.4 20.0,37.0 20.9,36.9 37.3,52.7 38.6,52.4 46.1,45.0 46.5,44.3 46.1,42.9 31.0,28.0 30.6,27.0 33.4,23.3 35.1,17.6 35.8,16.3 35.8,14.0 35.1,14.2 24.7,23.9 23.5,24.4 21.2,22.7 10.8,12.2 10.8,9.5 8.0,6.2 6.6,5.6 4.8,5.6Z"/></svg>',
    ICON_DEF = '<svg viewBox="0 0 100 100" fill="currentColor" fill-rule="evenodd" aria-hidden="true" focusable="false"><path d="M49.3,0.0 41.2,4.7 35.9,6.5 34.5,7.7 32.1,7.9 29.7,9.3 27.0,9.7 23.6,11.1 21.2,11.3 18.1,12.8 14.9,13.2 11.2,15.8 9.8,20.2 9.8,43.3 11.0,52.4 12.2,55.1 12.7,58.5 13.9,60.3 15.9,65.8 19.3,71.1 25.8,79.6 37.8,91.5 46.1,98.0 49.3,99.8 51.3,99.8 60.8,92.9 72.2,82.0 78.4,74.9 84.9,65.2 88.2,57.1 88.4,53.8 89.4,52.2 90.0,49.0 90.0,17.4 88.6,15.0 85.5,13.2 81.7,12.6 78.8,11.1 75.8,10.9 73.6,9.7 71.2,9.5 68.7,8.1 66.5,7.9 64.9,6.7 58.2,4.3 51.1,0.0ZM41.2,43.5 42.4,42.9 58.8,42.9 60.6,44.1 61.0,55.3 62.9,59.9 64.9,62.1 69.1,63.4 70.5,65.6 70.5,70.2 69.3,72.1 68.3,72.7 37.3,72.9 32.7,72.7 31.5,71.7 30.7,67.2 31.7,63.6 32.9,62.8 35.9,62.3 37.8,60.5 39.4,57.1 40.4,49.4 40.4,44.9ZM37.3,22.3 39.0,21.9 40.6,22.9 41.0,24.7 41.8,25.5 44.0,25.7 45.4,24.9 46.1,22.9 47.9,21.3 52.3,20.9 55.8,23.5 56.8,25.7 58.0,26.1 60.2,24.5 60.6,23.1 61.8,21.9 63.1,21.9 64.9,23.3 65.3,24.3 65.3,34.4 63.7,37.2 61.4,38.9 39.6,38.7 36.9,36.6 35.1,33.2 35.1,24.9Z"/></svg>';
  // 맵 사진 — img/maps/<슬러그>.webp (오버워치 공개 맵 갤러리, 720px WebP). 이름은 공백을 빼고 비교하고 별칭은 MAP_ALIAS로 잇는다.
  const MAP_IMG = { "뉴퀸스트리트": "newqueenstreet", "루나사피": "runasapi", "이스페란사": "esperanca", "콜로세오": "colosseo", "네팔": "nepal", "리장타워": "lijiangtower", "부산": "busan", "사모아": "samoa", "남극반도": "antarcticpeninsula", "오아시스": "oasis", "일리오스": "ilios", "뉴정크시티": "newjunkcity", "수라바사": "suravasa", "아틀리스": "aatlis", "66번국도": "route66", "그림스뵈튼": "grimsvotn", "지브롤터": "gibraltar", "도라도": "dorado", "리알토": "rialto", "샴발리": "shambali", "서킷로얄": "circuitroyal", "쓰레기촌": "junkertown", "하바나": "havana", "눔바니": "numbani", "미드타운": "midtown", "블리자드월드": "blizzardworld", "아이헨발데": "eichenwalde", "왕의길": "kingsrow", "파라이수": "paraiso", "할리우드": "hollywood", "네온교차로": "neonjunction" };
  const MAP_ALIAS = { "뉴퀸즈스트리트": "뉴퀸스트리트", "샴발리수도원": "샴발리", "감시기지:지브롤터": "지브롤터", "감시기지지브롤터": "지브롤터" };
  const mapImg = name => { const k0 = (name || "").replace(/\s+/g, "").replace(/：/g, ":"); const k = MAP_ALIAS[k0] || k0; const slug = MAP_IMG[k]; return slug ? "img/maps/" + slug + ".webp" : ""; };
  const MEMBER_SHORT = { "주정뱅이": "주정", "눈이빨감": "남극", "여니": "여니", "게으른거북이": "거북", "JAJAJOANNA": "정성", "바움쿠헨": "바움" };
  const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const CLOSE_X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const Q_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2.9-1.2 1.8"/><circle cx="12" cy="16.9" r=".6" fill="currentColor" stroke="none"/></svg>';

  const S = { model: null, kf: null, mapr: null, loading: null, key: null, open: false, data: null, termOpen: false, termLast: null, mapOn: false, recOpen: false, recSel: null, recLast: null };   // mapOn: 맵 반영 OFF(false, 기본 Base 동결) / ON(true, 참고용 Hybrid)

  // ── 작은 도우미 ───────────────────────────────────────────────────────────
  const normHero = h => HERO_ALIAS[h] || h;
  // ── 맵빨(전장) — OFF: 참고 표시(Δ%p) · ON: 합산(25 × β1 × Δlogit_map, 참고용 Hybrid) ─────────
  // comp_xwr_map_rates.json: heroes[55] 순서 · all[55](전체 맵 평균 승률 ×10 정수) · maps{전장:[55](그 맵 승률 ×10 정수)}
  const MAP_CLIP = [0.001, 0.999];
  const mapKeyOf = name => { const k0 = (name || "").replace(/\s+/g, "").replace(/：/g, ":"); return MAP_ALIAS[k0] || k0; };
  const mapIndex = hero => { const r = S.mapr; if (!r || !Array.isArray(r.heroes)) return -1; return r.heroes.indexOf(normHero(hero)); };
  const mapRateAt = (mapName, hero) => {            // 그 맵에서의 영웅 승률(%)
    const r = S.mapr; if (!r || !r.maps) return null;
    const arr = r.maps[mapKeyOf(mapName)]; if (!Array.isArray(arr)) return null;
    const i = mapIndex(hero); if (i < 0) return null;
    const v = arr[i]; return (typeof v === "number" && isFinite(v)) ? v / 10 : null;
  };
  const allRateAt = hero => {                        // 전체 맵 평균 영웅 승률(%)
    const r = S.mapr; if (!r || !Array.isArray(r.all)) return null;
    const i = mapIndex(hero); if (i < 0) return null;
    const v = r.all[i]; return (typeof v === "number" && isFinite(v)) ? v / 10 : null;
  };
  const mapDeltaPpOf = (mapName, hero) => {         // OFF 표시: 그 맵 승률 − 모든 전장 합산 승률 (%p, 1자리)
    const m = mapRateAt(mapName, hero), a = allRateAt(hero);
    if (m === null || a === null) return null;
    return (Math.round(m * 10) - Math.round(a * 10)) / 10;
  };
  const logitP = p => { const q = Math.min(MAP_CLIP[1], Math.max(MAP_CLIP[0], p)); return Math.log(q / (1 - q)); };
  const mapDeltaLogitOf = (mapName, hero) => {      // Δlogit_map = logit(map_wr) − logit(all_wr)
    const m = mapRateAt(mapName, hero), a = allRateAt(hero);
    if (m === null || a === null) return null;
    return logitP(m / 100) - logitP(a / 100);
  };
  const palTxt = v => v === null ? "—" : v > 0 ? "+" + v.toFixed(1) : v < 0 ? "−" + Math.abs(v).toFixed(1) : "0.0";
  const palCls = v => (v === null || v === 0) ? "nul" : v > 0 ? "pos" : "neg";
  const sgn = v => v < 0 ? "−" : "+";
  const pairKey = (a, b) => a < b ? a + "|" + b : b + "|" + a;
  const round2 = v => { const r = Math.round(v * 100) / 100; return r === 0 ? 0 : r; };
  const sig = z => 1 / (1 + Math.exp(-z));
  const ppTxt = v => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(2);
  const minusNum = (v, d) => v.toFixed(d).replace("-", "−");
  const truncNick = (n, ell) => (n || "").length > NICK_MAX ? (n || "").slice(0, NICK_MAX) + ell : (n || "");
  const axisPos = wr => Math.max(0, Math.min(100, (wr - AXIS_LO) / (AXIS_HI - AXIS_LO) * 100));
  const badgeOf = v => v >= 2.0 ? ["great", "핵심 좋았던 픽"] : v >= 1.0 ? ["good", "좋았던 픽"] : v <= -2.0 ? ["worst", "많이 아쉬웠던 픽"] : v <= -0.5 ? ["bad", "아쉬웠던 픽"] : ["neutral", "무난"];
  const heroRoleEn = h => { const x = S.model && S.model.heroes[h]; return (x && ROLE_EN[x.role]) || "dmg"; };
  const heroImg = h => HERO_IMG[h] || HERO_IMG[normHero(h)] || "";
  const portrait = (h, cls) => `<span class="${cls}"><span class="cx-fb">${esc((h || "?").slice(0, 1))}</span>${heroImg(h) ? `<img src="${esc(heroImg(h))}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ""}</span>`;

  // ── lazy fetch ────────────────────────────────────────────────────────────
  function cxLoad(){
    if (S.model) return Promise.resolve();
    if (S.loading) return S.loading;
    S.loading = Promise.all([
      fetch("comp_xwr_model.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error("model " + r.status); return r.json(); }),
      fetch("comp_xwr_killfeed_pilot.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : { matches: {} }).catch(() => ({ matches: {} })),
      fetch("comp_xwr_map_rates.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : null).catch(() => null)
    ]).then(([m, k, mr]) => { S.model = m; S.kf = k || { matches: {} }; S.mapr = mr || null; S.loading = null; })
      .catch(err => { S.loading = null; throw err; });
    return S.loading;
  }

  // ── 모델 계산 (build_v4.py와 같은 식) ─────────────────────────────────────
  function buildTeam(rows, isAlly, model, mapName, mapOnOverride){
    const heroes = model.heroes, pairs = model.pairs, cal = model.calibration;
    if (rows.length !== 5) return null;
    const names = rows.map(r => normHero(r.h));
    if (names.some(n => !heroes[n])) return null;
    const B0 = cal.beta0, B1 = cal.beta1_ind, B2 = cal.beta2_syn;
    const ind = names.map(n => 25 * B1 * heroes[n].logit);
    let pairMissing = false;
    const syn = names.map(n => {
      let s = 0;
      names.forEach(m => { if (m !== n) { const p = pairs[pairKey(n, m)]; if (p) s += p.net_lift_logit; else pairMissing = true; } });
      return 25 * 0.5 * B2 * s;
    });
    const ind_d = ind.map(round2), syn_d = syn.map(round2);
    // 맵빨 — OFF: 표시용 Δ%p(mp)만 · ON: 합산 기여(mc = 25 × β1 × Δlogit_map)를 픽 지수·z에 실제로 더한다
    const mapOn = mapOnOverride === undefined ? !!S.mapOn : !!mapOnOverride;   // 교체 추천픽은 OFF/ON 양쪽 기준을 계산해야 해서 덮어쓰기 허용(인자 없으면 기존과 100% 동일)
    const mp = names.map(n => mapDeltaPpOf(mapName, n));
    const dlog = names.map(n => mapDeltaLogitOf(mapName, n));
    const mc = dlog.map(d => d === null ? 0 : 25 * B1 * d);
    const mc_d = dlog.map(d => d === null ? null : round2(25 * B1 * d));
    const pick_d = ind_d.map((v, i) => mapOn ? round2(v + (mc_d[i] === null ? 0 : mc_d[i]) + syn_d[i]) : round2(v + syn_d[i]));
    const pick = ind.map((v, i) => v + syn[i] + (mapOn ? mc[i] : 0));

    const plist = [];
    for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
      const k = pairKey(names[i], names[j]); const p = pairs[k];
      if (!p) continue;
      const ab = k.split("|");
      plist.push({ a: ab[0], b: ab[1], key: k, logit: p.net_lift_logit, pp: p.net_lift_pp, wr: p.wr, nEff: p.nEff });
    }
    plist.sort((x, y) => y.logit - x.logit);

    const z = B0 + pick.reduce((s, v) => s + v, 0) / 25;
    const wr = 100 * sig(z);
    const players = rows.map((r, i) => {
      const n = names[i];
      const member = isAlly ? ((r.p && r.p !== "게스트" && COLORS[r.p]) ? r.p : null) : null;
      const guest = isAlly && !member;
      const nick = r.n || (isAlly ? (member || (guest ? "게스트" : "확인불가")) : "확인불가");
      return { hero: n, role: heroes[n].role, role_en: ROLE_EN[heroes[n].role], nick, member, guest, isAlly, x: !!r.x,
               ind: ind[i], syn: syn[i], pick: pick[i], ind_d: ind_d[i], syn_d: syn_d[i], pick_d: pick_d[i],
               mp: mp[i], mc: mc[i], mc_d: mc_d[i], dlog: dlog[i], mwr: mapRateAt(mapName, n), awr: allRateAt(n) };
    });
    const role_count = { "돌격": 0, "공격": 0, "지원": 0 };
    players.forEach(p => { role_count[p.role] += 1; });
    return { side: isAlly ? "ally" : "enemy", names, players, pairs: plist, best: plist[0] || null, worst: plist[plist.length - 1] || null,
             pairMissing, sum_pick_d: round2(pick_d.reduce((s, v) => s + v, 0)), sum_pick: pick.reduce((s, v) => s + v, 0), z, wr, role_count };
  }

  // ── 개인 모스트 딱지 — data.js(OW2_SEED.matches)의 실측 출전 기록을 런타임 집계 ──────────────
  //   멤버별·역할군별 출전 판수 내림차순 상위 3(동률 포함)을 '개인 모스트'로 본다. 추가 JSON·서버 요청 없음.
  const MOST_TOP = 3;
  const mostCache = {};
  function seedMemberKey(member){
    const seed = window.OW2_SEED;
    if (!seed || !Array.isArray(seed.members)) return member;
    const hit = seed.members.find(x => x && (x.id === member || x.label === member));
    return hit ? hit.id : member;
  }
  function memberHeroStats(member){
    if (mostCache[member]) return mostCache[member];
    const out = {}, seed = window.OW2_SEED, key = seedMemberKey(member), model = S.model;
    if (seed && Array.isArray(seed.matches) && model) {
      seed.matches.forEach(m => {
        const h0 = m && m.p && m.p[key]; if (!h0) return;
        const h = normHero(h0); if (!model.heroes[h]) return;
        const o = out[h] || (out[h] = { n: 0, w: 0 });
        o.n++; if (m.w) o.w++;
      });
    }
    const byRole = {};
    Object.keys(out).forEach(h => {
      const role = model.heroes[h].role;
      (byRole[role] = byRole[role] || []).push({ hero: h, n: out[h].n, w: out[h].w });
    });
    Object.keys(byRole).forEach(r => byRole[r].sort((a, b) => b.n - a.n || (a.hero < b.hero ? -1 : a.hero > b.hero ? 1 : 0)));
    const res = { counts: out, byRole };
    mostCache[member] = res; return res;
  }
  function mostOf(stats, role, hero){
    if (!stats) return null;
    const arr = stats.byRole[role] || []; if (!arr.length) return null;
    const hit = arr.find(x => x.hero === hero); if (!hit || !hit.n) return null;
    const th = arr[Math.min(MOST_TOP - 1, arr.length - 1)].n;      // 3위와 동률이면 함께 모스트
    return hit.n >= th ? { n: hit.n, w: hit.w } : null;
  }

  // ── 교체 추천픽 — 같은 역할군 후보(팀 5인·자기 자신 제외)를 실제 모델로 다시 계산 ──────────────
  function recList(side, idx, on){
    const D = S.data, model = S.model;
    if (!D || !model) return null;
    const T = side === "ally" ? D.A : D.E;
    if (!T || !T.players || !T.players[idx]) return null;
    const rows = T.players.map(pl => ({ h: pl.hero }));
    const base = buildTeam(rows, side === "ally", model, D.map, on);
    if (!base) return null;
    const cur = base.names[idx], role = model.heroes[cur].role;
    const occupied = {}; base.names.forEach(n => { occupied[n] = 1; });
    const out = [];
    Object.keys(model.heroes).forEach(h => {
      const hx = model.heroes[h];
      if (hx.role !== role || occupied[h]) return;
      const rr = rows.slice(); rr[idx] = { h };
      const nb = buildTeam(rr, side === "ally", model, D.map, on);
      if (!nb) return;
      const np = nb.players[idx];
      out.push({ hero: h, role: hx.role, role_en: ROLE_EN[hx.role],
        delta: round2(nb.sum_pick_d - base.sum_pick_d), sum_d: nb.sum_pick_d,
        ind_d: np.ind_d, syn_d: np.syn_d, mc_d: np.mc_d, mp: np.mp, pick_d: np.pick_d });
    });
    out.sort((a, b) => b.delta - a.delta || (a.hero < b.hero ? -1 : a.hero > b.hero ? 1 : 0));
    return { side, idx, on: !!on, base: base.sum_pick_d, cur, role, role_en: ROLE_EN[role], curPlayer: base.players[idx], list: out };
  }

  function recPortrait(hero, roleEn, extra){
    const img = heroImg(hero);
    return `<span class="rec-port ${roleEn}${extra ? " " + extra : ""}"><span class="cx-fb">${esc((hero || "?").slice(0, 1))}</span>${img ? `<img src="${esc(img)}" alt="" loading="lazy" decoding="async" onerror="this.remove()">` : ""}</span>`;
  }
  function recBrk(c, on){
    const ind = `<span>체급 <b class="num ${c.ind_d >= 0 ? "pos" : "neg"}">${ppTxt(c.ind_d)}</b></span>`;
    const mapTxt = on ? (c.mc_d === null ? "—" : ppTxt(c.mc_d)) : palTxt(c.mp);
    const mapCls = on ? (c.mc_d === null || c.mc_d === 0 ? "nul" : (c.mc_d > 0 ? "pos" : "neg")) : ("ref " + palCls(c.mp));
    const syn = `<span>시너지 <b class="num ${c.syn_d >= 0 ? "pos" : "neg"}">${ppTxt(c.syn_d)}</b></span>`;
    return `<div class="rec-brk">${ind}<i aria-hidden="true">·</i><span>맵빨 <b class="num ${mapCls}">${mapTxt}</b></span><i aria-hidden="true">·</i>${syn}</div>`;
  }
  function recCard(c, rank, on, member, stats){
    const mi = member ? mostOf(stats, c.role, c.hero) : null;
    const dcls = c.delta > 0 ? "up" : c.delta < 0 ? "dn" : "flat";
    const most = mi ? `<span class="rec-most" title="${esc(member)} · ${esc(c.hero)} ${mi.n}판${mi.w ? " · " + mi.w + "승" : ""}">★ 모스트 · ${mi.n}판</span>` : "";
    return `<div class="rec-card ${dcls}">
      <span class="rec-rk" aria-hidden="true">${rank}</span>
      ${recPortrait(c.hero, c.role_en)}
      <div class="rec-name"><b class="rec-hname">${esc(c.hero)}</b>${most}</div>
      <div class="rec-delta ${dcls}"><small>현재 대비</small><b class="num">${c.delta === 0 ? "0.00" : ppTxt(c.delta)}<em>%p</em></b></div>
      ${recBrk(c, on)}
    </div>`;
  }

  function recHtml(){
    const sel = S.recSel, D = S.data, model = S.model;
    if (!sel || !D || !model) return "";
    const on = !!S.mapOn;
    const T = sel.side === "ally" ? D.A : D.E;
    if (!T || !T.players || !T.players[sel.idx]) return "";
    const p = T.players[sel.idx];
    const res = recList(sel.side, sel.idx, on);
    if (!res) return "";
    const isAlly = T.side === "ally";
    const member = isAlly ? p.member : null;               // 우리 팀 고정 멤버일 때만 개인 모스트 딱지
    const stats = member ? memberHeroStats(member) : null;
    const bd = badgeOf(p.pick_d);
    const who = isAlly
      ? (p.member ? `<span class="mdot" style="background:${COLORS[p.member]}"></span>${esc(p.member)} · 우리 팀` : `게스트${p.nick ? " · " + esc(p.nick) : ""} · 우리 팀`)
      : `${esc(p.nick)} · 상대 팀`;
    const mapNow = on ? (p.mc_d === null ? "—" : ppTxt(p.mc_d)) : palTxt(p.mp);
    let h = `<div class="rec-cur">
      ${recPortrait(p.hero, p.role_en, "lg")}
      <div class="rec-cur-info">
        <div class="rec-cur-title"><b class="rec-cur-hero">${esc(p.hero)}</b><span class="rec-role ${p.role_en}">${esc(p.role)}</span><span class="rec-grade ${bd[0]}">${esc(bd[1])}</span></div>
        <div class="rec-cur-who">${who}</div>
      </div>
      <div class="rec-cur-stats">
        <div class="rec-stat main"><small>현재 픽 지수</small><b class="num ${p.pick_d >= 0 ? "pos" : "neg"}">${ppTxt(p.pick_d)}<em>%p</em></b></div>
        <div class="rec-stat"><small>체급</small><b class="num">${ppTxt(p.ind_d)}</b></div>
        <div class="rec-stat"><small>맵빨</small><b class="num">${mapNow}</b></div>
        <div class="rec-stat"><small>시너지</small><b class="num">${ppTxt(p.syn_d)}</b></div>
      </div>
    </div>`;
    h += `<div class="rec-sec"><span class="rec-sectitle">같은 역할군 <b>${esc(p.role)}</b> 교체 추천 <b>TOP 3</b></span><span class="rec-mode ${on ? "self" : "official"}"><i aria-hidden="true"></i>${on ? "자체산정 기준 · 체급+맵빨+시너지" : "공식 기준 · 체급+시너지"}</span></div>`;
    const isOpt = res.list.length ? res.list[0].delta <= 0 : false;
    if (isOpt) h += `<div class="rec-opt"><b>이미 최적픽 1위!</b><span>지금 ${esc(p.hero)}가 이 팀에서 가장 좋은 픽이에요 · 아래는 차순위 TOP 3</span></div>`;
    const shown = res.list.slice(0, 3);
    h += `<div class="rec-list">${shown.map((c, i) => recCard(c, i + 1, on, member, stats)).join("")}</div>`;
    let mapTop = null;
    if (!on) {
      const onRes = recList(sel.side, sel.idx, true);
      mapTop = onRes && onRes.list.length ? onRes.list[0] : null;
      if (mapTop) {
        const inTop = shown.some(c => c.hero === mapTop.hero);
        const mTxt = mapTop.mc_d === null ? "—" : ppTxt(mapTop.mc_d);
        h += `<div class="rec-mapbox">
          <div class="rec-maphead"><span class="rec-maptitle">🗺️ 맵 반영 기준 추천 1위</span><span class="rec-overlap ${inTop ? "in" : "out"}">${inTop ? "공식 TOP 3에도 포함" : "공식 TOP 3엔 없음"} · 맵빨 ${mTxt}</span></div>
          ${recCard(mapTop, 1, true, member, stats)}
          ${mapTop.delta <= 0 ? `<div class="rec-mapfoot">맵 반영 ON에서도 현재 픽이 1위예요.</div>` : ""}
        </div>`;
      }
    } else {
      h += `<div class="rec-onnote">현재 자체산정(맵 반영 ON) 기준 TOP 3입니다</div>`;
    }
    if (member && stats) {
      const anyMost = shown.some(c => mostOf(stats, c.role, c.hero)) || (!on && mapTop && mostOf(stats, mapTop.role, mapTop.hero));
      const arr = stats.byRole[res.role] || [];
      if (!anyMost && arr.length) h += `<div class="rec-foot rec-note">※ 참고: ${esc(member)}의 같은 역할군 최다 픽 <b>${esc(arr[0].hero)}</b> (${arr[0].n}판)</div>`;
    }
    h += `<div class="rec-foot">상대 팀 1:1 카운터 미반영 · 우리 팀 멤버는 모스트 딱지 표시</div>`;
    return h;
  }

  function renderRec(){
    const sel = S.recSel; if (!sel || !S.data) return;
    const T = sel.side === "ally" ? S.data.A : S.data.E;
    const p = T && T.players ? T.players[sel.idx] : null;
    const t = document.getElementById("cxRecTitle");
    if (t && p) t.textContent = `${p.hero} 교체 추천픽`;
    const b = document.getElementById("cxRecBody");
    if (b) { b.innerHTML = recHtml(); b.scrollTop = 0; }
  }
  function openRec(spec, opener){
    if (!S.open || !S.data || !S.model) return;
    if (S.termOpen) closeTerm(true);
    const parts = String(spec || "").split(":");
    const side = parts[0] === "enemy" ? "enemy" : "ally";
    const idx = parseInt(parts[1], 10);
    const T = side === "ally" ? S.data.A : S.data.E;
    if (!T || !T.players || !T.players[idx]) return;
    S.recSel = { side, idx }; S.recOpen = true; S.recLast = opener || null;
    const m = document.getElementById("cxRec"); if (!m) return;
    m.hidden = false;
    renderRec();
    const x = document.querySelector("#cxRec .modal-x"); if (x) x.focus({ preventScroll: true });
  }
  function closeRec(silent){
    const m = document.getElementById("cxRec");
    const was = !!(m && !m.hidden);
    if (m) m.hidden = true;
    S.recOpen = false; S.recSel = null;
    if (was && !silent && S.recLast && typeof S.recLast.focus === "function") { try { S.recLast.focus({ preventScroll: true }); } catch (e) {} }
    S.recLast = null;
  }

  // ── 조각: 역할 배지·영웅 카드·팀 패널·시너지 카드 ───────────────────────────
  function roleBadge(p){ return `<span class="rolebadge ${p.role_en}" title="${esc(p.role)}" aria-label="${esc(p.role)}">${ROLE_ICON[p.role_en]}</span>`; }

  function heroCard(p, isAlly, idx){
    const bd = badgeOf(p.pick_d);
    // 맵빨 행 — ON: 실선 활성(체급·시너지와 같은 톤) · 합산 기여 %p 소수 2자리 / OFF: 점선 참고 · Δ%p 소수 1자리
    const mapRow = S.mapOn
      ? `<div class="cxmrow onrow"><button class="ml mhelp" type="button" data-cx-term="mappal" data-cx-k="on" aria-label="맵빨 설명 보기 (맵빨 반영 ON · 합산 기여)" title="맵빨(반영 ON) = 25 × β1 × Δlogit_map · 픽 지수 = 체급 + 맵빨 + 시너지">맵빨<span class="qm" aria-hidden="true">?</span></button><b class="mv ${p.mc_d === null ? "nul" : (p.mc_d >= 0 ? "pos" : "neg")}">${p.mc_d === null ? "—" : ppTxt(p.mc_d)}</b></div>`
      : `<div class="cxmrow refrow"><button class="ml mhelp" type="button" data-cx-term="mappal" data-cx-k="pal" aria-label="맵빨 설명 보기 (참고 지표 · 예측 미반영)" title="맵빨 = 한국섭 5:5 빠대 전장별 승률 − 모든 전장 합산 승률(2026-12-31 기준) · 참고 지표(조합 승률·픽 지수 미반영)">맵빨<span class="qm" aria-hidden="true">?</span></button><b class="mv ${palCls(p.mp)}">${palTxt(p.mp)}</b></div>`;
    let nickHtml, title;
    if (isAlly) {
      const color = p.member ? COLORS[p.member] : "#14a8a0";
      nickHtml = `<span class="mdot" style="background:${color}"></span>${esc(p.member || p.nick)}`;
      title = p.member ? p.member + " · " + p.nick : "게스트 · " + p.nick;
    } else {
      nickHtml = esc(p.nick);
      title = p.nick;
    }
    const recWho = isAlly ? (p.member || (p.guest ? "게스트 " + p.nick : "")) : p.nick;
    const recLabel = `${p.hero}${recWho ? " · " + recWho : ""} — 교체 추천픽 보기`;
    return `<div class="hero">
  <button class="hport hport-btn ${p.role_en}" type="button" data-cx-rec="${isAlly ? "ally" : "enemy"}:${idx}" aria-label="${esc(recLabel)}" title="눌러서 교체 추천픽 보기">
    <span class="hport-in">${portrait(p.hero, "cx-fbwrap")}</span>
    ${roleBadge(p)}
  </button>
  <div class="hname" title="${esc(p.hero)}">${esc(p.hero)}</div>
  <div class="hnick" title="${esc(title)}">${nickHtml}</div>
  <div class="metrics">
    <div class="cxmrow"><button class="ml mhelp" type="button" data-cx-term="pick" data-cx-k="ind" aria-label="체급 설명 보기" title="체급 = 맵 무관, 한국섭 5:5 빠대 전체 영웅 기본 승률 밸류">체급<span class="qm" aria-hidden="true">?</span></button><b class="mv ${p.ind_d >= 0 ? "pos" : "neg"}">${ppTxt(p.ind_d)}</b></div>
    ${mapRow}
    <div class="cxmrow"><button class="ml mhelp" type="button" data-cx-term="pick" data-cx-k="syn" aria-label="시너지 설명 보기" title="시너지 = 같은 팀(아군 4명)과의 2인 시너지 합">시너지<span class="qm" aria-hidden="true">?</span></button><b class="mv ${p.syn_d >= 0 ? "pos" : "neg"}">${ppTxt(p.syn_d)}</b></div>
  </div>
  <div class="pickbox ${bd[0]}">
    <div class="pickrow"><span class="pl">픽 지수</span><b class="pv">${ppTxt(p.pick_d)}<small>%p</small></b></div>
    <div class="pbadge">${bd[1]}</div>
  </div>
</div>`;
  }

  function teamPanel(T){
    const ally = T.side === "ally", name = ally ? "우리 팀" : "상대 팀";
    const roleSum = ["돌격", "공격", "지원"].filter(r => T.role_count[r]).map(r => `<span class="tr ${ROLE_EN[r]}">${ROLE_ICON[ROLE_EN[r]]}<b>${T.role_count[r]}</b></span>`).join("");
    const cards = T.players.map((p, i) => heroCard(p, ally, i)).join("\n");
    return `<section class="team ${T.side}" aria-label="${name} 5인">
  <div class="teamhead ${T.side}">
    <div class="th-left"><span class="th-chip">${name}</span></div>
    <div class="th-roles" aria-label="역할군 구성">${roleSum}</div>
  </div>
  <div class="lineup">
${cards}
  </div>
  <div class="teamsum ${T.side} ${T.sum_pick_d > 0 ? "plus" : T.sum_pick_d < 0 ? "minus" : "zero"}" aria-label="${name} 팀 픽 지수 ${ppTxt(T.sum_pick_d)}%p">
    <span class="ts-l">팀 픽 지수</span><b class="ts-v">${ppTxt(T.sum_pick_d)}<small>%p</small></b>
  </div>
</section>`;
  }

  function synCard(T, which){
    const pair = which === "best" ? T.best : T.worst;
    if (!pair) return "";
    const val = pair.pp, vcls = val >= 0 ? "pos" : "neg";
    const byHero = {}; T.players.forEach(p => { byHero[p.hero] = p; });
    const sub = h => {
      const p = byHero[h];
      let disp, full;
      if (T.side === "ally") { disp = p.member || truncNick(p.nick, "…"); full = (p.member ? p.member + " · " : "") + p.nick; }
      else { disp = truncNick(p.nick, "…"); full = p.nick; }
      return `<span class="ph"><span class="phi">${portrait(h, "cx-fbwrap")}</span><span class="pht"><b>${esc(h)}</b><i title="${esc(full)}">${esc(disp)}</i></span></span>`;
    };
    return `<div class="syn ${T.side}">
  <div class="syn-pair">
    ${sub(pair.a)}
    <i class="plus" aria-hidden="true">+</i>
    ${sub(pair.b)}
  </div>
  <b class="syn-val ${vcls}">${ppTxt(val)}<small>%p</small></b>
</div>`;
  }

  // ── 킬로그(파일럿 판만) ────────────────────────────────────────────────────
  function kfHtml(kf){
    const items = [];
    kf.events.forEach(e => items.push([e.t, 1, e, null]));
    (kf.changes || []).forEach(c => items.push([c.t, 0, null, c]));
    items.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const rows = items.map(it => {
      if (it[3]) {
        const c = it[3];
        return `<li class="kf-row kf-change">
  <span class="kf-t num">${esc(c.time)}</span>
  <span class="kf-chg"><b>${esc(c.name)}</b> (${esc(c.old)}) → (${esc(c.new)}) 변경</span>
</li>`;
      }
      const e = it[2];
      const fdisp = e.side === "ally" ? (MEMBER_SHORT[e.fn] || e.fn) : truncNick(e.fn, "...");
      const vdisp = e.vs === "ally" ? (MEMBER_SHORT[e.vn] || e.vn) : truncNick(e.vn, "...");
      const frole = heroRoleEn(e.fh), vrole = heroRoleEn(e.vh);
      const badge = e.mk ? `<em class="mk-kill" title="12초 이내 연속 처치">${e.mk}연속</em>` : "";
      const rowcls = `kf-row ${e.side}` + (e.mk ? " is-mk" : "");
      return `<li class="${rowcls}">
  <span class="kf-tm"><span class="kf-t num">${esc(e.time)}</span><span class="kf-side" aria-label="${e.side === "ally" ? "아군 마무리" : "상대 마무리"}">${e.side === "ally" ? "아군" : "상대"}</span></span>
  ${portrait(e.fh, `kfhi fin ${frole}`)}
  <span class="kf-who kill"><b class="kf-hero">${esc(e.fh)}</b><i class="kf-id" title="${esc(e.fn)}">${esc(fdisp)}</i>${badge}</span>
  <span class="kf-arr" aria-hidden="true">→</span>
  ${portrait(e.vh, `kfhi vic ${vrole}`)}
  <span class="kf-who died"><b class="kf-hero">${esc(e.vh)}</b><i class="kf-id" title="${esc(e.vn)}">${esc(vdisp)}</i></span>
</li>`;
    }).join("\n");
    const shows = new Set(kf.events.map(e => e.time));
    return `<details class="kf" id="cxKf">
  <summary aria-controls="cxKfBody" aria-expanded="false">
    <span class="kf-title">킬로그</span>
    <span class="kf-meta">${kf.total}건 · 아군 마무리 ${kf.ally} · 상대 마무리 ${kf.enemy}</span>
    <span class="kf-toggle"><span id="cxKfTgl">펼치기</span>${CHEV}</span>
  </summary>
  <div class="kf-body" id="cxKfBody"><ol class="kf-list">
${rows}
  </ol></div>
</details>`;
  }

  // ── 모드·공수 아이콘 ──────────────────────────────────────────────────────
  function modeChip(mode){
    if (!mode) return "";
    return `<span class="ov-chip mode">${MODE_ICON[mode] || ""}${esc(mode)}</span>`;
  }
  function phaseChip(ph){
    if (ph !== "공격" && ph !== "수비") return "";
    return `<span class="ov-chip phase ${ph === "공격" ? "atk" : "def"}">${ph === "공격" ? ICON_ATK : ICON_DEF}${esc(ph)}</span>`;
  }

  function wrBlock(side, label, wr){
    const pos = axisPos(wr);
    return `<div class="wrs ${side}">
        <div class="wrs-head"><span class="tdot ${side}"></span>${label}</div>
        <div class="wrs-val">${wr.toFixed(1)}<small>%</small></div>
        <div class="track" role="img" aria-label="${label} 조합 승률 ${wr.toFixed(2)}% (축 30~70%)"><div class="fill ${side}" style="width:${pos.toFixed(2)}%" data-wr="${wr.toFixed(4)}" data-pos="${pos.toFixed(4)}"></div><i class="tick"></i></div>
        <div class="scale"><span>30%</span><span class="mid">50%</span><span>70%</span></div>
      </div>`;
  }

  function bannerHtml(D){
    const w = D.w, moCls = MODE_CLS[D.mode] || "default";
    const imgRel = mapImg(D.map);
    const img = imgRel ? `<img src="${esc(imgRel)}" alt="${esc(D.map)} 맵 사진" width="720" height="405" fetchpriority="high" decoding="sync" onerror="this.remove()">` : "";
    const wd = ["일", "월", "화", "수", "목", "금", "토", "일"][new Date(D.d + "T00:00:00").getDay()];
    return `<section class="match" aria-label="경기 정보">
    <div class="mapbox mo-${moCls}">
      ${img}
      <div class="map-ov">
        <div class="ov-top">
          <span class="ov-chip result ${w ? "win" : "loss"}">${w ? "승리" : "패배"}</span>
          <span class="ov-chip season"><b>${esc(SEASON)}</b>${esc(SEASON_NOTE)} 시즌</span>
        </div>
        <div class="ov-bot">
          <div class="ov-title"><h1>${esc(D.map)}</h1>${modeChip(D.mode)}${phaseChip(D.ph)}</div>
          <div class="ov-date">${D.d} (${wd}) · 그날 ${D.g}번째 판</div>
        </div>
      </div>
    </div>
  </section>`;
  }

  function simpleTeam(rows, isAlly){
    const name = isAlly ? "우리 팀" : "상대 팀";
    const cards = rows.map(r => {
      const h = normHero(r.h);
      const member = isAlly ? ((r.p && r.p !== "게스트" && COLORS[r.p]) ? r.p : null) : null;
      const disp = member || r.n || (isAlly ? "게스트" : "확인불가");
      const color = member ? COLORS[member] : "#14a8a0";
      const nickHtml = isAlly ? `<span class="mdot" style="background:${color}"></span>${esc(disp)}` : esc(disp);
      return `<div class="hero"><div class="hport ${heroRoleEn(h)}"><div class="hport-in">${portrait(h, "cx-fbwrap")}</div></div><div class="hname" title="${esc(h)}">${esc(h)}</div><div class="hnick" title="${esc(disp)}">${nickHtml}</div></div>`;
    }).join("\n");
    return `<section class="team ${isAlly ? "ally" : "enemy"}" aria-label="${name}">
  <div class="teamhead ${isAlly ? "ally" : "enemy"}"><div class="th-left"><span class="th-chip">${name}</span></div></div>
  <div class="lineup${rows.length > 5 ? " six" : ""}">
${cards}
  </div>
</section>`;
  }

  // ── 상세 본문 ─────────────────────────────────────────────────────────────
  function cxRender(key, keepScroll){
    const rows = GAME_MAP.get(key);
    const model = S.model;
    const body = document.getElementById("cxBody");
    if (!rows || !rows.length || !model) { cxError(); return; }
    const first = rows[0];
    const d = first.d, g = first.g, w = first.w, map = first.m || "맵", mode = first.md || "";
    let mid = "", seedSd = "";
    if (SEED && Array.isArray(SEED.matches)) {
      const dm = SEED.matches.filter(mm => mm.d === d), sm = dm[g - 1];
      if (sm) { mid = sm.id || ""; seedSd = sm.sd || ""; }
    }
    const ph = first.ph || seedSd || "";
    const allyRows = rows.filter(r => r.p !== "상대").sort((a, b) => {
      const ia = (a.p && a.p !== "게스트" && MEMBERS.indexOf(a.p) >= 0) ? MEMBERS.indexOf(a.p) : 99;
      const ib = (b.p && b.p !== "게스트" && MEMBERS.indexOf(b.p) >= 0) ? MEMBERS.indexOf(b.p) : 99;
      return ia - ib;
    });
    const enemyRows = rows.filter(r => r.p === "상대");
    const is5v5 = allyRows.length === 5 && enemyRows.length === 5;
    const allH = allyRows.concat(enemyRows).map(r => normHero(r.h));
    const missingH = [...new Set(allH.filter(h => !model.heroes[h]))];
    const A = is5v5 && !missingH.length ? buildTeam(allyRows, true, model, map) : null;
    const E = is5v5 && !missingH.length ? buildTeam(enemyRows, false, model, map) : null;
    const D = { key, d, g, w, map, mode, ph, mid, kf: (S.kf && S.kf.matches && S.kf.matches[key]) || null, A, E, delta: 0 };
    let html = `<div class="wrap">
      ${bannerHtml(D)}`;
    if (A && E) {
      D.delta = A.wr - E.wr;
      const dtxt = (D.delta >= 0 ? "+" : "−") + Math.abs(D.delta).toFixed(2);
      const outNote = (v) => v > 70 ? ` <span class="cx-axis-note">(70% 밖)</span>` : v < 30 ? ` <span class="cx-axis-note">(30% 밖)</span>` : "";
      const mapOn = !!S.mapOn;
      html += `<section class="wrpanel${mapOn ? " map-on" : ""}" aria-label="조합 승률 비교" data-map-on="${mapOn ? 1 : 0}">
        <div class="wr-top">
          <div class="wr-title">조합 승률<span class="hyb ${mapOn ? "self" : "official"}" id="cxHybBadge" title="${mapOn ? "자체산정 — 맵빨 반영(참고용 Hybrid) 보기 · S4.5~S6 OOS 검정에서 개선 미확인 · 기본값은 OFF(공식)" : "공식 — 맵빨 미반영 Base(map=all) 동결 조합 승률"}">${mapOn ? "자체산정" : "공식"}</span>${mapOn ? "" : `<span class="hyb-note" id="cxMapNote" title="맵빨(전장별 보정)을 계산에 넣지 않은 공식 수치">맵 반영 없음</span>`}</div>
          <button class="mptog" id="cxMapTgl" type="button" data-cx-maptog role="switch" aria-checked="${mapOn ? "true" : "false"}" aria-label="맵 반영" title="맵 반영 OFF(기본 Base 동결) / ON(참고용 Hybrid) 전환"><span class="mpt-l" aria-hidden="true">맵 반영</span><span class="mpt-track" aria-hidden="true"><i class="mpt-knob"></i><span class="mpt-o off">OFF</span><span class="mpt-o on">ON</span></span></button>
        </div>
        <div class="wr-main">
          ${wrBlock("ally", "우리 팀", A.wr)}
          <div class="wr-mid"><div class="delta-chip" id="cxDeltaChip" data-diff="${D.delta.toFixed(6)}" role="img" aria-label="차이 ${dtxt}%p">차이 <b class="dnum">${dtxt}</b><small>%p</small></div></div>
          ${wrBlock("enemy", "상대 팀", E.wr)}
        </div>
      </section>
      <div class="sec-head"><h2>10명 팀 구성</h2><span class="rec-hint">영웅 눌러 추천픽 보기</span></div>
      <section class="teams" aria-label="양 팀 5인 구성">
        ${teamPanel(A)}
        <div class="vs" aria-hidden="true"><span>VS</span></div>
        ${teamPanel(E)}
      </section>
      ${rows.some(r => r.x) ? `<p class="cx-xnote">※ 중도 이탈·합류(확인불가) 행은 기록된 영웅으로 계산했어요.</p>` : ""}
      <div class="sec-head"><h2>핵심 2인 시너지</h2></div>
      <section class="syn-grid" aria-label="핵심 2인 시너지">
        ${synCard(A, "best")}
        ${synCard(A, "worst")}
        ${synCard(E, "best")}
        ${synCard(E, "worst")}
      </section>`;
      if (D.kf) html += kfHtml(D.kf);
      html += `<div class="terms" role="group" aria-label="기준·산식 설명">
        <button class="term" type="button" data-cx-term="xwr">${Q_ICON}조합 승률</button>
        <button class="term" type="button" data-cx-term="pick">${Q_ICON}픽 지수</button>
        <button class="term" type="button" data-cx-term="mappal">${Q_ICON}맵빨</button>
        <button class="term" type="button" data-cx-term="synergy">${Q_ICON}2인 시너지</button>
        <button class="term" type="button" data-cx-term="limits">${Q_ICON}기준·한계</button>
      </div>`;
    } else {
      const reason = !is5v5 ? "6:6 판은 5:5 전용 모델 미적용" : "모델에 없는 영웅이 있어 이 판은 계산하지 않습니다";
      const extra = missingH.length ? `<small>모델 밖 영웅: ${esc(missingH.join(", "))}</small>` : "";
      html += `<div class="cx-notice" role="note"><b>${esc(reason)}</b>${extra}</div>
      <div class="sec-head"><h2>팀 구성</h2></div>
      <section class="teams" aria-label="양 팀 구성">
        ${simpleTeam(allyRows, true)}
        <div class="vs" aria-hidden="true"><span>VS</span></div>
        ${simpleTeam(enemyRows, false)}
      </section>`;
    }
    html += `</div>`;
    S.data = D;
    body.innerHTML = html;
    const sheet = document.querySelector("#cxOv .cx-sheet"); if (sheet && !keepScroll) sheet.scrollTop = 0;
    cxApplyDelta();
    const kfd = document.getElementById("cxKf");
    if (kfd) {
      const tgl = document.getElementById("cxKfTgl"), sum = kfd.querySelector("summary");
      const sync = () => { tgl.textContent = kfd.open ? "접기" : "펼치기"; sum.setAttribute("aria-expanded", kfd.open ? "true" : "false"); };
      kfd.addEventListener("toggle", sync); sync();
    }
  }

  // #47124: 차이 배지 — 부호·크기 기반 그라데이션 색 (diff는 -15 ~ +15로 클램프)
  function diffChipStyle(diff){
    let d = Number(diff); if (!isFinite(d)) d = 0;
    d = Math.max(-15, Math.min(15, d));
    const s = Math.min(Math.abs(d) / 12, 1), t = Math.pow(s, 0.85);
    const neutral = [100, 116, 139];
    let a, b;
    if (d > 0) { a = [8, 145, 178]; b = [29, 78, 216]; }
    else if (d < 0) { a = [244, 63, 94]; b = [185, 28, 28]; }
    else { a = neutral; b = neutral; }
    const mix = (x, y, k) => [0, 1, 2].map(i => Math.round(x[i] + (y[i] - x[i]) * k));
    const ca = mix(neutral, a, t), cb = mix(neutral, b, t);
    const bd = mix(cb, [255, 255, 255], 0.28);
    return { background: "linear-gradient(135deg, rgb(" + ca.join(",") + ") 0%, rgb(" + cb.join(",") + ") 100%)",
             borderColor: "rgba(" + bd.join(",") + "," + (0.55 + 0.3 * t).toFixed(2) + ")", color: "#ffffff" };
  }
  function cxApplyDelta(){
    const chip = document.getElementById("cxDeltaChip"); if (!chip) return;
    const ds = diffChipStyle(chip.getAttribute("data-diff"));
    chip.style.background = ds.background; chip.style.borderColor = ds.borderColor; chip.style.color = ds.color;
  }

  // ── 맵 반영 OFF/ON 토글 — 같은 판을 다시 그린다(스크롤·포커스 유지) ─────────
  function toggleMapOn(){
    if (!S.open || !S.data) return;
    if (S.recOpen) closeRec(true);
    S.mapOn = !S.mapOn;
    const k = S.key;
    const sheet = document.querySelector("#cxOv .cx-sheet"); const top0 = sheet ? sheet.scrollTop : 0;
    cxRender(k, true);
    const sh = document.querySelector("#cxOv .cx-sheet"); if (sh) sh.scrollTop = top0;
    const btn = document.querySelector("#cxOv [data-cx-maptog]"); if (btn && btn.focus) btn.focus({ preventScroll: true });
  }

  // ── 용어 모달 ────────────────────────────────────────────────────────────
  function termHtml(term, D){
    const model = S.model, cal = model.calibration, meta = model.meta || {};
    const nH = Object.keys(model.heroes).length, nP = Object.keys(model.pairs).length, nC = Object.keys(model.combos).length;
    const snap = (meta.snapshot_kst || "").slice(0, 16);
    const seasonTxt = (meta.season || SEASON).replace(":", " ");
    if (term === "xwr") {
      const w = D.w, dtxt = (D.delta >= 0 ? "+" : "−") + Math.abs(D.delta).toFixed(2);
      return { title: "조합 승률", html: `<p class="mt-lead">10명(5:5) 조합이 이길 것으로 기대되는 팀별 예상 승률(%)입니다.</p>
<ul>
<li><b>모델</b> — 넥슨 오버워치 5:5 빠른 대전 역할 고정 ${esc(seasonTxt)}시즌 스냅샷(${esc(snap)} KST) · ${nH}영웅 · ${nP.toLocaleString("ko-KR")}쌍 · 5인 조합 ${nC}개 · weighted R² ${cal.weighted_r2.toFixed(3)} · MAE ${cal.mae_pp.toFixed(2)}%p</li>
<li><b>산식</b> — z = β0 + β1·Σlogit_i + β2·Σnet_lift_logit_ij → 조합 승률 = sigmoid(z) · β0 ${minusNum(cal.beta0, 5)} · β1 ${cal.beta1_ind.toFixed(6)} · β2 ${cal.beta2_syn.toFixed(6)}</li>
${S.mapOn ? `<li><b>맵빨 반영 ON (참고용 Hybrid)</b> — 영웅마다 맵빨 Δlogit_map(그 맵 승률 − 모든 전장 합산 승률, logit 기준)을 더해 z = β0 + β1·Σ(logit_i + Δlogit_map_i) + β2·Σnet_lift_logit_ij로 계산했습니다. S4.5~S6 220판·S6 50판 OOS 검정에서 개선이 확인되지 않아 기본값은 Base(OFF) 동결이며, ON은 참고용 Hybrid 보기입니다. (체급·시너지 12-30 / 맵빨 12-31 스냅샷)</li>
` : ""}<li><b>읽기</b> — 우리 팀 <span class="num">${D.A.wr.toFixed(2)}%</span> · 상대 팀 <span class="num">${D.E.wr.toFixed(2)}%</span>는 각 팀 조합의 자체 예상 승률이라 합이 100%가 아닙니다. 막대 눈금은 30% · 50% · 70%.</li>
<li><b>막대 축</b> — 바 축은 30~70%(범위 밖은 끝으로 표시)로 넓혀 두 팀 차이가 크게 보이게 했고, 가운데 50% 기준선을 강조했습니다.</li>
<li><b>이 판</b> — 조합은 ${D.delta >= 0 ? "유리" : "불리"}(차이 ${dtxt}%p)했고, 실제 결과는 ${w ? "승" : "패"}.</li>
<li><b>차이 배지</b> — 두 팀 예상 승률의 차이(우리 팀 − 상대 팀). +면 파랑/시안, −면 빨강/코랄 그라데이션이고, |차이|가 클수록 진해지며 0에 가까우면 회색입니다. 값은 ±15%p로 자르고, 12%p 이상은 최대로 진합니다.</li>
</ul>` };
    }
    if (term === "mappal") {
      const mr = S.mapr || {}, mm = mr.meta || {};
      const nMap = Object.keys(mr.maps || {}).length, nHero = Array.isArray(mr.heroes) ? mr.heroes.length : 0;
      const fetched = String(mm.fetched_at || "").slice(0, 16).replace("T", " ");
      const on = !!S.mapOn, B1 = cal.beta1_ind;
      const mcTxt = p => p.mc_d === null ? "—" : ppTxt(p.mc_d);
      const palList = T => T.players.map(p => `${esc(p.hero)} <span class="num">${palTxt(p.mp)}</span>`).join(" · ");
      const contribList = T => T.players.map(p => `${esc(p.hero)} <span class="num">${mcTxt(p)}</span>`).join(" · ");
      const exh = D.A.players.concat(D.E.players).filter(p => p.dlog !== null && p.mwr !== null).sort((a, b) => Math.abs(b.dlog) - Math.abs(a.dlog))[0];
      const exTxt = exh ? `${esc(exh.hero)} <span class="num">${sgn(exh.mp)}${Math.abs(exh.mp).toFixed(1)}</span>%p (${exh.mwr.toFixed(1)}% − ${exh.awr.toFixed(1)}%) → Δlogit <span class="num">${sgn(exh.dlog)}${Math.abs(exh.dlog).toFixed(4)}</span> → 25 × ${B1.toFixed(6)} × ${Math.abs(exh.dlog).toFixed(4)} = <span class="num">${mcTxt(exh)}</span>%p` : "이 판은 계산할 맵빨 값이 없습니다(—).";
      return { title: "맵빨", html: `<p class="mt-lead">한국섭 5:5 빠른 대전 전장별 승률 − 모든 전장 합산 승률(2026-12-31 기준). ${on ? "<b>지금은 ON — 맵빨을 합산한 참고용 Hybrid 보기입니다.</b>" : "<b>지금은 OFF — 참고 지표이며 조합 승률·픽 지수 계산에는 미반영!</b>"}</p>
<ul>
<li data-k="pal"><b>맵빨 (OFF 표시)</b> — 그 맵에서의 영웅 승률(%) − 전체 맵 평균 영웅 승률(%) · %p 소수 1자리(예: 지브롤터 윈스턴 <span class="num">+4.4</span> = 57.6% − 53.2%). +면 그 맵에서 평균보다 높음, −면 평균보다 낮음, 0.0은 평균과 같음. 카드에서 <b>점선 테두리 + 톤 다운 색</b>이면 이 참고 표시(계산 미반영)입니다.</li>
<li data-k="on"><b>맵빨 (ON 합산 기여)</b> — Δlogit_map = logit(map_wr) − logit(all_wr) (logit p = ln(p/(1−p)), p는 0.001~0.999로 자름) → 기여 = 25 × β1 × Δlogit_map (β1 ${B1.toFixed(6)} — 체급·시너지와 같은 계수). 이 값을 픽 지수(체급 + 맵빨 + 시너지)와 조합 승률 z에 실제로 더합니다. 카드에서 <b>실선 활성·체급·시너지와 같은 톤</b>, 값은 소수 2자리.</li>
<li><b>이 판 계산 예(${esc(D.map)})</b> — ${exTxt}</li>
<li><b>출처</b> — ${esc(mm.source || "넥슨 오버워치 랩스 rates")} · ${nMap}개 전장 × ${nHero}영웅 · 데이터 기준 2026-12-31${fetched ? ` (수집 ${esc(fetched)} KST)` : ""}</li>
<li><b>이 판(${esc(D.map)})</b> — 우리 팀: ${palList(D.A)}<br>상대 팀: ${palList(D.E)}<br>ON 합산 기여 — 우리 팀: ${contribList(D.A)}<br>상대 팀: ${contribList(D.E)}</li>
<li><b>토글</b> — 조합 승률 헤더 오른쪽 <b>[맵 반영 OFF/ON]</b> 스위치. OFF(기본)면 위 조합 승률·픽 지수는 Base(map=all) 동결 그대로이고 맵빨 줄은 점선 참고(Δ%p 1자리). ON이면 맵빨을 더해 픽 지수와 조합 승률을 다시 계산하고, 조합 승률 옆에 작은 <b>참고용 Hybrid</b> 배지가 붙습니다.</li>
<li><b>정직한 안내</b> — S4.5~S6 220판·S6 50판 OOS 검정에서 개선이 확인되지 않아 기본값은 Base(OFF) 동결이며, ON은 참고용 Hybrid 보기입니다. (체급·시너지 12-30 / 맵빨 12-31 스냅샷)</li>
<li><b>표시</b> — +는 청록·파랑 계열, −는 주황 계열, 0.0·미등록(—)은 회색. 모델에 없는 영웅(딜브라 등)이나 목록에 없는 맵은 ON에서도 기여 0·—로 안전 처리합니다.</li>
</ul>` };
    }
    if (term === "pick") {
      const basePP = 25 * cal.beta0;
      const linA = 50 + D.A.sum_pick_d + basePP, linE = 50 + D.E.sum_pick_d + basePP;
      const on = !!S.mapOn;
      return { title: "픽 지수", html: `<p class="mt-lead">그 영웅이 팀 조합 승률에 기여한 몫(%p). ${on ? "체급 + 맵빨 + 시너지 = 픽 지수 <b>(맵빨 반영 ON · 참고용 Hybrid)</b>." : "체급 + 시너지 = 픽 지수."}</p>
<ul>
<li data-k="ind"><b>체급</b> — 맵 무관, 한국섭 5:5 빠대 전체에서 영웅 자체 기본 승률 밸류 (25 × β1 × logit_i)</li>
${on ? `<li data-k="pal"><b>맵빨 (ON 합산)</b> — 그 맵에서 영웅 승률이 모든 전장 합산보다 얼마나 나은지를 logit으로 재서 체급과 같은 계수로 환산 (25 × β1 × Δlogit_map · Δlogit_map = logit(map_wr) − logit(all_wr)). 조합 승률 옆 [맵 반영 OFF/ON] 토글이 ON일 때만 더합니다.</li>
` : ""}<li data-k="syn"><b>시너지</b> — 아군 4명과의 2인 시너지 합 (25 × ½ × β2 × Σ_j net_lift_logit_ij · 각 2인 시너지를 두 영웅에 ½씩 · 상대 팀은 그 팀 4명 기준)</li>
<li data-k="pick"><b>픽 지수</b> = ${on ? "체급 + 맵빨 + 시너지" : "체급 + 시너지"} · 50% 기준 1 logit = 25%p</li>
${on
        ? `<li><b>맵빨 반영 ON (참고용 Hybrid)</b> — 체급·시너지에 맵빨(25 × β1 × Δlogit_map)을 더해 픽 지수와 조합 승률을 다시 계산한 보기입니다. S4.5~S6 220판·S6 50판 OOS 검정에서 개선이 확인되지 않아 기본값은 Base(OFF) 동결이며, ON은 참고용 Hybrid 보기입니다. (체급·시너지 12-30 / 맵빨 12-31 스냅샷)</li>
`
        : `<li><b>맵 보정 없음</b> — 이 모델에는 맵(전장)별 보정이 없습니다. 체급·시너지·픽 지수는 그 맵에서 얼마나 좋은지를 뜻하는 수치가 아닙니다. 카드의 점선 <b>맵빨</b> 줄은 참고 지표이며 계산에 넣지 않습니다. 맵빨을 더한 참고용 Hybrid 보기는 조합 승률 옆 <b>[맵 반영 OFF/ON]</b> 토글을 ON으로 켜면 보입니다.</li>
`}<li><b>배지</b> — 픽 지수 5단계 단색(그라데이션 없음): <b>≥ +2.0%p</b> 핵심 좋았던 픽(연한 시안·틸 + 진한 청록 숫자 + 1.5px 테두리) · <b>+1.0~+1.99%p</b> 좋았던 픽(연초록 + 초록 숫자) · <b>−0.49~+0.99%p</b> 무난(연회색 + 짙은 회색 숫자) · <b>−1.99~−0.5%p</b> 아쉬웠던 픽(연주황 + 진한 주황 숫자) · <b>≤ −2.0%p</b> 많이 아쉬웠던 픽(연빨강 + 빨간 숫자 + 1.5px 테두리) (그 팀 기준)</li>
<li><b>합계</b> — Σ픽 지수 + 기준선(β0×25 = ${ppTxt(basePP)}%p) + 50% = 선형 환산 승률: 우리 팀 ${ppTxt(D.A.sum_pick_d)}%p → ${linA.toFixed(2)}%(모델값 ${D.A.wr.toFixed(2)}%) · 상대 팀 ${ppTxt(D.E.sum_pick_d)}%p → ${linE.toFixed(2)}%(모델값 ${D.E.wr.toFixed(2)}%)</li>
<li><b>표시</b> — ${on ? "체급·맵빨·시너지는 소수 둘째 자리 반올림, 표시 픽 지수는 반올림한 체급+맵빨+시너지의 합(원값 기준 최대 0.01%p 차이)" : "체급·시너지는 소수 둘째 자리 반올림, 표시 픽 지수는 반올림한 체급+시너지의 합(원값 기준 최대 0.01%p 차이)"}</li>
<li><b>주의</b> — 다른 영웅으로 바꿨을 때와 비교한 수치가 아니라 이 조합 안에서의 기여분입니다.</li>
</ul>` };
    }
    if (term === "synergy") {
      const pt = p => `${p.a}+${p.b} ${ppTxt(p.pp)}%p`;
      return { title: "2인 시너지", html: `<p class="mt-lead">같은 팀 두 영웅이 함께 있을 때, 2인 실제 승률이 두 영웅 개별 밸류 합보다 얼마나 높은지(net lift, 50% 기준 %p)입니다.</p>
<ul>
<li><b>산식</b> — net_lift_logit = logit(2인 승률) − (logit_i + logit_j) → %p 환산</li>
<li><b>카드</b> — 각 팀 최고 1쌍 · 최악 1쌍, 모두 4장. 왼쪽 색 띠 파랑 = 우리 팀 · 빨강 = 상대 팀.</li>
<li><b>이 판</b> — 우리 최고 ${pt(D.A.best)} · 우리 최악 ${pt(D.A.worst)} · 상대 최고 ${pt(D.E.best)} · 상대 최악 ${pt(D.E.worst)}</li>
</ul>` };
    }
    // limits
    const cA = (D.A.names.slice().sort().join("|")), cE = (D.E.names.slice().sort().join("|"));
    const hasA = !!model.combos[cA], hasE = !!model.combos[cE];
    let comboTxt;
    if (!hasA && !hasE) comboTxt = "양 팀 5인 조합 모두 실제 5인 조합 " + nC + "개 표본에 없어 실제 조합 승률은 표시하지 않음.";
    else comboTxt = [hasA ? `우리 팀 조합은 표본에 있음(실제 ${(model.combos[cA].wr * 100).toFixed(1)}% · ${model.combos[cA].games}판)` : "우리 팀 조합은 표본에 없음",
                     hasE ? `상대 팀 조합은 표본에 있음(실제 ${(model.combos[cE].wr * 100).toFixed(1)}% · ${model.combos[cE].games}판)` : "상대 팀 조합은 표본에 없음"].join(" · ") + ".";
    const kf = D.kf;
    const phaseTxt = D.ph ? `공격/수비: ${D.ph}` : "공수 구분 없음(ph 빈칸)";
    const li = [];
    li.push(`<li><b>모델 한계</b> — 1:1 적군 카운터 상성은 모델에 없음. 영웅 체급 + 아군 2인 시너지 기준이며 맵(전장) 보정도 없음. ${S.mapOn ? "지금은 <b>맵빨 반영 ON(참고용 Hybrid)</b>이라 맵빨(25 × β1 × Δlogit_map)까지 더해 조합 승률·픽 지수를 계산한 보기입니다." : "카드의 점선 <b>맵빨</b> 줄은 참고 지표(예측 미반영)이고, 맵빨을 더해 본 보기는 조합 승률 옆 [맵 반영 OFF/ON] 토글의 ON입니다."}</li>`);
    li.push(`<li><b>맵빨 반영 안내</b> — S4.5~S6 220판·S6 50판 OOS 검정에서 개선이 확인되지 않아 기본값은 Base(OFF) 동결이며, ON은 참고용 Hybrid 보기입니다. (체급·시너지 12-30 / 맵빨 12-31 스냅샷)</li>`);
    li.push(`<li><b>조합 표본</b> — ${esc(comboTxt)}</li>`);
    li.push(`<li><b>경기</b> — data.js ${esc(D.mid || "-")} · carry_v1.js v2 · ${D.d} 그날 ${D.g}번째 판 · ${esc(D.map)}(${esc(D.mode || "모드")}) · 5:5 · 실제 결과 ${D.w ? "승" : "패"} · 기준 영웅 = 최종 영웅(스왑 반영) · ${esc(phaseTxt)} · 6:6 판은 미적용</li>`);
    if (kf) {
      const mkCounts = {}, chain = [];
      kf.events.forEach(e => { if (e.mk) mkCounts[e.mk] = (mkCounts[e.mk] || 0) + 1; });
      const mkTxt = Object.keys(mkCounts).sort().map(n => `${n}연속 ${mkCounts[n]}개`).join(" · ") || "없음";
      const maxMk = Math.max(0, ...kf.events.map(e => e.mk));
      const chgTxt = (kf.changes || []).length ? kf.changes.map(c => `${c.time} ${c.name} (${c.old}) → (${c.new})`).join(" · ") : "없음";
      li.push(`<li><b>킬로그</b> — killfeed_v1_4pilot_v2 <b>${esc(kf.video)}</b> 파일럿 1판 · 유효 ${kf.total}건(아군 마무리 ${kf.ally} · 상대 마무리 ${kf.enemy}) · 중복 ${kf.duplicates}건 제외 · 확인 불가 0건 · tab_death_gate PASS</li>`);
      li.push(`<li><b>킬로그 표기</b> — 왼쪽 = 마무리한 쪽, 오른쪽 = 피해자. 아군은 팀원 이름(주정뱅이→주정 등), 상대는 점수판 닉네임(6글자 초과는 앞 6글자 + ...). 영웅명과 아이디는 한 줄 나란히. 초상화는 위아래 세로 일렬 고정 컬럼.</li>`);
      li.push(`<li><b>킬로그 강조</b> — 노란 행 = 같은 선수가 직전 등장 영웅과 다른 영웅으로 등장할 때 두 이벤트 사이 가운데 시각에 <b>아이디 (변경전) → (변경후) 변경</b> 표시(${esc(chgTxt)}) · 연속 처치 배지 = 같은 선수가 12초 이내에 연이어 마무리할 때 두 번째부터 <b>2연속·3연속</b> 표시(이 판: ${esc(mkTxt)})</li>`);
      li.push(`<li><b>킬로그 시각</b> — 녹화 영상에서 그 줄이 처음 나타난 시각(분:초, compare.csv 줄번호). 경기 내부 시간이 아닙니다.</li>`);
    } else {
      li.push(`<li><b>킬로그</b> — 이 판은 킬로그 파일럿(2026-12-27 4판 · m867~m870)에 없어 표시하지 않습니다.</li>`);
    }
    li.push(`<li><b>이미지</b> — 영웅 초상화·역할군 아이콘 Blizzard 공식 에셋 · 맵 사진은 공개된 맵 이미지가 있는 맵만 표시(없는 맵은 모드 색 배너) · 밀기·플래시포인트 모드 아이콘 Wikimedia Commons</li>`);
    return { title: "기준·한계", html: `<ul>${li.join("\n")}</ul>` };
  }

  function openTerm(term, k, opener){
    if (!S.data) return;
    const t = termHtml(term, S.data);
    document.getElementById("cxTermTitle").textContent = t.title;
    const tb = document.getElementById("cxTermBody");
    tb.innerHTML = t.html;
    if (k) { const hit = tb.querySelector('[data-k="' + k + '"]'); if (hit) { hit.classList.add("is-hl"); if (hit.scrollIntoView) hit.scrollIntoView({ block: "nearest" }); } }
    document.getElementById("cxTerm").hidden = false;
    S.termOpen = true; S.termLast = opener || null;
    const x = document.querySelector("#cxTerm .modal-x"); if (x) x.focus({ preventScroll: true });
  }
  function closeTerm(silent){
    const t = document.getElementById("cxTerm");
    if (!t || t.hidden) { S.termOpen = false; return; }
    t.hidden = true; S.termOpen = false;
    if (!silent && S.termLast && typeof S.termLast.focus === "function") S.termLast.focus({ preventScroll: true });
    S.termLast = null;
  }

  // ── 열기·닫기·오류 ─────────────────────────────────────────────────────────
  function cxError(){
    const b = document.getElementById("cxBody");
    b.innerHTML = '<div class="cx-load cx-err">조합 승률 데이터를 불러오지 못했어요.<br><button class="term" type="button" data-cx-retry>다시 시도</button></div>';
  }
  function cxOpen(key){
    if (S.open) return;
    S.key = key; S.open = true;
    const ov = document.getElementById("cxOv");
    ov.hidden = false;
    document.body.style.overflow = "hidden";
    document.getElementById("cxBody").innerHTML = '<div class="cx-load">조합 승률을 불러오는 중…</div>';
    const sheet = document.querySelector("#cxOv .cx-sheet"); if (sheet) sheet.scrollTop = 0;
    try { history.pushState({ cxComp: key }, ""); } catch (e) {}
    const x = document.querySelector("#cxOv [data-cx-close]"); if (x) x.focus({ preventScroll: true });
    cxLoad().then(() => { if (S.open && S.key === key) cxRender(key); })
      .catch(() => { if (S.open && S.key === key) cxError(); });
  }
  function cxHide(){
    if (!S.open) return;
    closeRec(true);
    closeTerm(true);
    document.getElementById("cxOv").hidden = true;
    document.body.style.overflow = "";
    S.open = false; S.data = null;
    const k = S.key; S.key = null;
    try {
      const sel = k ? '#tab [data-comp="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]' : null;
      const b = sel ? document.querySelector(sel) : null;
      if (b) b.focus({ preventScroll: true });
    } catch (e) {}
  }
  function cxClose(){
    if (!S.open) return;
    if (S.recOpen) { closeRec(); return; }
    if (S.termOpen) { closeTerm(); return; }
    if (history.state && history.state.cxComp) { history.back(); return; }
    cxHide();
  }

  // ── 이벤트 ────────────────────────────────────────────────────────────────
  document.addEventListener("click", ev => {
    const ov = document.getElementById("cxOv");
    if (!ov || ov.hidden) return;
    const t = ev.target;
    if (t === ov) { cxClose(); return; }
    const recBtn = t.closest ? t.closest("[data-cx-rec]") : null;
    if (recBtn) { openRec(recBtn.getAttribute("data-cx-rec"), recBtn); return; }
    if (t.closest && t.closest("[data-cx-recclose]")) { closeRec(); return; }
    const termBtn = t.closest ? t.closest("[data-cx-term]") : null;
    if (termBtn) { openTerm(termBtn.getAttribute("data-cx-term"), termBtn.getAttribute("data-cx-k"), termBtn); return; }
    if (t.closest && t.closest("[data-cx-maptog]")) { toggleMapOn(); return; }
    if (t.closest && t.closest("[data-cx-termclose]")) { closeTerm(); return; }
    if (t.closest && t.closest("[data-cx-close]")) { cxClose(); return; }
    if (t.closest && t.closest("[data-cx-retry]")) { cxOpenRetry(); return; }
  });
  function cxOpenRetry(){
    if (!S.key) return;
    document.getElementById("cxBody").innerHTML = '<div class="cx-load">조합 승률을 불러오는 중…</div>';
    cxLoad().then(() => { if (S.open && S.key) cxRender(S.key); }).catch(() => { if (S.open && S.key) cxError(); });
  }
  document.addEventListener("keydown", ev => {
    if (ev.key !== "Escape" || !S.open) return;
    if (S.recOpen) { closeRec(); return; }
    if (S.termOpen) { closeTerm(); return; }
    cxClose();
  });
  addEventListener("popstate", () => { if (S.open) cxHide(); });

  window.cxOpen = cxOpen;
  window.__cx = S;
  window.__cxRec = { open: openRec, close: closeRec, list: recList, html: recHtml, most: memberHeroStats };   // 검증용 훅(계산 결과 확인 전용)
})();
